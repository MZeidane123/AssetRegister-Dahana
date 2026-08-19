<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreBrandRequest;
use App\Http\Requests\StoreLocationRequest;
use App\Http\Requests\StoreSubClassificationRequest;
use App\Http\Requests\StoreVendorRequest;
use App\Http\Requests\UpdateBrandRequest;
use App\Http\Requests\UpdateLocationRequest;
use App\Http\Requests\UpdateSubClassificationRequest;
use App\Http\Requests\UpdateVendorRequest;
use App\Models\Brand;
use App\Models\Location;
use App\Models\SubClassification;
use App\Models\Vendor;
use App\Services\MasterDataService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class MasterDataController extends Controller
{
    public function __construct(
        protected MasterDataService $masterDataService
    ) {}

    // Sub-Classification
    public function getSubClassifications(Request $request): JsonResponse
    {
        $data = $this->masterDataService->getSubClassifications($request->get('category'));
        return response()->json($data);
    }

    public function storeSubClassification(StoreSubClassificationRequest $request): JsonResponse
    {
        $sub = $this->masterDataService->storeSubClassification($request->validated());
        return response()->json($sub, 201);
    }

    public function updateSubClassification(UpdateSubClassificationRequest $request, int $id): JsonResponse
    {
        $sub = SubClassification::findOrFail($id);
        $updated = $this->masterDataService->updateSubClassification($sub, $request->validated());
        return response()->json($updated);
    }

    public function destroySubClassification(int $id): JsonResponse
    {
        $this->masterDataService->destroySubClassification($id);
        return response()->json(['message' => 'Sub-klasifikasi berhasil dihapus']);
    }

    // Brands
    public function getBrands(): JsonResponse
    {
        return response()->json($this->masterDataService->getBrands());
    }

    public function storeBrand(StoreBrandRequest $request): JsonResponse
    {
        $brand = $this->masterDataService->storeBrand($request->validated());
        return response()->json($brand, 201);
    }

    public function updateBrand(UpdateBrandRequest $request, int $id): JsonResponse
    {
        $brand = Brand::findOrFail($id);
        $updated = $this->masterDataService->updateBrand($brand, $request->validated());
        return response()->json($updated);
    }

    public function destroyBrand(int $id): JsonResponse
    {
        $this->masterDataService->destroyBrand($id);
        return response()->json(['message' => 'Brand berhasil dihapus']);
    }

    // Locations
    public function getLocations(): JsonResponse
    {
        return response()->json($this->masterDataService->getLocations());
    }

    public function storeLocation(StoreLocationRequest $request): JsonResponse
    {
        $location = $this->masterDataService->storeLocation($request->validated());
        return response()->json($location, 201);
    }

    public function updateLocation(UpdateLocationRequest $request, int $id): JsonResponse
    {
        $location = Location::findOrFail($id);
        $updated = $this->masterDataService->updateLocation($location, $request->validated());
        return response()->json($updated);
    }

    public function destroyLocation(int $id): JsonResponse
    {
        $this->masterDataService->destroyLocation($id);
        return response()->json(['message' => 'Lokasi berhasil dihapus']);
    }

    // Vendors
    public function getVendors(): JsonResponse
    {
        return response()->json($this->masterDataService->getVendors());
    }

    public function storeVendor(StoreVendorRequest $request): JsonResponse
    {
        $vendor = $this->masterDataService->storeVendor($request->validated());
        return response()->json($vendor, 201);
    }

    public function updateVendor(UpdateVendorRequest $request, int $id): JsonResponse
    {
        $vendor = Vendor::findOrFail($id);
        $updated = $this->masterDataService->updateVendor($vendor, $request->validated());
        return response()->json($updated);
    }

    public function destroyVendor(int $id): JsonResponse
    {
        $this->masterDataService->destroyVendor($id);
        return response()->json(['message' => 'Vendor berhasil dihapus']);
    }
}
