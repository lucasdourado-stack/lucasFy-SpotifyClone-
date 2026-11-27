<?php

namespace App\Http\Controllers;

use App\Http\Requests\ListRequest;
use App\Http\Requests\SongRequest;
use App\Http\Resources\SongResource;
use App\Models\Artist;
use App\Models\Song;
use App\Services\MediaStorage;

class SongController extends Controller
{
    public const RELATIONS = ['album.artist', 'artists'];

    public function index(ListRequest $request)
    {
        return SongResource::collection(Song::with(self::RELATIONS)->when($request->filled('q'), fn ($q) => $q->where('name', 'like', '%'.$request->string('q').'%'))->orderBy('id')->paginate($request->integer('per_page', 15))->withQueryString());
    }

    public function show(Song $song)
    {
        return new SongResource($song->load(self::RELATIONS));
    }

    private function fields(SongRequest $request, MediaStorage $media): array
    {
        $data = $request->safe()->except(['audio', 'cover', 'artist_ids', 'audio_url']);
        if ($request->has('audio_url')) {
            $data['audio_path'] = $request->validated('audio_url');
        }foreach (['audio' => 'audio_path', 'cover' => 'cover_path'] as $field => $column) {
            if ($request->hasFile($field)) {
                $data[$column] = $media->store($request->file($field), $field === 'audio' ? 'audio' : 'covers');
            }
        }

        return $data;
    }

    private function credits(SongRequest $request, Song $song): void
    {
        if ($request->has('artist_ids')) {
            $song->artists()->sync(Artist::whereIn('slug', $request->validated('artist_ids'))->pluck('id'));
        } elseif (! $song->artists()->exists()) {
            $song->artists()->sync([$song->album->artist_id]);
        }
    }

    public function store(SongRequest $request, MediaStorage $media)
    {
        $song = Song::create($this->fields($request, $media));
        $this->credits($request, $song);

        return (new SongResource($song->load(self::RELATIONS)))->response()->setStatusCode(201);
    }

    public function update(SongRequest $request, Song $song, MediaStorage $media)
    {
        $old = ['audio_path' => $song->audio_path, 'cover_path' => $song->cover_path];
        $data = $this->fields($request, $media);
        $song->update($data);
        $this->credits($request, $song);
        foreach ($old as $field => $path) {
            if (isset($data[$field]) && $data[$field] !== $path) {
                $media->delete($path);
            }
        }

        return new SongResource($song->load(self::RELATIONS));
    }

    public function destroy(Song $song, MediaStorage $media)
    {
        $audio = $song->audio_path;
        $cover = $song->cover_path;
        $song->delete();
        $media->delete($audio);
        $media->delete($cover);

        return response()->json(['message' => 'Song deleted.']);
    }
}
