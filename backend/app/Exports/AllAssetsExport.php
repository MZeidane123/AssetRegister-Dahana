<?php

namespace App\Exports;

use App\Models\PhysicalAsset;
use App\Models\LicenseAsset;
use App\Models\NotebookAsset;
use App\Models\SoftwareAppAsset;
use Maatwebsite\Excel\Concerns\Exportable;
use Maatwebsite\Excel\Concerns\WithMultipleSheets;

class AllAssetsExport implements WithMultipleSheets
{
    use Exportable;

    public function sheets(): array
    {
        $sheets = [];

        // Sheet 1: Executive Summary
        $sheets[] = new SummarySheetExport();

        // Sheet 2: Notebooks
        $notebookQuery = NotebookAsset::with(['vendor'])->orderBy('id', 'desc');
        $sheets[] = new NotebookAssetExport($notebookQuery);

        // Sheet 3: Physical Assets (excluding servers for distinction)
        $physicalQuery = PhysicalAsset::with(['location', 'subClassification', 'brand'])
            ->whereDoesntHave('subClassification', function ($q) {
                $q->where('name', 'ilike', '%server%');
            })
            ->orderBy('id', 'desc');
        $sheets[] = new PhysicalAssetExport($physicalQuery);

        // Sheet 4: Software & Application Assets
        $softwareQuery = SoftwareAppAsset::with(['subClassification', 'location'])
            ->orderBy('id', 'desc');
        $sheets[] = new SoftwareAppAssetExport($softwareQuery);

        // Sheet 5: Licenses
        $licenseQuery = LicenseAsset::with(['vendor'])->orderBy('id', 'desc');
        $sheets[] = new LicenseAssetExport($licenseQuery);

        // Sheet 6: Server & Network Assets
        $serverQuery = PhysicalAsset::with(['location', 'subClassification', 'brand'])
            ->whereHas('subClassification', function ($q) {
                $q->where('name', 'ilike', '%server%');
            })
            ->orderBy('id', 'desc');
        $sheets[] = new ServerAssetExport($serverQuery);

        return $sheets;
    }
}
