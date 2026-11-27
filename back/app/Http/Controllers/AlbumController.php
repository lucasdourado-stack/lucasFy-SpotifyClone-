<?php

namespace App\Http\Controllers;

use App\Http\Requests\AlbumRequest;
use App\Http\Requests\ListRequest;
use App\Http\Resources\AlbumResource;
use App\Models\Album;
use App\Services\MediaStorage;

class AlbumController extends Controller
{
    private const RELATIONS = ['artist', 'songs.artists', 'songs.album.artist'];

    public function index(ListRequest $request)
    {
        return AlbumResource::collection(Album::with(self::RELATIONS)->when($request->filled('q'), fn ($q) => $q->where('title', 'like', '%'.$request->string('q').'%'))->orderBy('id')->paginate($request->integer('per_page', 15))->withQueryString());
    }

    public function show(Album $album)
    {
        return new AlbumResource($album->load(self::RELATIONS));
    }

    public function store(AlbumRequest $request, MediaStorage $media)
    {
        $data = $request->safe()->except('cover');
        if ($request->hasFile('cover')) {
            $data['cover_path'] = $media->store($request->file('cover'), 'albums');
        }$album = Album::create($data);

        return (new AlbumResource($album->load('artist')))->response()->setStatusCode(201);
    }

    public function update(AlbumRequest $request, Album $album, MediaStorage $media)
    {
        $old = $album->cover_path;
        $data = $request->safe()->except('cover');
        if ($request->hasFile('cover')) {
            $data['cover_path'] = $media->store($request->file('cover'), 'albums');
        }$album->update($data);
        if (isset($data['cover_path'])) {
            $media->delete($old);
        }

        return new AlbumResource($album->load(self::RELATIONS));
    }

    public function destroy(Album $album, MediaStorage $media)
    {
        abort_if($album->songs()->exists(), 409, 'Remove the songs before deleting this album.');
        $old = $album->cover_path;
        $album->delete();
        $media->delete($old);

        return response()->json(['message' => 'Album deleted.']);
    }
}
