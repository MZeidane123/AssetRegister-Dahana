<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\GetAssetHistoryRequest;
use App\Http\Requests\StoreAssetHistoryRequest;
use App\Services\AssetHistoryService;
use Illuminate\Http\JsonResponse;

class AssetHistoryController extends Controller
{
    public function __construct(
        protected AssetHistoryService $historyService
    ) {}

    public function index(GetAssetHistoryRequest $request): JsonResponse
    {
        $histories = $this->historyService->getHistories(
            $request->input('asset_type'),
            $request->integer('asset_id')
        );

        return response()->json($histories);
    }

    public function store(StoreAssetHistoryRequest $request): JsonResponse
    {
        $history = $this->historyService->recordHistory($request->validated());
        return response()->json($history, 201);
    }
}
