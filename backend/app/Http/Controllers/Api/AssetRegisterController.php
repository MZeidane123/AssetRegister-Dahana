<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Services\AssetRegisterService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AssetRegisterController extends Controller
{
    public function __construct(
        protected AssetRegisterService $registerService
    ) {}

    public function index(Request $request): JsonResponse
    {
        $data = $this->registerService->getUnifiedRegister(
            $request->get('type', 'all'),
            $request->get('search'),
            $request->integer('page', 1),
            $request->integer('per_page', 20)
        );

        return response()->json($data);
    }
}
