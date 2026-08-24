<?php

namespace App\Services;

use App\Exports\AssetImportTemplateExport;
use App\Imports\AssetsImport;
use Illuminate\Http\UploadedFile;
use Maatwebsite\Excel\Facades\Excel;
use Symfony\Component\HttpFoundation\BinaryFileResponse;

class AssetImportService
{
    public function importExcel(UploadedFile $file): void
    {
        Excel::import(new AssetsImport(), $file);
        \Illuminate\Support\Facades\Cache::forget('dashboard_stats_data');
    }

    public function downloadTemplate(): BinaryFileResponse
    {
        return Excel::download(new AssetImportTemplateExport(), 'Template_Import_Aset_Dahana.xlsx');
    }
}
