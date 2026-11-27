<?php

namespace App\Http\Controllers;

use App\Http\Requests\ListRequest;
use App\Http\Resources\ArtistResource;
use App\Http\Resources\PlaylistResource;
use App\Http\Resources\SongResource;
use App\Models\Artist;
use App\Models\Playlist;
use App\Models\Song;
use App\Services\PlaylistManager;

class CatalogController extends Controller
{
    public function index()
    {
        return response()->json(['data' => ['tracks' => SongResource::collection(Song::with(SongController::RELATIONS)->orderBy('id')->get())->resolve(), 'artists' => ArtistResource::collection(Artist::orderBy('id')->get())->resolve(), 'playlists' => PlaylistResource::collection(Playlist::visibleTo(auth('sanctum')->user())->with(PlaylistManager::RELATIONS)->get())->resolve(), 'sections' => config('catalog.sections', [])]]);
    }

    public function search(ListRequest $request)
    {
        $term = $request->string('q')->trim()->toString();
        $limit = $request->integer('per_page', 15);
        $songs = Song::with(SongController::RELATIONS)->where(fn ($q) => $q->where('name', 'like', '%'.$term.'%')->orWhereHas('artists', fn ($a) => $a->where('name', 'like', '%'.$term.'%')))->paginate($limit, ['*'], 'songs_page');
        $artists = Artist::where('name', 'like', '%'.$term.'%')->paginate($limit, ['*'], 'artists_page');
        $playlists = Playlist::visibleTo(auth('sanctum')->user())->with(PlaylistManager::RELATIONS)->where('title', 'like', '%'.$term.'%')->paginate($limit, ['*'], 'playlists_page');

        return response()->json(['songs' => SongResource::collection($songs)->response()->getData(true), 'artists' => ArtistResource::collection($artists)->response()->getData(true), 'playlists' => PlaylistResource::collection($playlists)->response()->getData(true)]);
    }
}
