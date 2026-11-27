<?php

namespace App\Http\Resources;

use App\Services\MediaStorage;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class PlaylistResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        $songs = $this->relationLoaded('songs') ? $this->songs : collect();

        return ['id' => (string) $this->id, 'title' => $this->title, 'description' => $this->description ?? '', 'coverUrl' => MediaStorage::url($this->cover_path ?: $songs->first()?->cover_path), 'color' => $this->color, 'owner' => $this->owner?->name, 'ownerId' => (string) $this->user_id, 'isPublic' => $this->is_public, 'trackIds' => $songs->pluck('id')->map(fn ($id) => (string) $id)->values(), 'songs' => SongResource::collection($this->whenLoaded('songs')), 'createdAt' => $this->created_at?->toISOString(), 'deletedAt' => $this->deleted_at?->toISOString()];
    }
}
