<?php

namespace App\Services;

use App\Models\Album;
use App\Models\Artist;
use App\Models\Playlist;
use App\Models\Song;
use App\Models\User;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;

class MediaStorage
{
    public function store(UploadedFile $file, string $directory): string
    {
        return $file->store($directory, 'public');
    }

    public function delete(?string $path): void
    {
        if (! $path || filter_var($path, FILTER_VALIDATE_URL)) {
            return;
        } if (Artist::where('image_path', $path)->exists() || Album::where('cover_path', $path)->exists() || Song::where('audio_path', $path)->orWhere('cover_path', $path)->exists() || Playlist::withTrashed()->where('cover_path', $path)->exists() || User::where('photo_path', $path)->exists()) {
            return;
        } Storage::disk('public')->delete($path);
    }

    public static function audioUrl(?string $path): ?string
    {
        if (! $path || filter_var($path, FILTER_VALIDATE_URL)) {
            return $path;
        }

        return url('/api/media/'.implode('/', array_map('rawurlencode', explode('/', $path))));
    }

    public static function url(?string $path): ?string
    {
        if (! $path) {
            return null;
        }

        return filter_var($path, FILTER_VALIDATE_URL) ? $path : Storage::disk('public')->url($path);
    }
}
