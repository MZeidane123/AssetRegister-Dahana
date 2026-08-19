<?php

namespace App\Services;

use App\Models\AssetLicense;
use App\Models\LicenseAsset;
use App\Models\NotebookAsset;
use App\Models\PhysicalAsset;
use App\Models\SoftwareAppAsset;
use Carbon\Carbon;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Validation\ValidationException;

class AssetLicenseService
{
    public function resolveAsset(string $segment, int $id): Model
    {
        return match ($segment) {
            'notebook-assets'     => NotebookAsset::findOrFail($id),
            'physical-assets',
            'server-assets'       => PhysicalAsset::findOrFail($id),
            'software-app-assets' => SoftwareAppAsset::findOrFail($id),
            default               => abort(404, 'Asset type not found'),
        };
    }

    public function getAssetLicenses(string $segment, int $assetId): Collection
    {
        $asset = $this->resolveAsset($segment, $assetId);
        return $asset->licenses()->with('license.vendor')->get();
    }

    public function assignLicense(string $segment, int $assetId, array $validated): AssetLicense
    {
        $licenseAsset = LicenseAsset::findOrFail($validated['license_asset_id']);

        if ($licenseAsset->available_seats <= 0) {
            throw ValidationException::withMessages([
                'license_asset_id' => 'No seats available for this license.'
            ]);
        }

        $asset = $this->resolveAsset($segment, $assetId);

        $exists = $asset->licenses()
            ->where('license_asset_id', $licenseAsset->id)
            ->where('status', 'Active')
            ->exists();

        if ($exists) {
            throw ValidationException::withMessages([
                'license_asset_id' => 'This license is already assigned to the asset.'
            ]);
        }

        $assetLicense = $asset->licenses()->create([
            'license_asset_id' => $licenseAsset->id,
            'assigned_date'    => Carbon::today(),
            'status'           => 'Active',
            'notes'            => $validated['notes'] ?? null,
        ]);

        return $assetLicense->load('license.vendor');
    }

    public function removeLicense(string $segment, int $assetId, int $licenseId): void
    {
        $asset = $this->resolveAsset($segment, $assetId);
        $assetLicense = $asset->licenses()->findOrFail($licenseId);
        $assetLicense->delete();
    }
}
