<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreSoftwareAppAssetRequest;
use App\Http\Requests\UpdateSoftwareAppAssetRequest;
use App\Models\SoftwareAppAsset;
use App\Services\SoftwareAppAssetService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\BinaryFileResponse;

class SoftwareAppAssetController extends Controller
{
    public function __construct(
        protected SoftwareAppAssetService $softwareService
    ) {}

    public function index(Request $request): JsonResponse
    {
        $assets = $this->softwareService->getSoftwareApps(
            $request->all(),
            $request->integer('per_page', 15)
        );

        return response()->json($assets);
    }

    public function export(Request $request): BinaryFileResponse
    {
        return $this->softwareService->export($request->all());
    }

    public function store(StoreSoftwareAppAssetRequest $request): JsonResponse
    {
        $asset = $this->softwareService->createSoftware($request->validated());
        return response()->json($asset, 201);
    }

    public function show(int $id): JsonResponse
    {
        $asset = $this->softwareService->getSoftwareDetail($id);
        return response()->json($asset);
    }

    public function update(UpdateSoftwareAppAssetRequest $request, int $id): JsonResponse
    {
        $asset = SoftwareAppAsset::findOrFail($id);
        $updated = $this->softwareService->updateSoftware($asset, $request->validated());
        return response()->json($updated);
    }

    public function destroy(int $id): JsonResponse
    {
        $this->softwareService->deleteSoftware($id);
        return response()->json(['message' => 'Software/App asset deleted']);
    }
}
