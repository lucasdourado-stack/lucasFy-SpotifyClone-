<?php

namespace App\Mail;

use Illuminate\Support\Facades\Http;
use Symfony\Component\Mailer\Exception\TransportException;
use Symfony\Component\Mailer\SentMessage;
use Symfony\Component\Mailer\Transport\AbstractTransport;
use Symfony\Component\Mime\Address;
use Symfony\Component\Mime\MessageConverter;

class MailtrapTransport extends AbstractTransport
{
    public function __construct(private string $token, private string $inboxId)
    {
        parent::__construct();
        if ($token === '' || ! ctype_digit($inboxId)) {
            throw new TransportException('Configure MAILTRAP_API_TOKEN and MAILTRAP_INBOX_ID.');
        }
    }

    protected function doSend(SentMessage $message): void
    {
        $email = MessageConverter::toEmail($message->getOriginalMessage());
        $payload = [
            'from' => $this->address($message->getEnvelope()->getSender()),
            'to' => array_map($this->address(...), $email->getTo() ?: $message->getEnvelope()->getRecipients()),
            'subject' => $email->getSubject() ?? '',
        ];
        foreach (['cc' => $email->getCc(), 'bcc' => $email->getBcc()] as $field => $addresses) {
            if ($addresses !== []) {
                $payload[$field] = array_map($this->address(...), $addresses);
            }
        }
        if ($email->getReplyTo() !== []) {
            $payload['reply_to'] = $this->address($email->getReplyTo()[0]);
        }
        if ($email->getTextBody() !== null) {
            $payload['text'] = $email->getTextBody();
        }
        if ($email->getHtmlBody() !== null) {
            $payload['html'] = $email->getHtmlBody();
        }
        if ($email->getAttachments() !== []) {
            throw new TransportException('Attachments are not supported by the Lucasfy sandbox mailer.');
        }
        try {
            $response = Http::withToken($this->token)
                ->acceptJson()
                ->connectTimeout(5)
                ->timeout(20)
                ->post('https://sandbox.api.mailtrap.io/api/send/'.$this->inboxId, $payload);
        } catch (\Throwable) {
            throw new TransportException('Could not connect to the Mailtrap Sandbox API.');
        }
        if (! $response->successful() || $response->json('success') !== true) {
            throw new TransportException('Mailtrap rejected the email (HTTP '.$response->status().').');
        }
        $id = $response->json('message_ids.0');
        if (is_string($id) && $id !== '') {
            $message->setMessageId($id);
        }
    }

    private function address(Address $address): array
    {
        return array_filter(['email' => $address->getAddress(), 'name' => $address->getName()], fn ($value) => $value !== '');
    }

    public function __toString(): string
    {
        return 'mailtrap-sandbox-api';
    }
}
