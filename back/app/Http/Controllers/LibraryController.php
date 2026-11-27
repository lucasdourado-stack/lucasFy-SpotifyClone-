<?php

namespace App\Http\Controllers;

use App\Http\Resources\PlaylistResource;
use App\Models\Playlist;
use App\Models\Song;
use App\Services\PlaylistManager;
use Illuminate\Http\Request;

class LibraryController extends Controller
{
    public function index(Request $request)
    {
        $user = $request->user();
        $records = Playlist::where('user_id', $user->id)->orWhereHas('savedBy', fn ($q) => $q->where('users.id', $user->id))->with(PlaylistManager::RELATIONS)->orderBy('created_at')->get();

        return response()->json(['data' => ['playlists' => PlaylistResource::collection($records)->resolve(), 'likedTrackIds' => $user->likedSongs()->pluck('songs.id')->map(fn ($id) => (string) $id)->values()]]);
    }

    public function savePlaylist(Request $request, Playlist $playlist)
    {
        abort_unless($playlist->is_public || $playlist->user_id === $request->user()->id, 404, 'Playlist not found.');
        $request->user()->savedPlaylists()->syncWithoutDetaching([$playlist->id]);

        return response()->json(['message' => 'Playlist saved.']);
    }

    public function removePlaylist(Request $request, Playlist $playlist)
    {
        $request->user()->savedPlaylists()->detach($playlist->id);

        return response()->json(['message' => 'Playlist removed from library.']);
    }

    public function like(Request $request, Song $song)
    {
        $request->user()->likedSongs()->syncWithoutDetaching([$song->id]);

        return response()->json(['message' => 'Song saved to liked songs.']);
    }

    public function unlike(Request $request, Song $song)
    {
        $request->user()->likedSongs()->detach($song->id);

        return response()->json(['message' => 'Song removed from liked songs.']);
    }
}
