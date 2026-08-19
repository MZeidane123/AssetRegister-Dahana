<?php

namespace App\Imports;

use Maatwebsite\Excel\Concerns\WithMultipleSheets;

class AssetsImport implements WithMultipleSheets
{
    public function sheets(): array
    {
        return [
            'Physical' => new PhysicalAssetImport(),
            'Lisence ' => new LicenseAssetImport(),
            'Notebook' => new NotebookAssetImport(),
            'software-aplikasi' => new SoftwareAppAssetImport(),
        ];
    }
}
