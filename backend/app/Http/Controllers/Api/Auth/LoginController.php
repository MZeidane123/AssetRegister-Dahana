<?php

namespace App\Http\Controllers\Api\Auth;

use App\Http\Controllers\Controller;
use App\Http\Requests\LoginRequest;
use App\Services\AuthService;
use Illuminate\Http\JsonResponse;

class LoginController extends Controller
{
    public function __construct(
        protected AuthService $authService
    ) {}

    public function store(LoginRequest $request): JsonResponse
    {
        $authData = $this->authService->login($request->validated());

        if (!$authData) {
            return response()->json([
                'message' => 'Invalid credentials',
            ], 401);
        }

        return response()->json($authData);
    }
}
