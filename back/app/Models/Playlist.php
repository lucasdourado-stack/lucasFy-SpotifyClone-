<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Support\Str;

class Playlist extends Model
{
    use HasFactory, SoftDeletes;

    public $incrementing = false;

    protected $keyType = 'string';

    protected $fillable = ['title', 'description', 'is_public', 'cover_path', 'color'];

    protected function casts(): array
    {
        return ['is_public' => 'boolean'];
    }

    protected static function booted(): void
    {
        static::creating(function (Playlist $playlist) {
            $playlist->id ??= (string) Str::ulid();
        });
    }

    public function owner(): BelongsTo
    {
        return $this->belongsTo(User::class, 'user_id');
    }

    public function songs(): BelongsToMany
    {
        return $this->belongsToMany(Song::class)->withPivot('position')->withTimestamps()->orderByPivot('position');
    }

    public function savedBy(): BelongsToMany
    {
        return $this->belongsToMany(User::class)->withTimestamps();
    }

    public function scopeVisibleTo($query, ?User $user)
    {
        return $query->where(fn ($q) => $q->where('is_public', true)->when($user, fn ($q) => $q->orWhere('user_id', $user->id)));
    }
}
