<?php

namespace App\Http\Controllers;

use App\Http\Requests\ArtistRequest;
use App\Http\Requests\ListRequest;
use App\Http\Resources\ArtistResource;
use App\Models\Artist;
use App\Services\MediaStorage;

class ArtistController extends Controller
{
    public function index(ListRequest $request)
    {
        return ArtistResource::collection(Artist::query()->when($request->filled('q'), fn ($q) => $q->where('name', 'like', '%'.$request->string('q').'%'))->orderBy('name')->paginate($request->integer('per_page', 15))->withQueryString());
    }

    public function show(Artist $artist)
    {
        return new ArtistResource($artist->load(['albums.songs.artists', 'albums.songs.album.artist', 'albums.artist']));
    }

    public function store(ArtistRequest $request, MediaStorage $media)
    {
        $data = $request->safe()->except('image');
        if ($request->hasFile('image')) {
            $data['image_path'] = $media->store($request->file('image'), 'artists');
        }

        return (new ArtistResource(Artist::create($data)))->response()->setStatusCode(201);
    }

    public function update(ArtistRequest $request, Artist $artist, MediaStorage $media)
    {
        $old = $artist->image_path;
        $data = $request->safe()->except('image');
        if ($request->hasFile('image')) {
            $data['image_path'] = $media->store($request->file('image'), 'artists');
        }$artist->update($data);
        if (isset($data['image_path'])) {
            $media->delete($old);
        }

        return new ArtistResource($artist);
    }

    public function destroy(Artist $artist, MediaStorage $media)
    {
        abort_if($artist->albums()->exists(), 409, 'Remove this artist’s albums before deleting the artist.');
        $old = $artist->image_path;
        $artist->delete();
        $media->delete($old);

        return response()->json(['message' => 'Artist deleted.']);
    }
}
