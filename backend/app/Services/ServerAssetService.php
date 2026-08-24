<?php

namespace App\Services;

use App\Exports\ServerAssetExport;
use App\Models\MaintenanceLog;
use App\Models\MaintenanceSchedule;
use App\Models\PhysicalAsset;
use App\Models\SubClassification;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Builder;
use Maatwebsite\Excel\Facades\Excel;
use Symfony\Component\HttpFoundation\BinaryFileResponse;

class ServerAssetService
{
    public function getServerSubClassificationIds(): array
    {
        return SubClassification::where('name', 'ilike', '%server%')->pluck('id')->toArray();
    }

    public function applyServerFilter(Builder $query): Builder
    {
        $serverIds = $this->getServerSubClassificationIds();
        return $query->whereIn('sub_classification_id', $serverIds);
    }

    public function buildQuery(array $filters = []): Builder
    {
        $query = PhysicalAsset::with(['subClassification', 'brand', 'location', 'parent']);
        $query = $this->applyServerFilter($query);

        if (!empty($filters['search'])) {
            $s = $filters['search'];
            $query->where(function ($q) use ($s) {
                $q->where('hostname', 'ilike', "%{$s}%")
                  ->orWhere('asset_name', 'ilike', "%{$s}%")
                  ->orWhere('management_ip', 'ilike', "%{$s}%")
                  ->orWhere('serial_number', 'ilike', "%{$s}%");
            });
        }

        if (!empty($filters['sub_classification_id'])) {
            $query->where('sub_classification_id', $filters['sub_classification_id']);
        }

        if (!empty($filters['brand_id'])) {
            $query->where('brand_id', $filters['brand_id']);
        }

        if (!empty($filters['status'])) {
            $query->where('status', $filters['status']);
        }

        if (isset($filters['is_virtual'])) {
            $query->where('is_virtual', filter_var($filters['is_virtual'], FILTER_VALIDATE_BOOLEAN));
        }

        if (!empty($filters['parent_id'])) {
            $query->where('parent_id', $filters['parent_id']);
        }

        return $query;
    }

    public function getServers(array $filters = [], int $perPage = 10): LengthAwarePaginator
    {
        return $this->buildQuery($filters)->latest()->paginate($perPage);
    }

    public function export(array $filters = []): BinaryFileResponse
    {
        $query = $this->buildQuery($filters);
        return Excel::download(new ServerAssetExport($query), 'Laporan_Aset_Server_Network_' . now()->format('Ymd_His') . '.xlsx');
    }

    public function createServer(array $validated): PhysicalAsset
    {
        if (empty($validated['asset_name'])) {
            $validated['asset_name'] = $validated['hostname'] ?? 'Server Asset';
        }

        if (empty($validated['asset_no'])) {
            $validated['asset_no'] = LabelGeneratorService::generateAssetNo('server');
        }

        $asset = PhysicalAsset::create($validated);

        return $asset->load(['subClassification', 'brand', 'location', 'parent']);
    }

    public function getServerDetail(int $id): PhysicalAsset
    {
        return PhysicalAsset::with([
            'subClassification',
            'brand',
            'location',
            'parent',
            'children.subClassification',
        ])->findOrFail($id);
    }

    public function updateServer(PhysicalAsset $asset, array $validated): PhysicalAsset
    {
        $asset->update($validated);
        return $asset->load(['subClassification', 'brand', 'location', 'parent']);
    }

    public function deleteServer(int $id): void
    {
        PhysicalAsset::findOrFail($id)->delete();
    }

    public function getMaintenanceSchedules(int $id)
    {
        $asset = PhysicalAsset::findOrFail($id);
        return $asset->maintenanceSchedules()->latest('scheduled_date')->get();
    }

    public function createMaintenanceSchedule(int $id, array $validated): MaintenanceSchedule
    {
        $asset = PhysicalAsset::findOrFail($id);

        return $asset->maintenanceSchedules()->create([
            'asset_type'       => 'PhysicalAsset',
            'maintenance_type' => $validated['maintenance_type'],
            'description'      => $validated['description'] ?? null,
            'scheduled_date'   => $validated['scheduled_date'],
            'status'           => 'Scheduled',
            'assigned_to'      => $validated['assigned_to'] ?? null,
        ]);
    }

    public function getMaintenanceLogs(int $id)
    {
        $asset = PhysicalAsset::findOrFail($id);
        return $asset->maintenanceLogs()->latest('performed_date')->get();
    }

    public function createMaintenanceLog(int $id, array $validated): MaintenanceLog
    {
        $asset = PhysicalAsset::findOrFail($id);

        return $asset->maintenanceLogs()->create([
            'asset_type'      => 'PhysicalAsset',
            'action'          => $validated['action'],
            'notes'           => $validated['notes'] ?? null,
            'cpu_usage'       => $validated['cpu_usage'] ?? null,
            'ram_usage'       => $validated['ram_usage'] ?? null,
            'storage_usage'   => $validated['storage_usage'] ?? null,
            'patching_status' => $validated['patching_status'] ?? null,
            'performed_date'  => $validated['performed_date'],
            'performed_by'    => $validated['performed_by'] ?? null,
        ]);
    }
}
