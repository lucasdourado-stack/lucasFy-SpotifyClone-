<?php

namespace Database\Seeders;

use App\Models\Album;
use App\Models\Artist;
use App\Models\Playlist;
use App\Models\Song;
use App\Models\User;
use App\Services\PlaylistManager;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Storage;

class DatabaseSeeder extends Seeder
{
    private array $artwork = [];

    private string $root;

    private function media(?string $value): ?string
    {
        if (! $value) {
            return null;
        }
        $value = $this->artwork[$value] ?? $value;
        if (filter_var($value, FILTER_VALIDATE_URL)) {
            return $value;
        }
        $relative = preg_replace('#^/mock/#', '', $value);
        $sourceRoot = str_starts_with($relative, 'audio/') ? realpath(resource_path('media')) : $this->root;
        $source = realpath($sourceRoot.'/'.$relative);
        if (! $sourceRoot || ! $source || ! str_starts_with($source, $sourceRoot.DIRECTORY_SEPARATOR)) {
            throw new \RuntimeException('Seed media is missing: '.$relative);
        }
        $target = 'seed/'.$relative;
        if (! Storage::disk('public')->exists($target)) {
            Storage::disk('public')->put($target, fopen($source, 'rb'));
        }

        return $target;
    }

    public function run(): void
    {
        $catalog = json_decode(file_get_contents(__DIR__.'/data/catalog.json'), true, 512, JSON_THROW_ON_ERROR);
        $this->artwork = json_decode(file_get_contents(__DIR__.'/data/artwork.json'), true, 512, JSON_THROW_ON_ERROR);
        $root = realpath(env('SEED_MEDIA_ROOT', base_path('../front/public/mock')));
        if (! $root) {
            throw new \RuntimeException('Set SEED_MEDIA_ROOT to the original mock media directory.');
        }
        $this->root = $root;
        if (app()->environment('production')) {
            $email = env('SEED_ADMIN_EMAIL');
            $password = env('SEED_ADMIN_PASSWORD');
            if (! $email || ! $password || strlen($password) < 12) {
                throw new \RuntimeException('Production seeding requires SEED_ADMIN_EMAIL and a strong SEED_ADMIN_PASSWORD.');
            }
            $lucas = User::firstOrCreate(['email' => $email], User::factory()->raw(['name' => 'Administrator', 'email' => $email, 'password' => Hash::make($password)]));
            $alex = $lucas;
        } else {
            $lucas = User::firstOrCreate(['email' => 'lucas@lucasfy.test'], User::factory()->raw(['name' => 'Lucas', 'email' => 'lucas@lucasfy.test', 'password' => Hash::make('Lucasfy123!')]));
            $alex = User::firstOrCreate(['email' => 'alex@lucasfy.test'], User::factory()->raw(['name' => 'Alex', 'email' => 'alex@lucasfy.test', 'password' => Hash::make('Lucasfy123!')]));
        }
        $lucas->forceFill(['is_admin' => true])->save();
        foreach ($catalog['artists'] as $row) {
            Artist::updateOrCreate(['slug' => $row['id']], Artist::factory()->raw(['slug' => $row['id'], 'name' => $row['name'], 'biography' => $row['biography'] ?? '', 'role' => $row['role'] ?? 'Artist', 'location' => $row['location'] ?? '', 'genres' => $row['genres'] ?? [], 'image_path' => $this->media($row['image'] ?? null)]));
        }
        foreach ($catalog['tracks'] as $row) {
            $artist = Artist::where('slug', $row['artistIds'][0])->firstOrFail();
            $album = Album::firstOrCreate(['artist_id' => $artist->id, 'title' => $row['album'] ?? 'Singles'], Album::factory()->raw(['artist_id' => $artist->id, 'title' => $row['album'] ?? 'Singles', 'cover_path' => $this->media($row['cover']), 'released_at' => $row['releasedAt'] ?? null]));
            $song = Song::updateOrCreate(['id' => $row['id']], Song::factory()->raw(['album_id' => $album->id, 'name' => $row['name'], 'duration' => $row['duration'], 'audio_path' => $this->media($row['audioUrl'] ?? null), 'cover_path' => $this->media($row['cover']), 'color' => $row['color'], 'lyrics' => $row['lyrics'] ?? null, 'released_at' => $row['releasedAt'] ?? null]));
            $song->artists()->sync(Artist::whereIn('slug', $row['artistIds'])->pluck('id'));
        }
        $manager = app(PlaylistManager::class);
        foreach ($catalog['playlists'] as $row) {
            $owner = (string) $row['id'] === '5' ? $alex : $lucas;
            $playlist = Playlist::withTrashed()->updateOrCreate(['id' => (string) $row['id']], Playlist::factory()->raw(['user_id' => $owner->id, 'title' => $row['title'], 'description' => $row['description'] ?? '', 'is_public' => true, 'cover_path' => $this->media($row['coverUrl']), 'color' => $row['color'] ?? '#2a2a2a', 'created_at' => $row['createdAt'] ?? now()]));
            $manager->sync($playlist, $row['trackIds']);
        }
    }
}
