<?php

namespace Tests\Feature;

use App\Mail\MailtrapTransport;
use App\Mail\WelcomeMail;
use App\Models\User;
use Illuminate\Http\Client\Request;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Mail;
use Symfony\Component\Mailer\Exception\TransportException;
use Tests\TestCase;

class MailtrapTransportTest extends TestCase
{
    private function configureMailer(): void
    {
        config(['mail.mailers.mailtrap.token' => 'test-token', 'mail.mailers.mailtrap.inbox_id' => '123']);
    }

    public function test_welcome_mailable_reaches_the_sandbox_api(): void
    {
        $this->configureMailer();
        Http::preventStrayRequests();
        Http::fake(['sandbox.api.mailtrap.io/api/send/123' => Http::response(['success' => true, 'message_ids' => ['sandbox-message']], 200)]);
        $user = new User(['name' => 'Test Listener', 'email' => 'listener@example.test']);
        Mail::mailer('mailtrap')->to($user->email)->send(new WelcomeMail($user));
        Http::assertSent(fn (Request $request) => $request->url() === 'https://sandbox.api.mailtrap.io/api/send/123'
            && $request->hasHeader('Authorization', 'Bearer test-token')
            && $request['to'][0]['email'] === $user->email
            && $request['subject'] === 'Welcome to Lucasfy'
            && str_contains($request['html'], 'Test Listener'));
        Http::assertSentCount(1);
    }

    public function test_provider_failure_remains_an_error_for_queue_retries(): void
    {
        $this->configureMailer();
        Http::fake(['sandbox.api.mailtrap.io/*' => Http::response(['success' => false], 429)]);
        $this->expectException(TransportException::class);
        $this->expectExceptionMessage('Mailtrap rejected the email (HTTP 429).');
        Mail::mailer('mailtrap')->to('listener@example.test')->send(new WelcomeMail(new User(['name' => 'Listener'])));
    }

    public function test_missing_credentials_do_not_make_a_request(): void
    {
        Http::fake();
        try {
            new MailtrapTransport('', '123');
            $this->fail('Missing credentials should be rejected.');
        } catch (TransportException $error) {
            $this->assertSame('Configure MAILTRAP_API_TOKEN and MAILTRAP_INBOX_ID.', $error->getMessage());
        }
        Http::assertNothingSent();
    }
}
