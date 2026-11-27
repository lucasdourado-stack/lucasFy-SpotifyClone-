<?php

namespace App\Http\Controllers;

use App\Http\Requests\CoverRequest;
use App\Http\Requests\ListRequest;
use App\Http\Requests\PlaylistOrderRequest;
use App\Http\Requests\PlaylistRequest;
use App\Http\Requests\SongAttachRequest;
use App\Http\Resources\PlaylistResource;
use App\Models\Playlist;
use App\Models\Song;
use App\Services\MediaStorage;
use App\Services\PlaylistManager;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class PlaylistController extends Controller
{
    public function index(ListRequest $request)
    {
        return PlaylistResource::collection(Playlist::visibleTo(auth('sanctum')->user())->with(PlaylistManager::RELATIONS)->when($request->filled('q'), fn ($q) => $q->where('title', 'like', '%'.$request->string('q').'%'))->orderBy('id')->paginate($request->integer('per_page', 15))->withQueryString());
    }

    public function show(Playlist $playlist)
    {
        abort_unless($playlist->is_public || auth('sanctum')->id() === $playlist->user_id, 404, 'Playlist not found.');

        return new PlaylistResource($playlist->load(PlaylistManager::RELATIONS));
    }

    public function store(PlaylistRequest $request, PlaylistManager $manager, MediaStorage $media)
    {
        $data = $request->safe()->except(['track_ids', 'cover']);
        if ($request->hasFile('cover')) {
            $data['cover_path'] = $media->store($request->file('cover'), 'playlists');
        }$playlist = DB::transaction(function () use ($request, $data, $manager) {
            $playlist = $request->user()->playlists()->create($data);
            $manager->sync($playlist, $request->validated('track_ids', []));

            return $playlist;
        });

        return (new PlaylistResource($playlist->load(PlaylistManager::RELATIONS)))->response()->setStatusCode(201);
    }

    public function update(PlaylistRequest $request, Playlist $playlist, PlaylistManager $manager, MediaStorage $media)
    {
        $manager->authorize($playlist, $request->user());
        $old = $playlist->cover_path;
        $data = $request->safe()->except(['track_ids', 'cover']);
        if ($request->hasFile('cover')) {
            $data['cover_path'] = $media->store($request->file('cover'), 'playlists');
        }DB::transaction(function () use ($playlist, $request, $manager, $data) {
            $playlist->update($data);
            if ($request->has('track_ids')) {
                $manager->sync($playlist, $request->validated('track_ids'));
            }
        });
        if (isset($data['cover_path'])) {
            $media->delete($old);
        }

        return new PlaylistResource($playlist->load(PlaylistManager::RELATIONS));
    }

    public function destroy(Request $request, Playlist $playlist, PlaylistManager $manager)
    {
        $manager->authorize($playlist, $request->user());
        $playlist->delete();

        return response()->json(['message' => 'Playlist moved to trash.']);
    }

    public function trash(Request $request)
    {
        return PlaylistResource::collection($request->user()->playlists()->onlyTrashed()->with(PlaylistManager::RELATIONS)->paginate(15));
    }

    public function restore(Request $request, string $id, PlaylistManager $manager)
    {
        $playlist = Playlist::onlyTrashed()->findOrFail($id);
        $manager->authorize($playlist, $request->user());
        $playlist->restore();

        return new PlaylistResource($playlist->load(PlaylistManager::RELATIONS));
    }

    public function add(SongAttachRequest $request, Playlist $playlist, PlaylistManager $manager)
    {
        $manager->authorize($playlist, $request->user());
        $manager->add($playlist, $request->integer('song_id'));

        return new PlaylistResource($playlist->load(PlaylistManager::RELATIONS));
    }

    public function remove(Request $request, Playlist $playlist, Song $song, PlaylistManager $manager)
    {
        $manager->authorize($playlist, $request->user());
        $playlist->songs()->detach($song->id);

        return new PlaylistResource($playlist->load(PlaylistManager::RELATIONS));
    }

    public function reorder(PlaylistOrderRequest $request, Playlist $playlist, PlaylistManager $manager)
    {
        $manager->authorize($playlist, $request->user());
        $ids = $request->validated('track_ids');
        $current = $playlist->songs()->pluck('songs.id')->sort()->values()->all();
        $wanted = collect($ids)->map(fn ($id) => (int) $id)->sort()->values()->all();
        abort_unless($current === $wanted, 422, 'Include every song exactly once when reordering.');
        $manager->sync($playlist, $ids);

        return new PlaylistResource($playlist->load(PlaylistManager::RELATIONS));
    }

    public function cover(CoverRequest $request, Playlist $playlist, PlaylistManager $manager, MediaStorage $media)
    {
        $manager->authorize($playlist, $request->user());
        $old = $playlist->cover_path;
        $playlist->update(['cover_path' => $media->store($request->file('cover'), 'playlists')]);
        $media->delete($old);

        return new PlaylistResource($playlist->load(PlaylistManager::RELATIONS));
    }

    public function removeCover(Request $request, Playlist $playlist, PlaylistManager $manager, MediaStorage $media)
    {
        $manager->authorize($playlist, $request->user());
        $old = $playlist->cover_path;
        $playlist->update(['cover_path' => null]);
        $media->delete($old);

        return new PlaylistResource($playlist->load(PlaylistManager::RELATIONS));
    }
}
