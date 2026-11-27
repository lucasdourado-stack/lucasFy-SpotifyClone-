<?php

use App\Http\Middleware\RequireAdmin;
use Illuminate\Auth\Access\AuthorizationException;
use Illuminate\Auth\AuthenticationException;
use Illuminate\Database\Eloquent\ModelNotFoundException;
use Illuminate\Database\QueryException;
use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;
use Symfony\Component\HttpKernel\Exception\HttpExceptionInterface;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(api: __DIR__.'/../routes/api.php', health: '/up')
    ->withMiddleware(function (Middleware $middleware) {
        $middleware->alias(['admin' => RequireAdmin::class]);
        $middleware->redirectGuestsTo(fn () => null);
    })
    ->withExceptions(function (Exceptions $exceptions) {
        $exceptions->shouldRenderJsonWhen(fn (Request $request, Throwable $e) => true);
        $exceptions->render(function (Throwable $e, Request $request) {
            $status = match (true) {
                $e instanceof ValidationException => 422,$e instanceof AuthenticationException => 401,$e instanceof AuthorizationException => 403,$e instanceof ModelNotFoundException => 404,$e instanceof HttpExceptionInterface => $e->getStatusCode(),$e instanceof QueryException && $e->getCode() === '23000' => 409,default => 500
            };
            $message = match ($status) {
                401 => 'Please log in to continue.',403 => 'You do not have permission to perform this action.',404 => 'The requested resource was not found.',409 => 'This operation conflicts with an existing record.',500 => 'An unexpected server error occurred.',default => $e->getMessage() ?: 'The request could not be completed.'
            };

            return response()->json(['message' => $message, 'status' => $status, 'errors' => $e instanceof ValidationException ? $e->errors() : (object) []], $status, $status === 429 && $e instanceof HttpExceptionInterface ? $e->getHeaders() : []);
        });
    })->create();
