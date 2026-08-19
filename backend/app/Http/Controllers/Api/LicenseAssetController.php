<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreLicenseAssetRequest;
use App\Http\Requests\UpdateLicenseAssetRequest;
use App\Models\LicenseAsset;
use App\Services\LicenseAssetService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\BinaryFileResponse;

class LicenseAssetController extends Controller
{
    public function __construct(
        protected LicenseAssetService $licenseService
    ) {}

    public function index(Request $request): JsonResponse
    {
        $assets = $this->licenseService->getLicenses(
            $request->all(),
            $request->integer('per_page', 15)
        );

        return response()->json($assets);
    }

    public function export(Request $request): BinaryFileResponse
    {
        return $this->licenseService->export($request->all());
    }

    public function store(StoreLicenseAssetRequest $request): JsonResponse
    {
        $asset = $this->licenseService->createLicense($request->validated());
        return response()->json($asset, 201);
    }

    public function show(int $id): JsonResponse
    {
        $asset = $this->licenseService->getLicenseDetail($id);
        return response()->json($asset);
    }

    public function update(UpdateLicenseAssetRequest $request, int $id): JsonResponse
    {
        $asset = LicenseAsset::findOrFail($id);
        $updated = $this->licenseService->updateLicense($asset, $request->validated());
        return response()->json($updated);
    }

    public function destroy(int $id): JsonResponse
    {
        $this->licenseService->deleteLicense($id);
        return response()->json(['message' => 'License asset deleted']);
    }

    public function seatUsage(int $id): JsonResponse
    {
        $data = $this->licenseService->getSeatUsage($id);
        return response()->json($data);
    }
}
