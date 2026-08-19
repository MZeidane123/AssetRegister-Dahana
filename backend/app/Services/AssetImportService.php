<?php

namespace App\Services;

use App\Imports\AssetsImport;
use Illuminate\Http\UploadedFile;
use Maatwebsite\Excel\Facades\Excel;

class AssetImportService
{
    public function importExcel(UploadedFile $file): void
    {
        Excel::import(new AssetsImport(), $file);
    }
}
