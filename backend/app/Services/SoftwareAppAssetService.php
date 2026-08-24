<?php

namespace App\Services;

use App\Exports\SoftwareAppAssetExport;
use App\Models\SoftwareAppAsset;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Builder;
use Maatwebsite\Excel\Facades\Excel;
use Symfony\Component\HttpFoundation\BinaryFileResponse;

class SoftwareAppAssetService
{
    public function buildQuery(array $filters = []): Builder
    {
        $query = SoftwareAppAsset::with(['subClassification', 'location']);

        if (!empty($filters['search'])) {
            $search = $filters['search'];
            $query->where(function ($q) use ($search) {
                $q->where('asset_name', 'ilike', "%{$search}%")
                  ->orWhere('asset_no', 'ilike', "%{$search}%")
                  ->orWhere('ip_address', 'ilike', "%{$search}%")
                  ->orWhere('bpo', 'ilike', "%{$search}%");
            });
        }

        if (!empty($filters['sub_classification_id'])) {
            $query->where('sub_classification_id', $filters['sub_classification_id']);
        }

        if (!empty($filters['location_id'])) {
            $query->where('location_id', $filters['location_id']);
        }

        if (!empty($filters['risk_level'])) {
            $query->where('risk_level', $filters['risk_level']);
        }

        if (!empty($filters['bpo'])) {
            $query->where('bpo', $filters['bpo']);
        }

        return $query;
    }

    public function getSoftwareApps(array $filters = [], int $perPage = 15): LengthAwarePaginator
    {
        return $this->buildQuery($filters)->orderBy('id', 'desc')->paginate($perPage);
    }

    public function export(array $filters = []): BinaryFileResponse
    {
        $query = $this->buildQuery($filters)->orderBy('id', 'desc');
        return Excel::download(new SoftwareAppAssetExport($query), 'Laporan_Aset_Software_' . now()->format('Ymd_His') . '.xlsx');
    }

    public function getSoftwareDetail(int $id): SoftwareAppAsset
    {
        return SoftwareAppAsset::with(['subClassification', 'location', 'maintenanceLogs', 'techStackLogs'])->findOrFail($id);
    }

    public function getTechStackLogs(int $softwareId)
    {
        $software = SoftwareAppAsset::findOrFail($softwareId);
        return $software->techStackLogs;
    }

    public function storeTechStackLog(int $softwareId, array $validated): \App\Models\TechStackLog
    {
        $software = SoftwareAppAsset::findOrFail($softwareId);
        $validated['software_app_asset_id'] = $software->id;
        if (empty($validated['change_date'])) {
            $validated['change_date'] = date('Y-m-d');
        }

        return \App\Models\TechStackLog::create($validated);
    }

    public function deleteTechStackLog(int $id): void
    {
        \App\Models\TechStackLog::findOrFail($id)->delete();
    }

    public function createSoftware(array $validated): SoftwareAppAsset
    {
        $validated['risk_level'] = RiskCalculationService::calculate(
            $validated['confidentiality'],
            $validated['integrity'],
            $validated['availability']
        )->value;
        $validated['asset_status'] = $validated['risk_level'];

        if (empty($validated['asset_no'])) {
            $validated['asset_no'] = LabelGeneratorService::generateAssetNo('software');
        }

        $asset = SoftwareAppAsset::create($validated);

        return $asset->load(['subClassification', 'location']);
    }

    public function updateSoftware(SoftwareAppAsset $asset, array $validated): SoftwareAppAsset
    {
        if (isset($validated['confidentiality']) || isset($validated['integrity']) || isset($validated['availability'])) {
            $c = $validated['confidentiality'] ?? $asset->confidentiality;
            $i = $validated['integrity'] ?? $asset->integrity;
            $a = $validated['availability'] ?? $asset->availability;
            $validated['asset_status'] = RiskCalculationService::calculate($c, $i, $a)->value;
            $validated['risk_level'] = $validated['asset_status'];
        }

        $asset->update($validated);

        return $asset->load(['subClassification', 'location']);
    }

    public function deleteSoftware(int $id): void
    {
        SoftwareAppAsset::findOrFail($id)->delete();
    }
}
