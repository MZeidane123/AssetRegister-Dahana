<?php

namespace App\Services;

use App\Exports\LicenseAssetExport;
use App\Jobs\CheckLicenseExpiryJob;
use App\Models\LicenseAsset;
use App\Models\NotebookAsset;
use App\Models\PhysicalAsset;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Builder;
use Maatwebsite\Excel\Facades\Excel;
use Symfony\Component\HttpFoundation\BinaryFileResponse;

class LicenseAssetService
{
    public function buildQuery(array $filters = []): Builder
    {
        $query = LicenseAsset::with(['vendor']);

        if (!empty($filters['search'])) {
            $search = $filters['search'];
            $query->where(function ($q) use ($search) {
                $q->where('software_name', 'like', "%{$search}%")
                  ->orWhere('license_number', 'like', "%{$search}%");
            });
        }

        if (!empty($filters['status'])) {
            $query->where('status', $filters['status']);
        }

        if (!empty($filters['vendor_id'])) {
            $query->where('vendor_id', $filters['vendor_id']);
        }

        return $query;
    }

    public function getLicenses(array $filters = [], int $perPage = 15): LengthAwarePaginator
    {
        return $this->buildQuery($filters)->orderBy('id', 'desc')->paginate($perPage);
    }

    public function export(array $filters = []): BinaryFileResponse
    {
        $query = $this->buildQuery($filters)->orderBy('id', 'desc');
        return Excel::download(new LicenseAssetExport($query), 'Laporan_Aset_Lisensi_' . now()->format('Ymd_His') . '.xlsx');
    }

    public function getLicenseDetail(int $id): LicenseAsset
    {
        return LicenseAsset::with(['vendor'])->findOrFail($id);
    }

    public function createLicense(array $validated): LicenseAsset
    {
        $asset = LicenseAsset::create($validated);

        CheckLicenseExpiryJob::dispatch();

        return $asset->load('vendor');
    }

    public function updateLicense(LicenseAsset $asset, array $validated): LicenseAsset
    {
        $asset->fill($validated);
        $dateChanged = $asset->isDirty('end_date') || $asset->isDirty('start_date');
        $asset->save();

        if ($dateChanged) {
            CheckLicenseExpiryJob::dispatch();
        }

        return $asset->load('vendor');
    }

    public function deleteLicense(int $id): void
    {
        LicenseAsset::findOrFail($id)->delete();
    }

    public function getSeatUsage(int $id): array
    {
        $asset = LicenseAsset::with(['assetLicenses.asset'])->findOrFail($id);

        $allocations = $asset->assetLicenses->map(function ($allocation) {
            $targetAsset = $allocation->asset;
            $asset_name = '-';
            $user_name = '-';

            if ($targetAsset instanceof NotebookAsset) {
                $asset_name = $targetAsset->asset_no ?? $targetAsset->device_type ?? '-';
                $user_name = $targetAsset->user_name ?? '-';
            } elseif ($targetAsset instanceof PhysicalAsset) {
                $asset_name = $targetAsset->hostname ?? $targetAsset->asset_name ?? '-';
                $user_name = $targetAsset->owner ?? '-';
            }

            return [
                'id'            => $allocation->id,
                'assigned_date' => $allocation->assigned_date,
                'status'        => $allocation->status,
                'notes'         => $allocation->notes,
                'asset_type'    => class_basename($targetAsset),
                'asset_id'      => $targetAsset->id ?? null,
                'asset_name'    => $asset_name,
                'asset_tag'     => $targetAsset->asset_tag ?? $targetAsset->asset_no ?? '-',
                'user_name'     => $user_name,
            ];
        });

        return [
            'total'       => $asset->seat_count,
            'location'    => $asset->location,
            'status'      => $asset->status,
            'allocations' => $allocations,
        ];
    }
}
