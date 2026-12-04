<?php

namespace App\Modules\Authentication\Controllers;

use App\Http\Controllers\Controller;
use App\Modules\Authentication\Requests\LoginRequest;
use App\Modules\Authentication\Resources\AuthenticatedUserResource;
use App\Modules\Authentication\Services\AuthService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AuthController extends Controller
{
    public function __construct(
        private readonly AuthService $authService,
    ) {}

    /**
     * Authenticate user and start SPA session.
     */
    public function login(LoginRequest $request): JsonResponse
    {
        $user = $this->authService->login($request->validated(), $request);

        return response()->json([
            'status' => 'success',
            'message' => 'Inicio de sesión exitoso.',
            'data' => AuthenticatedUserResource::make($user)->resolve($request),
        ], 200);
    }

    /**
     * Return authenticated user profile and roles.
     */
    public function me(Request $request): JsonResponse
    {
        $user = $this->authService->me($request);

        return response()->json([
            'status' => 'success',
            'message' => 'Usuario autenticado.',
            'data' => AuthenticatedUserResource::make($user)->resolve($request),
        ], 200);
    }

    /**
     * End the current authenticated session.
     */
    public function logout(Request $request): JsonResponse
    {
        $this->authService->logout($request);

        return response()->json([
            'status' => 'success',
            'message' => 'Sesión cerrada correctamente.',
        ], 200);
    }
}
