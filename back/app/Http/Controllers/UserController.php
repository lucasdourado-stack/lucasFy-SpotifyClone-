<?php

namespace App\Http\Controllers;

use App\Http\Requests\ListRequest;
use App\Http\Requests\PhotoRequest;
use App\Http\Requests\RegisterRequest;
use App\Http\Requests\UserRequest;
use App\Http\Resources\UserResource;
use App\Models\User;
use App\Services\MediaStorage;
use App\Services\RegistrationService;
use Illuminate\Http\Request;

class UserController extends Controller
{
    private function authorizeUser(Request $request, User $user): void
    {
        abort_unless($request->user()->id === $user->id || $request->user()->is_admin, 403, 'You can only edit your own account.');
    }

    public function index(ListRequest $request)
    {
        return UserResource::collection(User::when($request->filled('q'), fn ($q) => $q->where('name', 'like', '%'.$request->string('q').'%'))->orderBy('id')->paginate($request->integer('per_page', 15)));
    }

    public function store(RegisterRequest $request, RegistrationService $service)
    {
        return (new UserResource($service->register($request->validated())))->response()->setStatusCode(201);
    }

    public function show(Request $request, User $user)
    {
        $this->authorizeUser($request, $user);

        return new UserResource($user);
    }

    public function update(UserRequest $request, User $user)
    {
        $this->authorizeUser($request, $user);
        $user->update($request->validated());

        return new UserResource($user);
    }

    public function destroy(Request $request, User $user)
    {
        $this->authorizeUser($request, $user);
        $user->tokens()->delete();
        $user->delete();

        return response()->json(['message' => 'Account deleted.']);
    }

    public function updateMe(UserRequest $request)
    {
        $request->user()->update($request->validated());

        return new UserResource($request->user());
    }

    public function photo(PhotoRequest $request, MediaStorage $media)
    {
        $user = $request->user();
        $old = $user->photo_path;
        $user->update(['photo_path' => $media->store($request->file('photo'), 'profiles')]);
        $media->delete($old);

        return new UserResource($user);
    }

    public function removePhoto(Request $request, MediaStorage $media)
    {
        $user = $request->user();
        $old = $user->photo_path;
        $user->update(['photo_path' => null]);
        $media->delete($old);

        return new UserResource($user);
    }
}
