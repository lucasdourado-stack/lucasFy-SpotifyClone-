<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->boolean('is_admin')->default(false);
            $table->string('photo_path')->nullable();
        });
        Schema::create('artists', function (Blueprint $table) {
            $table->id();
            $table->string('slug')->unique();
            $table->string('name')->index();
            $table->text('biography')->nullable();
            $table->string('role')->default('Artist');
            $table->string('location')->nullable();
            $table->json('genres')->nullable();
            $table->text('image_path')->nullable();
            $table->timestamps();
        });
        Schema::create('albums', function (Blueprint $table) {
            $table->id();
            $table->foreignId('artist_id')->constrained()->restrictOnDelete();
            $table->string('title')->index();
            $table->text('cover_path')->nullable();
            $table->date('released_at')->nullable();
            $table->timestamps();
        });
        Schema::create('songs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('album_id')->constrained()->restrictOnDelete();
            $table->string('name')->index();
            $table->unsignedInteger('duration');
            $table->text('audio_path')->nullable();
            $table->text('cover_path')->nullable();
            $table->string('color', 20)->default('#2a2a2a');
            $table->longText('lyrics')->nullable();
            $table->date('released_at')->nullable();
            $table->timestamps();
        });
        Schema::create('artist_song', function (Blueprint $table) {
            $table->foreignId('artist_id')->constrained()->cascadeOnDelete();
            $table->foreignId('song_id')->constrained()->cascadeOnDelete();
            $table->primary(['artist_id', 'song_id']);
        });
        Schema::create('playlists', function (Blueprint $table) {
            $table->string('id', 40)->primary();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->string('title')->index();
            $table->text('description')->nullable();
            $table->text('cover_path')->nullable();
            $table->string('color', 20)->default('#2a2a2a');
            $table->boolean('is_public')->default(false);
            $table->timestamps();
            $table->softDeletes();
        });
        Schema::create('playlist_song', function (Blueprint $table) {
            $table->string('playlist_id', 40);
            $table->foreign('playlist_id')->references('id')->on('playlists')->cascadeOnDelete();
            $table->foreignId('song_id')->constrained()->cascadeOnDelete();
            $table->unsignedInteger('position')->default(0);
            $table->timestamps();
            $table->primary(['playlist_id', 'song_id']);
        });
        Schema::create('playlist_user', function (Blueprint $table) {
            $table->string('playlist_id', 40);
            $table->foreign('playlist_id')->references('id')->on('playlists')->cascadeOnDelete();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->timestamps();
            $table->primary(['playlist_id', 'user_id']);
        });
        Schema::create('liked_songs', function (Blueprint $table) {
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->foreignId('song_id')->constrained()->cascadeOnDelete();
            $table->timestamps();
            $table->primary(['user_id', 'song_id']);
        });
    }

    public function down(): void
    {
        foreach (['liked_songs', 'playlist_user', 'playlist_song', 'playlists', 'artist_song', 'songs', 'albums', 'artists'] as $table) {
            Schema::dropIfExists($table);
        }Schema::table('users', fn (Blueprint $table) => $table->dropColumn(['is_admin', 'photo_path']));
    }
};
