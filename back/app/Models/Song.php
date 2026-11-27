<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;

class Song extends Model
{
    use HasFactory;

    protected $fillable = ['album_id', 'name', 'duration', 'audio_path', 'cover_path', 'color', 'lyrics', 'released_at'];

    protected function casts(): array
    {
        return ['duration' => 'integer', 'released_at' => 'date'];
    }

    protected function durationFormatted(): Attribute
    {
        return Attribute::make(get: fn () => str_pad((string) intdiv($this->duration, 60), 2, '0', STR_PAD_LEFT).':'.str_pad((string) ($this->duration % 60), 2, '0', STR_PAD_LEFT));
    }

    public function album(): BelongsTo
    {
        return $this->belongsTo(Album::class);
    }

    public function artists(): BelongsToMany
    {
        return $this->belongsToMany(Artist::class);
    }

    public function playlists(): BelongsToMany
    {
        return $this->belongsToMany(Playlist::class)->withPivot('position')->withTimestamps();
    }
}
