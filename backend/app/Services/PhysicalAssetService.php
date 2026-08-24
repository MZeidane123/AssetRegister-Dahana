<?php

namespace App\Services;

use App\Exports\PhysicalAssetExport;
use App\Models\DisposalChecklist;
use App\Models\MaintenanceLog;
use App\Models\MaintenanceSchedule;
use App\Models\PhysicalAsset;
use App\Models\PhysicalUserHistory;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Facades\Crypt;
use Maatwebsite\Excel\Facades\Excel;
use Symfony\Component\HttpFoundation\BinaryFileResponse;

class PhysicalAssetService
{
    public function buildQuery(array $filters = []): Builder
    {
        $query = PhysicalAsset::with(['subClassification', 'brand', 'location', 'userHistories', 'photos']);

        if (!empty($filters['search'])) {
            $search = $filters['search'];
            $query->where(function ($q) use ($search) {
                $q->where('asset_name', 'ilike', "%{$search}%")
                  ->orWhere('asset_no', 'ilike', "%{$search}%")
                  ->orWhere('serial_number', 'ilike', "%{$search}%")
                  ->orWhere('owner', 'ilike', "%{$search}%")
                  ->orWhere('management_ip', 'ilike', "%{$search}%");
            });
        }

        if (!empty($filters['sub_classification_id'])) {
            $query->where('sub_classification_id', $filters['sub_classification_id']);
        }

        if (!empty($filters['brand_id'])) {
            $query->where('brand_id', $filters['brand_id']);
        }

        if (!empty($filters['location_id'])) {
            $query->where('location_id', $filters['location_id']);
        }

        if (!empty($filters['risk_level'])) {
            $query->where('risk_level', $filters['risk_level']);
        }

        if (!empty($filters['status'])) {
            $query->where('status', $filters['status']);
        }

        return $query;
    }

    private function isUserAdmin($user): bool
    {
        if (!$user) {
            return false;
        }
        try {
            $existingRoles = \Spatie\Permission\Models\Role::pluck('name')->toArray();
            $adminRoles = array_intersect(['Admin IT', 'Admin', 'admin', 'Super Admin'], $existingRoles);
            return !empty($adminRoles) && $user->hasAnyRole($adminRoles);
        } catch (\Throwable $e) {
            return false;
        }
    }

    public function getPhysicalAssets(array $filters = [], int $perPage = 15, $user = null): LengthAwarePaginator
    {
        $assets = $this->buildQuery($filters)->orderBy('id', 'desc')->paginate($perPage);

        $isAdmin = $this->isUserAdmin($user);

        $assets->getCollection()->transform(function ($asset) use ($isAdmin) {
            if ($isAdmin) {
                if ($asset->admin_password) {
                    try {
                        $asset->admin_password = Crypt::decryptString($asset->admin_password);
                    } catch (\Exception $e) {
                        $asset->admin_password = null;
                    }
                }
            } else {
                $asset->makeHidden('admin_password');
            }
            return $asset;
        });

        return $assets;
    }

    public function export(array $filters = []): BinaryFileResponse
    {
        $query = $this->buildQuery($filters)->orderBy('id', 'desc');
        return Excel::download(new PhysicalAssetExport($query), 'Laporan_Aset_Physical_' . now()->format('Ymd_His') . '.xlsx');
    }

    public function getPhysicalDetail(int $id, $user = null): PhysicalAsset
    {
        $asset = PhysicalAsset::with([
            'subClassification',
            'brand',
            'location',
            'maintenanceSchedules',
            'maintenanceLogs',
            'disposalChecklists',
            'userHistories',
        ])->findOrFail($id);

        $isAdmin = $this->isUserAdmin($user);
        if ($isAdmin) {
            if ($asset->admin_password) {
                try {
                    $asset->admin_password = Crypt::decryptString($asset->admin_password);
                } catch (\Exception $e) {
                    $asset->admin_password = null;
                }
            }
        } else {
            $asset->makeHidden('admin_password');
        }

        return $asset;
    }

