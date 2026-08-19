<?php

namespace App\Services;

use App\Models\Brand;
use App\Models\LicenseAsset;
use App\Models\Location;
use App\Models\NotebookAsset;
use App\Models\PhysicalAsset;
use App\Models\SoftwareAppAsset;
use App\Models\SubClassification;
use App\Models\Vendor;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Validation\ValidationException;

class MasterDataService
{
    // SubClassification
    public function getSubClassifications(?string $category = null): Collection
    {
        $query = SubClassification::query();
        if ($category) {
            $query->where('category', $category);
        }
        return $query->orderBy('category')->orderBy('name')->get();
    }

    public function storeSubClassification(array $validated): SubClassification
    {
        return SubClassification::create($validated);
    }

    public function updateSubClassification(SubClassification $sub, array $validated): SubClassification
    {
        $sub->update($validated);
        return $sub;
    }

    public function destroySubClassification(int $id): void
    {
        $sub = SubClassification::findOrFail($id);

        $physicalCount = PhysicalAsset::where('sub_classification_id', $id)->count();
        $softwareCount = SoftwareAppAsset::where('sub_classification_id', $id)->count();
        $totalUsage = $physicalCount + $softwareCount;

        if ($totalUsage > 0) {
            $details = [];
            if ($physicalCount > 0) $details[] = "$physicalCount Aset Fisik";
            if ($softwareCount > 0) $details[] = "$softwareCount Aset Software";
            throw ValidationException::withMessages([
                'usage' => "Sub-klasifikasi \"{$sub->name}\" tidak dapat dihapus karena masih digunakan oleh " . implode(' dan ', $details) . ". Silakan ubah klasifikasi pada aset terkait terlebih dahulu."
            ]);
        }

        $sub->delete();
    }

    // Brands
    public function getBrands(): Collection
    {
        return Brand::orderBy('name')->get();
    }

    public function storeBrand(array $validated): Brand
    {
        return Brand::create($validated);
    }

    public function updateBrand(Brand $brand, array $validated): Brand
    {
        $brand->update($validated);
        return $brand;
    }

    public function destroyBrand(int $id): void
    {
        $brand = Brand::findOrFail($id);

        $physicalCount = PhysicalAsset::where('brand_id', $id)->count();
        if ($physicalCount > 0) {
            throw ValidationException::withMessages([
                'usage' => "Brand / Merek \"{$brand->name}\" tidak dapat dihapus karena masih digunakan oleh $physicalCount unit Aset Fisik. Silakan ubah merek pada aset terkait terlebih dahulu."
            ]);
        }

        $brand->delete();
    }

    // Locations
    public function getLocations(): Collection
    {
        return Location::orderBy('name')->get();
    }

    public function storeLocation(array $validated): Location
    {
        return Location::create($validated);
    }

    public function updateLocation(Location $location, array $validated): Location
    {
        $location->update($validated);
        return $location;
    }

    public function destroyLocation(int $id): void
    {
        $location = Location::findOrFail($id);

        $physicalCount = PhysicalAsset::where('location_id', $id)->count();
        $softwareCount = SoftwareAppAsset::where('location_id', $id)->count();
        $totalUsage = $physicalCount + $softwareCount;

        if ($totalUsage > 0) {
            $details = [];
            if ($physicalCount > 0) $details[] = "$physicalCount Aset Fisik";
            if ($softwareCount > 0) $details[] = "$softwareCount Aset Software";
            throw ValidationException::withMessages([
                'usage' => "Lokasi \"{$location->name}\" tidak dapat dihapus karena masih digunakan oleh " . implode(' dan ', $details) . ". Silakan pindahkan lokasi aset terkait terlebih dahulu."
            ]);
        }

        $location->delete();
    }

    // Vendors
    public function getVendors(): Collection
    {
        return Vendor::orderBy('name')->get();
    }

    public function storeVendor(array $validated): Vendor
    {
        return Vendor::create($validated);
    }

    public function updateVendor(Vendor $vendor, array $validated): Vendor
    {
        $vendor->update($validated);
        return $vendor;
    }

    public function destroyVendor(int $id): void
    {
        $vendor = Vendor::findOrFail($id);

        $notebookCount = NotebookAsset::where('vendor_id', $id)->count();
        $licenseCount  = LicenseAsset::where('vendor_id', $id)->count();
        $totalUsage = $notebookCount + $licenseCount;

        if ($totalUsage > 0) {
            $details = [];
            if ($notebookCount > 0) $details[] = "$notebookCount unit Aset Notebook";
            if ($licenseCount > 0)  $details[] = "$licenseCount Aset Lisensi";
            throw ValidationException::withMessages([
                'usage' => "Vendor \"{$vendor->name}\" tidak dapat dihapus karena masih digunakan oleh " . implode(' dan ', $details) . ". Silakan ubah vendor pada aset terkait terlebih dahulu."
            ]);
        }

        $vendor->delete();
    }
}
