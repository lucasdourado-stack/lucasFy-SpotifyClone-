<?php

namespace App\Http\Controllers;

use App\Http\Requests\LoginRequest;
use App\Http\Requests\RegisterRequest;
use App\Http\Resources\UserResource;
use App\Models\User;
use App\Services\RegistrationService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\ValidationException;

class AuthController extends Controller
{
    public function register(RegisterRequest $request, RegistrationService $service)
    {
        $user = $service->register($request->validated());

        return $this->session($user, 201);
    }

    public function login(LoginRequest $request)
    {
        $user = User::where('email', strtolower($request->validated('email')))->first();
        if (! $user || ! Hash::check($request->validated('password'), $user->password)) {
            throw ValidationException::withMessages(['email' => ['Your email or password is incorrect.']]);
        }

        return $this->session($user);
    }

    private function session(User $user, int $status = 200)
    {
        $token = $user->createToken('lucasfy-web', ['*'], now()->addDays(7));

        return response()->json(['user' => (new UserResource($user))->resolve(), 'token' => $token->plainTextToken, 'expiresAt' => now()->addDays(7)->toISOString()], $status);
    }

    public function logout(Request $request)
    {
        $request->user()->currentAccessToken()?->delete();

        return response()->json(['message' => 'Logged out.']);
    }

    public function me(Request $request)
    {
        return new UserResource($request->user());
    }
}
