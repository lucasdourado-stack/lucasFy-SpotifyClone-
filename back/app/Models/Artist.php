<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Str;

class Artist extends Model
{
    use HasFactory;

    protected $fillable = ['name', 'slug', 'biography', 'role', 'location', 'genres', 'image_path'];

    protected function casts(): array
    {
        return ['genres' => 'array'];
    }

    protected static function booted(): void
    {
        static::creating(function (Artist $artist) {
            $artist->name = trim($artist->name);
            if (! $artist->slug) {
                $slug = Str::slug($artist->name) ?: 'artist';
                $artist->slug = static::where('slug', $slug)->exists() ? $slug.'-'.Str::lower(Str::random(6)) : $slug;
            }
        });
    }

    public function getRouteKeyName(): string
    {
        return 'slug';
    }

    public function albums(): HasMany
    {
        return $this->hasMany(Album::class);
    }

    public function songs(): BelongsToMany
    {
        return $this->belongsToMany(Song::class);
    }
}
