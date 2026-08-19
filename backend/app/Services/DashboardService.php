<?php

namespace App\Services;

use App\Exports\AllAssetsExport;
use App\Models\LicenseAsset;
use App\Models\NotebookAsset;
use App\Models\PhysicalAsset;
use App\Models\SoftwareAppAsset;
use App\Models\VirtualMachine;
use Carbon\Carbon;
use Illuminate\Support\Facades\Cache;
use Maatwebsite\Excel\Facades\Excel;
use Symfony\Component\HttpFoundation\BinaryFileResponse;

class DashboardService
{
    public function getStats(): array
    {
        return Cache::remember('dashboard_stats_data', 60, function () {
            $totalPhysical = PhysicalAsset::count();
            $totalLicense = LicenseAsset::count();
            $totalNotebook = NotebookAsset::count();
            $totalSoftware = SoftwareAppAsset::count();
            $grandTotal = $totalPhysical + $totalLicense + $totalNotebook + $totalSoftware;

            $physicalStatus = PhysicalAsset::selectRaw("status, count(*) as count")
                ->groupBy('status')->pluck('count', 'status');
            $licenseStatus = LicenseAsset::selectRaw("status, count(*) as count")
                ->groupBy('status')->pluck('count', 'status');
            $notebookStatus = NotebookAsset::selectRaw("status, count(*) as count")
                ->groupBy('status')->pluck('count', 'status');
            $softwareStatus = SoftwareAppAsset::selectRaw("asset_status, count(*) as count")
                ->groupBy('asset_status')->pluck('count', 'asset_status');

            $recentPhysical = PhysicalAsset::with(['subClassification', 'brand'])
                ->latest()->take(5)->get();
            $recentNotebook = NotebookAsset::with(['vendor'])
                ->latest()->take(5)->get();
            $recentLicense = LicenseAsset::with(['vendor'])
                ->latest()->take(5)->get();
            $recentSoftware = SoftwareAppAsset::with(['subClassification'])
                ->latest()->take(5)->get();

            $physicalRisk = PhysicalAsset::selectRaw("risk_level, count(*) as count")
                ->groupBy('risk_level')->pluck('count', 'risk_level');
            $softwareRisk = SoftwareAppAsset::selectRaw("asset_status, count(*) as count")
                ->groupBy('asset_status')->pluck('count', 'asset_status');

            $physicalSubClass = PhysicalAsset::join('sub_classifications', 'physical_assets.sub_classification_id', '=', 'sub_classifications.id')
                ->selectRaw('sub_classifications.name, count(physical_assets.id) as count')
                ->groupBy('sub_classifications.name')
                ->orderBy('count', 'desc')
                ->pluck('count', 'sub_classifications.name');

            $notebookTypes = NotebookAsset::selectRaw('device_type, count(*) as count')
                ->groupBy('device_type')
                ->pluck('count', 'device_type');

            $licenseTopSeats = LicenseAsset::orderBy('seat_count', 'desc')
                ->take(5)
                ->get(['software_name as name', 'seat_count as count']);

            $expiringLicenses = LicenseAsset::whereIn('status', ['Aktif', 'Active'])
                ->whereNotNull('end_date')
                ->where('end_date', '<=', Carbon::today()->addDays(90))
                ->count();

            $expiringNotebooks = NotebookAsset::whereIn('status', ['Allocated', 'Active'])
                ->whereNotNull('contract_end_date')
                ->where('contract_end_date', '<=', Carbon::today()->addDays(90))
                ->count();

            $softwareSubClass = SoftwareAppAsset::join('sub_classifications', 'software_app_assets.sub_classification_id', '=', 'sub_classifications.id')
                ->selectRaw('sub_classifications.name, count(software_app_assets.id) as count')
                ->groupBy('sub_classifications.name')
                ->pluck('count', 'sub_classifications.name');

            $softwareBpo = SoftwareAppAsset::selectRaw("COALESCE(NULLIF(TRIM(bpo), ''), 'Lainnya / Belum Ditentukan') as bpo_name, count(id) as count")
                ->groupBy('bpo_name')
                ->orderBy('count', 'desc')
                ->pluck('count', 'bpo_name');

            $physicalBrands = PhysicalAsset::join('brands', 'physical_assets.brand_id', '=', 'brands.id')
                ->selectRaw('brands.name, count(physical_assets.id) as count')
                ->groupBy('brands.name')
                ->pluck('count', 'brands.name');

            $notebookBrands = NotebookAsset::join('vendors', 'notebook_assets.vendor_id', '=', 'vendors.id')
                ->selectRaw('vendors.name, count(notebook_assets.id) as count')
                ->groupBy('vendors.name')
                ->pluck('count', 'vendors.name');

            $licenseVendors = LicenseAsset::join('vendors', 'license_assets.vendor_id', '=', 'vendors.id')
                ->selectRaw('vendors.name, count(license_assets.id) as count')
                ->groupBy('vendors.name')
                ->pluck('count', 'vendors.name');

            $serverTotal = PhysicalAsset::whereHas('subClassification', function ($q) {
                $q->where('name', 'ilike', '%server%');
            })->count();

            $serverVM = VirtualMachine::count();

            $serverOS = PhysicalAsset::whereHas('subClassification', function ($q) {
                $q->where('name', 'ilike', '%server%');
            })
            ->selectRaw("COALESCE(NULLIF(operating_system, ''), 'Unknown') as os, count(*) as count")
            ->groupBy('os')
            ->orderBy('count', 'desc')
            ->pluck('count', 'os');

            return [
                'totals' => [
                    'physical' => $totalPhysical,
                    'license' => $totalLicense,
                    'notebook' => $totalNotebook,
                    'software' => $totalSoftware,
                    'grand_total' => $grandTotal,
                ],
                'status_distribution' => [
                    'physical' => $physicalStatus,
                    'license' => $licenseStatus,
                    'notebook' => $notebookStatus,
                    'software' => $softwareStatus,
                ],
                'risk_distribution' => [
                    'physical' => $physicalRisk,
                    'software' => $softwareRisk,
                ],
                'category_distribution' => [
                    'physical' => $physicalSubClass,
                    'notebook' => $notebookTypes,
                    'license' => $licenseTopSeats,
                    'software' => $softwareSubClass,
                    'software_bpo' => $softwareBpo,
                ],
                'vendor_distribution' => [
                    'physical' => $physicalBrands,
                    'notebook' => $notebookBrands,
                    'license' => $licenseVendors,
                ],
                'server_insights' => [
                    'total_physical_servers' => $serverTotal,
                    'total_vms' => $serverVM,
                    'os_distribution' => $serverOS,
                ],
                'expiring' => [
                    'license' => $expiringLicenses,
                    'notebook' => $expiringNotebooks,
                ],
                'recent_assets' => [
                    'physical' => $recentPhysical,
                    'notebook' => $recentNotebook,
                    'license' => $recentLicense,
                    'software' => $recentSoftware,
                ],
            ];
        });
    }

    public function exportAll(): BinaryFileResponse
    {
        $filename = 'Laporan_Master_Aset_PT_DAHANA_' . now()->format('Ymd_His') . '.xlsx';
        return Excel::download(new AllAssetsExport(), $filename);
    }
}
