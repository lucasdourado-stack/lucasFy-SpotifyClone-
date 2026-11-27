<?php

namespace App\Http\Resources;

use App\Services\MediaStorage;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class AlbumResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return ['id' => (string) $this->id, 'title' => $this->title, 'artistId' => $this->artist_id, 'artist' => new ArtistResource($this->whenLoaded('artist')), 'coverUrl' => MediaStorage::url($this->cover_path), 'releasedAt' => $this->released_at?->format('Y-m-d'), 'songs' => SongResource::collection($this->whenLoaded('songs'))];
    }
}
