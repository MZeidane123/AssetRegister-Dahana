<?php

namespace App\Exports;

use Maatwebsite\Excel\Concerns\FromQuery;
use Maatwebsite\Excel\Concerns\Exportable;
use Maatwebsite\Excel\Concerns\WithHeadings;
use Maatwebsite\Excel\Concerns\WithMapping;
use Maatwebsite\Excel\Concerns\WithTitle;
use Maatwebsite\Excel\Concerns\WithStyles;
use Maatwebsite\Excel\Concerns\ShouldAutoSize;
use Maatwebsite\Excel\Concerns\WithCustomStartCell;
use Maatwebsite\Excel\Concerns\WithEvents;
use Maatwebsite\Excel\Events\AfterSheet;
use PhpOffice\PhpSpreadsheet\Worksheet\Worksheet;
use PhpOffice\PhpSpreadsheet\Style\Alignment;

class NotebookAssetExport implements FromQuery, WithHeadings, WithMapping, WithTitle, WithStyles, ShouldAutoSize, WithCustomStartCell, WithEvents
{
    use Exportable;

    protected $query;

    public function __construct($query)
    {
        $this->query = $query;
    }

    public function query()
    {
        return $this->query;
    }

    public function title(): string
    {
        return 'Aset Notebook';
    }

    public function startCell(): string
    {
        return 'A5';
    }

    public function styles(Worksheet $sheet)
    {
        return [];
    }

    public function headings(): array
    {
        return [
            'No. Aset',
            'Serial Number',
            'Tipe Perangkat',
            'Brand',
            'Processor',
            'RAM',
            'Storage',
            'Status',
            'Pengguna (User Name)',
            'Vendor',
            'Email Lisensi',
            'Tipe MS Office',
            'Mac Address',
            'Nomor Box',
            'Tgl Aktivasi',
            'Tgl Akhir Kontrak',
            'Tgl Dibuat'
        ];
    }

    public function map($asset): array
    {
        return [
            $asset->asset_no,
            $asset->serial_number,
            $asset->device_type,
            $asset->brand ?? '-',
            $asset->processor ?? '-',
            $asset->ram ?? '-',
            $asset->storage ?? '-',
            $asset->status,
            $asset->user_name,
            $asset->vendor ? $asset->vendor->name : '-',
            $asset->license_email ?: '-',
            $asset->ms_office_type ?: '-',
            $asset->mac_address ?: '-',
            $asset->box_number ?: '-',
            $asset->activation_date ? $asset->activation_date->format('Y-m-d') : '-',
            $asset->contract_end_date ? $asset->contract_end_date->format('Y-m-d') : '-',
            $asset->created_at ? $asset->created_at->format('Y-m-d') : '-',
        ];
    }

    public function registerEvents(): array
    {
        return [
            AfterSheet::class => function(AfterSheet $event) {
                $sheet = $event->sheet->getDelegate();
                $totalRows = $this->query->count();
                $lastColumn = 'Q';

                ExcelStyleHelper::applyHeaderBanner(
                    $sheet,
                    'LAPORAN DETAIL INVENTARIS ASET NOTEBOOK & LAPTOP',
                    'Data Unit Komputer Jinjing, Spesifikasi Teknis, Pengguna, dan Status Masa Kontrak',
                    $lastColumn
                );

                ExcelStyleHelper::applyTableDataStyles(
                    $sheet,
                    5,
                    $totalRows,
                    $lastColumn,
                    [
                        'A' => Alignment::HORIZONTAL_CENTER,
                        'B' => Alignment::HORIZONTAL_CENTER,
                        'F' => Alignment::HORIZONTAL_CENTER,
                        'G' => Alignment::HORIZONTAL_CENTER,
                        'H' => Alignment::HORIZONTAL_CENTER,
                        'M' => Alignment::HORIZONTAL_CENTER,
                        'N' => Alignment::HORIZONTAL_CENTER,
                        'O' => Alignment::HORIZONTAL_CENTER,
                        'P' => Alignment::HORIZONTAL_CENTER,
                        'Q' => Alignment::HORIZONTAL_CENTER,
                    ]
                );
            },
        ];
    }
}
