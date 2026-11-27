<?php

namespace App\Http\Resources;

use App\Services\MediaStorage;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class SongResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        $artists = $this->artists;
        $primary = $this->album?->artist;
        if ($artists->isEmpty() && $primary) {
            $artists = collect([$primary]);
        }

        return ['id' => (string) $this->id, 'name' => $this->name, 'artist' => $artists->pluck('name')->join(', '), 'artistIds' => $artists->pluck('slug')->values(), 'albumId' => (string) $this->album_id, 'album' => $this->album?->title ?? 'Single', 'duration' => $this->duration, 'durationFormatted' => $this->duration_formatted, 'audioUrl' => MediaStorage::audioUrl($this->audio_path), 'cover' => MediaStorage::url($this->cover_path ?: $this->album?->cover_path), 'color' => $this->color, 'lyrics' => $this->lyrics ?? '', 'releasedAt' => $this->released_at?->format('Y-m-d'), 'artistCover' => MediaStorage::url($primary?->image_path), 'info' => $primary?->biography ?? ''];
    }
}
