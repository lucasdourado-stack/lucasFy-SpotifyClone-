<?php

namespace Tests\Feature;

use App\Mail\WelcomeMail;
use App\Models\Playlist;
use App\Models\Song;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Route;
use Illuminate\Support\Facades\Storage;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class MusicApiTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->assertSame('lucasfy_testing', config('database.connections.mysql.database'), 'Tests must never use the development database.');
        Mail::fake();
    }

    private function admin(): User
    {
        return User::factory()->create(['is_admin' => true]);
    }

    public function test_registration_issues_token_hides_sensitive_columns_and_queues_welcome_mail(): void
    {
        $response = $this->postJson('/api/register', ['name' => 'Taylor', 'email' => 'taylor@example.test', 'password' => 'Secure123!', 'password_confirmation' => 'Secure123!'])->assertCreated()->assertJsonPath('user.name', 'Taylor')->assertJsonStructure(['token']);
        $this->assertArrayNotHasKey('password', $response->json('user'));
        $this->assertArrayNotHasKey('created_at', $response->json('user'));
        Mail::assertQueued(WelcomeMail::class);
        $this->withToken($response->json('token'))->getJson('/api/me')->assertOk()->assertJsonPath('data.email', 'taylor@example.test');
    }

    public function test_invalid_credentials_validation_and_missing_auth_return_json(): void
    {
        $this->postJson('/api/login', ['email' => 'absent@example.test', 'password' => 'wrong'])->assertUnprocessable()->assertJsonValidationErrors('email');
        $this->postJson('/api/register', [])->assertUnprocessable()->assertJsonValidationErrors(['name', 'email', 'password']);
        $this->get('/api/me')->assertUnauthorized()->assertJsonPath('status', 401);
    }

    public function test_token_is_revoked_on_logout(): void
    {
        $user = User::factory()->create(['password' => 'Secure123!']);
        $response = $this->postJson('/api/login', ['email' => $user->email, 'password' => 'Secure123!'])->assertOk();
        $token = $response->json('token');
        $this->withToken($token)->postJson('/api/logout')->assertOk();
        $this->assertDatabaseCount('personal_access_tokens', 0);
    }

    public function test_catalog_crud_uploads_relationships_pagination_and_duration_accessor(): void
    {
        Storage::fake('public');
        Sanctum::actingAs($this->admin());
        $this->postJson('/api/artists', [])->assertUnprocessable()->assertJsonValidationErrors('name');
        $artist = $this->postJson('/api/artists', ['name' => 'New Artist'])->assertCreated()->json('data');
        $album = $this->postJson('/api/albums', ['title' => '  New   Album  ', 'artist_id' => $artist['databaseId']])->assertCreated()->assertJsonPath('data.title', 'New Album')->json('data');
        $response = $this->post('/api/songs', ['name' => 'Uploaded Song', 'album_id' => $album['id'], 'duration' => 215, 'audio' => UploadedFile::fake()->create('track.mp3', 50, 'audio/mpeg'), 'cover' => UploadedFile::fake()->image('cover.jpg')], ['Accept' => 'application/json'])->assertCreated()->assertJsonPath('data.durationFormatted', '03:35');
        $songId = $response->json('data.id');
        $this->assertNotEmpty(Storage::disk('public')->allFiles('audio'));
        $this->getJson('/api/albums/'.$album['id'])->assertOk()->assertJsonCount(1, 'data.songs');
        $this->getJson('/api/songs?q=Uploaded&per_page=1')->assertOk()->assertJsonCount(1, 'data')->assertJsonPath('meta.per_page', 1);
        $this->putJson('/api/songs/'.$songId, ['name' => 'Renamed Song'])->assertOk()->assertJsonPath('data.name', 'Renamed Song');
        $this->deleteJson('/api/albums/'.$album['id'])->assertConflict();
        $this->deleteJson('/api/songs/'.$songId)->assertOk();
        $this->deleteJson('/api/albums/'.$album['id'])->assertOk();
        $this->deleteJson('/api/artists/'.$artist['id'])->assertOk();
    }

    public function test_non_admin_cannot_manage_catalog_or_other_users(): void
    {
        $user = User::factory()->create();
        $other = User::factory()->create();
        Sanctum::actingAs($user);
        $this->postJson('/api/artists', ['name' => 'Forbidden'])->assertForbidden();
        $this->getJson('/api/users')->assertForbidden();
        $this->putJson('/api/users/'.$other->id, ['name' => 'Changed'])->assertForbidden();
    }

    public function test_playlist_membership_order_ownership_and_soft_delete_restore(): void
    {
        $owner = User::factory()->create();
        Sanctum::actingAs($owner);
        $songs = Song::factory()->count(3)->create();
        $playlist = $this->postJson('/api/playlists', ['title' => 'Private mix', 'track_ids' => [$songs[0]->id]])->assertCreated()->json('data');
        $id = $playlist['id'];
        $this->postJson('/api/playlists/'.$id.'/songs', ['song_id' => $songs[1]->id])->assertOk()->assertJsonCount(2, 'data.trackIds');
        $this->postJson('/api/playlists/'.$id.'/songs', ['song_id' => $songs[1]->id])->assertOk()->assertJsonCount(2, 'data.trackIds');
        $this->putJson('/api/playlists/'.$id.'/order', ['track_ids' => [$songs[1]->id, $songs[0]->id]])->assertOk()->assertJsonPath('data.trackIds.0', (string) $songs[1]->id);
        $this->putJson('/api/playlists/'.$id.'/order', ['track_ids' => [$songs[0]->id]])->assertUnprocessable();
        Sanctum::actingAs(User::factory()->create());
        $this->putJson('/api/playlists/'.$id, ['title' => 'Stolen'])->assertForbidden();
        $this->getJson('/api/playlists/'.$id)->assertNotFound();
        Sanctum::actingAs($owner);
        $this->deleteJson('/api/playlists/'.$id)->assertOk();
        $this->assertSoftDeleted('playlists', ['id' => $id]);
        $this->getJson('/api/me/playlists/trash')->assertOk()->assertJsonCount(1, 'data');
        $this->postJson('/api/playlists/'.$id.'/restore')->assertOk();
        $this->assertNotSoftDeleted('playlists', ['id' => $id]);
    }

    public function test_personal_library_favorites_covers_and_photos_are_persistent(): void
    {
        Storage::fake('public');
        $owner = User::factory()->create();
        Sanctum::actingAs($owner);
        $song = Song::factory()->create();
        $playlist = Playlist::factory()->create(['user_id' => $owner->id]);
        $this->putJson('/api/me/liked-songs/'.$song->id)->assertOk();
        $this->getJson('/api/library')->assertOk()->assertJsonPath('data.likedTrackIds.0', (string) $song->id);
        $this->post('/api/playlists/'.$playlist->id.'/cover', ['cover' => UploadedFile::fake()->image('playlist.png')], ['Accept' => 'application/json'])->assertOk();
        $this->assertCount(1, Storage::disk('public')->allFiles('playlists'));
        $this->post('/api/me/photo', ['photo' => UploadedFile::fake()->image('profile.jpg')], ['Accept' => 'application/json'])->assertOk()->assertJsonStructure(['data' => ['photoUrl']]);
        $this->deleteJson('/api/me/photo')->assertOk()->assertJsonPath('data.photoUrl', null);
        $this->deleteJson('/api/me/liked-songs/'.$song->id)->assertOk();
        $this->getJson('/api/library')->assertJsonCount(0, 'data.likedTrackIds');
    }

    public function test_cors_and_error_responses_are_json_even_without_accept_header(): void
    {
        $this->options('/api/songs', [], ['Origin' => 'http://localhost:5173', 'Access-Control-Request-Method' => 'GET'])->assertNoContent()->assertHeader('Access-Control-Allow-Origin', 'http://localhost:5173');
        $this->get('/api/route-does-not-exist')->assertNotFound()->assertJsonPath('status', 404);
        $this->get('/api/songs/999999')->assertNotFound()->assertJsonPath('status', 404);
        Route::get('/api/test-failure', fn () => throw new \RuntimeException('Sensitive failure detail'));
        $this->get('/api/test-failure')->assertStatus(500)->assertJsonPath('message', 'An unexpected server error occurred.')->assertDontSee('Sensitive failure detail');
    }
}
