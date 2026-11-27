<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Album extends Model
{
    use HasFactory;

    protected $fillable = ['artist_id', 'title', 'cover_path', 'released_at'];

    protected function casts(): array
    {
        return ['released_at' => 'date'];
    }

    protected function title(): Attribute
    {
        return Attribute::make(set: fn (string $value) => trim(preg_replace('/\s+/u', ' ', $value)));
    }

    public function artist(): BelongsTo
    {
        return $this->belongsTo(Artist::class);
    }

    public function songs(): HasMany
    {
        return $this->hasMany(Song::class);
    }
}
