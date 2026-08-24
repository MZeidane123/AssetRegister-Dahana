<?php

namespace App\Imports;

use Maatwebsite\Excel\Concerns\WithMultipleSheets;
use Maatwebsite\Excel\Concerns\SkipsUnknownSheets;

class AssetsImport implements WithMultipleSheets, SkipsUnknownSheets
{
    public function sheets(): array
    {
        return [
            // Notebook Sheets
            'Aset Notebook'           => new NotebookAssetImport(),
            'Notebook'                => new NotebookAssetImport(),
            'notebook'                => new NotebookAssetImport(),
            'Notebook Sewa Jamparing' => new NotebookAssetImport(),
            'Notebook Sewa'           => new NotebookAssetImport(),

            // Server & Physical Sheets
            'Aset Server & Jaringan'  => new PhysicalAssetImport(),
            'Server'                  => new PhysicalAssetImport(),
            'server'                  => new PhysicalAssetImport(),
            'Aset Physical Umum'      => new PhysicalAssetImport(),
            'Aset Physical'           => new PhysicalAssetImport(),
            'Aset Fisik'              => new PhysicalAssetImport(),
            'Physical'                => new PhysicalAssetImport(),
            'physical'                => new PhysicalAssetImport(),

            // Software Sheets
            'Aset Software & Aplikasi' => new SoftwareAppAssetImport(),
            'Aset Software'           => new SoftwareAppAssetImport(),
            'software-aplikasi'       => new SoftwareAppAssetImport(),
            'Software'                => new SoftwareAppAssetImport(),
            'software'                => new SoftwareAppAssetImport(),
            'Software Aplikasi'       => new SoftwareAppAssetImport(),

            // License Sheets
            'Aset Lisensi'            => new LicenseAssetImport(),
            'Lisensi'                 => new LicenseAssetImport(),
            'lisensi'                 => new LicenseAssetImport(),
            'Lisence '                => new LicenseAssetImport(),
            'Lisence'                 => new LicenseAssetImport(),
            'License'                 => new LicenseAssetImport(),
            'license'                 => new LicenseAssetImport(),
        ];
    }

    public function onUnknownSheet($sheetName)
    {
        // Gracefully ignore unknown sheets (like Panduan Pengisian) without failing the entire import
    }
}
