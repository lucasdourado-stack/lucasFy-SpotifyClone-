<?php

namespace App\Services;

use App\Models\Playlist;
use App\Models\User;
use Illuminate\Support\Facades\DB;

class PlaylistManager
{
    public const RELATIONS = ['owner', 'songs.album.artist', 'songs.artists'];

    public function authorize(Playlist $playlist, User $user): void
    {
        abort_unless($playlist->user_id === $user->id || $user->is_admin, 403, 'You can only edit your own playlists.');
    }

    public function sync(Playlist $playlist, array $ids): void
    {
        $map = [];
        foreach (array_values($ids) as $position => $id) {
            $map[$id] = ['position' => $position];
        }$playlist->songs()->sync($map);
    }

    public function add(Playlist $playlist, int $songId): void
    {
        DB::transaction(function () use ($playlist, $songId) {
            Playlist::whereKey($playlist->id)->lockForUpdate()->firstOrFail();
            if (! $playlist->songs()->where('songs.id', $songId)->exists()) {
                $playlist->songs()->attach($songId, ['position' => (int) $playlist->songs()->max('playlist_song.position') + 1]);
            }
        });
    }
}
