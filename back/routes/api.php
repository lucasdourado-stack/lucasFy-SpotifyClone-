<?php

use App\Http\Controllers\AlbumController;
use App\Http\Controllers\ArtistController;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\CatalogController;
use App\Http\Controllers\LibraryController;
use App\Http\Controllers\MediaController;
use App\Http\Controllers\PlaylistController;
use App\Http\Controllers\SongController;
use App\Http\Controllers\UserController;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Route;

Route::get('/health', function () {
    DB::select('SELECT 1');

    return ['status' => 'ok', 'service' => 'lucasfy-api'];
});
Route::post('/register', [AuthController::class, 'register'])->middleware('throttle:10,1');
Route::post('/login', [AuthController::class, 'login'])->middleware('throttle:10,1');
Route::get('/media/{path}', [MediaController::class, 'show'])->where('path', '.*');
Route::get('/catalog', [CatalogController::class, 'index']);
Route::get('/search', [CatalogController::class, 'search']);
Route::apiResource('artists', ArtistController::class)->only(['index', 'show']);
Route::apiResource('albums', AlbumController::class)->only(['index', 'show']);
Route::apiResource('songs', SongController::class)->only(['index', 'show']);
Route::get('/tracks', [SongController::class, 'index']);
Route::get('/playlists', [PlaylistController::class, 'index']);
Route::get('/playlists/{playlist}', [PlaylistController::class, 'show']);
Route::middleware('auth:sanctum')->group(function () {
    Route::get('/me', [AuthController::class, 'me']);
    Route::put('/me', [UserController::class, 'updateMe']);
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::post('/me/photo', [UserController::class, 'photo']);
    Route::delete('/me/photo', [UserController::class, 'removePhoto']);
    Route::get('/library', [LibraryController::class, 'index']);
    Route::put('/me/library/playlists/{playlist}', [LibraryController::class, 'savePlaylist']);
    Route::delete('/me/library/playlists/{playlist}', [LibraryController::class, 'removePlaylist']);
    Route::put('/me/liked-songs/{song}', [LibraryController::class, 'like']);
    Route::delete('/me/liked-songs/{song}', [LibraryController::class, 'unlike']);
    Route::get('/me/playlists/trash', [PlaylistController::class, 'trash']);
    Route::post('/playlists/{id}/restore', [PlaylistController::class, 'restore']);
    Route::apiResource('playlists', PlaylistController::class)->only(['store', 'update', 'destroy']);
    Route::post('/playlists/{playlist}/songs', [PlaylistController::class, 'add']);
    Route::delete('/playlists/{playlist}/songs/{song}', [PlaylistController::class, 'remove']);
    Route::put('/playlists/{playlist}/order', [PlaylistController::class, 'reorder']);
    Route::post('/playlists/{playlist}/cover', [PlaylistController::class, 'cover']);
    Route::delete('/playlists/{playlist}/cover', [PlaylistController::class, 'removeCover']);
    Route::apiResource('users', UserController::class)->only(['show', 'update', 'destroy']);
    Route::middleware('admin')->group(function () {
        Route::apiResource('users', UserController::class)->only(['index', 'store']);
        Route::apiResource('artists', ArtistController::class)->only(['store', 'update', 'destroy']);
        Route::apiResource('albums', AlbumController::class)->only(['store', 'update', 'destroy']);
        Route::apiResource('songs', SongController::class)->only(['store', 'update', 'destroy']);
    });
});
Route::fallback(fn () => abort(404, 'API route not found.'));