    public function createPhysical(array $validated): PhysicalAsset
    {
        $validated['risk_level'] = RiskCalculationService::calculate(
            $validated['confidentiality'],
            $validated['integrity'],
            $validated['availability']
        )->value;

        if (empty($validated['asset_no'])) {
            $validated['asset_no'] = LabelGeneratorService::generateAssetNo('physical');
        }

        if (isset($validated['admin_password']) && $validated['admin_password']) {
            $validated['admin_password'] = Crypt::encryptString($validated['admin_password']);
        }

        $asset = PhysicalAsset::create($validated);

        if (!empty($validated['owner'])) {
            PhysicalUserHistory::create([
                'physical_asset_id' => $asset->id,
                'from_owner'        => null,
                'to_owner'          => $validated['owner'],
                'transfer_date'     => now(),
                'remarks'           => 'Initial assignment',
            ]);
        }

        return $asset->load(['subClassification', 'brand', 'location']);
    }

    public function updatePhysical(PhysicalAsset $asset, array $validated): PhysicalAsset
    {
        if (isset($validated['confidentiality']) || isset($validated['integrity']) || isset($validated['availability'])) {
            $c = $validated['confidentiality'] ?? $asset->confidentiality;
            $i = $validated['integrity'] ?? $asset->integrity;
            $a = $validated['availability'] ?? $asset->availability;
            $validated['risk_level'] = RiskCalculationService::calculate($c, $i, $a)->value;
        }

        if (array_key_exists('admin_password', $validated)) {
            if ($validated['admin_password']) {
                $validated['admin_password'] = Crypt::encryptString($validated['admin_password']);
            } else {
                $validated['admin_password'] = null;
            }
        }

        $asset->update($validated);

        return $asset->load(['subClassification', 'brand', 'location']);
    }

    public function transferPhysical(PhysicalAsset $asset, array $validated): PhysicalAsset
    {
        PhysicalUserHistory::create([
            'physical_asset_id' => $asset->id,
            'from_owner'        => $asset->owner,
            'to_owner'          => $validated['to_owner'],
            'transfer_date'     => $validated['transfer_date'],
            'remarks'           => $validated['remarks'] ?? null,
        ]);

        $asset->update(['owner' => $validated['to_owner']]);

        return $asset->load(['subClassification', 'brand', 'location', 'userHistories']);
    }

    public function recordDisposal(PhysicalAsset $asset, array $validated): array
    {
        $validated['asset_type'] = 'PhysicalAsset';
        $validated['asset_id'] = $asset->id;

        $checklist = DisposalChecklist::create($validated);

        if ($validated['backup_completed'] && $validated['secure_wipe_completed'] && $validated['ga_handover_completed']) {
            $asset->update(['status' => 'Decommissioned']);
        }

        return [
            'checklist' => $checklist,
            'asset'     => $asset->fresh(),
        ];
    }

    public function checkUnique(string $field, string $value): bool
    {
        return !PhysicalAsset::where($field, $value)
            ->whereNull('deleted_at')
            ->exists();
    }

    public function getMaintenanceSchedules(int $assetId)
    {
        $asset = PhysicalAsset::findOrFail($assetId);
        return $asset->maintenanceSchedules()->orderBy('scheduled_date', 'desc')->get();
    }

    public function createMaintenanceSchedule(int $assetId, array $validated): MaintenanceSchedule
    {
        $validated['asset_type'] = 'PhysicalAsset';
        $validated['asset_id'] = $assetId;

        return MaintenanceSchedule::create($validated);
    }

    public function updateMaintenanceSchedule(int $assetId, int $scheduleId, array $validated): MaintenanceSchedule
    {
        $schedule = MaintenanceSchedule::where('asset_type', 'PhysicalAsset')
            ->where('asset_id', $assetId)
            ->findOrFail($scheduleId);

        $schedule->update($validated);

        return $schedule;
    }

    public function deleteMaintenanceSchedule(int $assetId, int $scheduleId): void
    {
        MaintenanceSchedule::where('asset_type', 'PhysicalAsset')
            ->where('asset_id', $assetId)
            ->findOrFail($scheduleId)
            ->delete();
    }

    public function getMaintenanceLogs(int $assetId)
    {
        $asset = PhysicalAsset::findOrFail($assetId);
        return $asset->maintenanceLogs()->orderBy('performed_date', 'desc')->get();
    }

    public function createMaintenanceLog(int $assetId, array $validated): MaintenanceLog
    {
        $validated['asset_type'] = 'PhysicalAsset';
        $validated['asset_id'] = $assetId;

        return MaintenanceLog::create($validated);
    }
}
