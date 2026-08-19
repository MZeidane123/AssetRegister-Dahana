<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreWhitelistAccountRequest;
use App\Http\Requests\UpdateWhitelistAccountRequest;
use App\Services\WhitelistAccountService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class WhitelistAccountController extends Controller
{
    public function __construct(
        protected WhitelistAccountService $whitelistService
    ) {}

    public function index(Request $request, int $assetId): JsonResponse
    {
        $accounts = $this->whitelistService->getAccounts($request->segment(2), $assetId);
        return response()->json($accounts);
    }

    public function store(StoreWhitelistAccountRequest $request, int $assetId): JsonResponse
    {
        $account = $this->whitelistService->createAccount($request->segment(2), $assetId, $request->validated());
        return response()->json($account, 201);
    }

    public function update(UpdateWhitelistAccountRequest $request, int $assetId, int $accountId): JsonResponse
    {
        $account = $this->whitelistService->updateAccount($request->segment(2), $assetId, $accountId, $request->validated());
        return response()->json($account);
    }

    public function destroy(Request $request, int $assetId, int $accountId): JsonResponse
    {
        $this->whitelistService->deleteAccount($request->segment(2), $assetId, $accountId);
        return response()->json(['message' => 'Account removed']);
    }
}
