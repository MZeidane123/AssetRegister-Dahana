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

class PhysicalAssetExport implements FromQuery, WithHeadings, WithMapping, WithTitle, WithStyles, ShouldAutoSize, WithCustomStartCell, WithEvents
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
        return 'Aset Fisik & Hardware';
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
            'Nama Perangkat / Aset',
            'Serial Number',
            'Status',
            'Tingkat Risiko',
            'Lokasi Penempatan',
            'Sub Klasifikasi',
            'Brand / Merk',
            'Model',
            'Sistem Operasi',
            'Penanggung Jawab (Owner)',
            'Nilai Aset (IDR)',
            'Tanggal Registrasi'
        ];
    }

    public function map($asset): array
    {
        return [
            $asset->asset_no,
            $asset->asset_name,
            $asset->serial_number,
            $asset->status,
            $asset->risk_level ?: '-',
            $asset->location ? $asset->location->name : '-',
            $asset->subClassification ? $asset->subClassification->name : '-',
            $asset->brand ? $asset->brand->name : '-',
            $asset->model ?: '-',
            $asset->operating_system ?: '-',
            $asset->owner ?: '-',
            $asset->value ? (float)$asset->value : 0,
            $asset->created_at ? $asset->created_at->format('Y-m-d') : '-',
        ];
    }

    public function registerEvents(): array
    {
        return [
            AfterSheet::class => function(AfterSheet $event) {
                $sheet = $event->sheet->getDelegate();
                $totalRows = $this->query->count();
                $lastColumn = 'M';

                ExcelStyleHelper::applyHeaderBanner(
                    $sheet,
                    'LAPORAN DETAIL INVENTARIS ASET FISIK & HARDWARE',
                    'Data Perangkat Keras Jaringan, Switch, Access Point, Komputer Kerja, Peripherals, dan CCTV',
                    $lastColumn
                );

                ExcelStyleHelper::applyTableDataStyles(
                    $sheet,
                    5,
                    $totalRows,
                    $lastColumn,
                    [
                        'A' => Alignment::HORIZONTAL_CENTER,
                        'C' => Alignment::HORIZONTAL_CENTER,
                        'D' => Alignment::HORIZONTAL_CENTER,
                        'E' => Alignment::HORIZONTAL_CENTER,
                        'L' => Alignment::HORIZONTAL_RIGHT,
                        'M' => Alignment::HORIZONTAL_CENTER,
                    ]
                );

                // Format Currency Column L
                $lastRow = 5 + max(1, $totalRows);
                $sheet->getStyle("L6:L{$lastRow}")->getNumberFormat()->setFormatCode('"Rp "#,##0');
            },
        ];
    }
}
