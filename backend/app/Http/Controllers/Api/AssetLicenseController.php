<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreAssetLicenseRequest;
use App\Services\AssetLicenseService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AssetLicenseController extends Controller
{
    public function __construct(
        protected AssetLicenseService $assetLicenseService
    ) {}

    public function index(Request $request, int $assetId): JsonResponse
    {
        $licenses = $this->assetLicenseService->getAssetLicenses($request->segment(2), $assetId);
        return response()->json($licenses);
    }

    public function store(StoreAssetLicenseRequest $request, int $assetId): JsonResponse
    {
        $assetLicense = $this->assetLicenseService->assignLicense($request->segment(2), $assetId, $request->validated());

        return response()->json($assetLicense, 201);
    }

    public function destroy(Request $request, int $assetId, int $licenseId): JsonResponse
    {
        $this->assetLicenseService->removeLicense($request->segment(2), $assetId, $licenseId);
        return response()->json(['message' => 'License allocation removed']);
    }
}
