<?php

namespace App\Http\Resources;

use App\Services\MediaStorage;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ArtistResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return ['id' => $this->slug, 'databaseId' => $this->id, 'name' => $this->name, 'image' => MediaStorage::url($this->image_path), 'biography' => $this->biography ?? '', 'role' => $this->role, 'location' => $this->location ?? '', 'genres' => $this->genres ?? [], 'albums' => AlbumResource::collection($this->whenLoaded('albums'))];
    }
}
