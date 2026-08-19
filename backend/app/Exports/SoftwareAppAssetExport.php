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

class SoftwareAppAssetExport implements FromQuery, WithHeadings, WithMapping, WithTitle, WithStyles, ShouldAutoSize, WithCustomStartCell, WithEvents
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
        return 'Aset Software & Aplikasi';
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
            'Nama Aplikasi / Sistem',
            'IP Address',
            'Sub Klasifikasi',
            'Status',
            'Pemilik (Owner)',
            'BPO (Business Process Owner)',
            'Tech Stack',
            'Lokasi Server',
            'Confidentiality',
            'Integrity',
            'Availability',
            'Nilai Capex (IDR)',
            'Update Terakhir',
            'Tanggal Registrasi'
        ];
    }

    public function map($asset): array
    {
        return [
            $asset->asset_no,
            $asset->asset_name,
            $asset->ip_address ?: '-',
            $asset->subClassification ? $asset->subClassification->name : '-',
            $asset->asset_status ?: 'Active',
            $asset->owner ?: '-',
            $asset->bpo ?: '-',
            $asset->tech_stack ?: '-',
            $asset->location ? $asset->location->name : '-',
            $asset->confidentiality ?? 1,
            $asset->integrity ?? 1,
            $asset->availability ?? 1,
            $asset->value ? (float)$asset->value : 0,
            $asset->last_update ? $asset->last_update->format('Y-m-d') : '-',
            $asset->created_at ? $asset->created_at->format('Y-m-d') : '-',
        ];
    }

    public function registerEvents(): array
    {
        return [
            AfterSheet::class => function(AfterSheet $event) {
                $sheet = $event->sheet->getDelegate();
                $totalRows = $this->query->count();
                $lastColumn = 'O';

                ExcelStyleHelper::applyHeaderBanner(
                    $sheet,
                    'LAPORAN DETAIL INVENTARIS SOFTWARE & APLIKASI',
                    'Data Sistem Informasi Enterprise, Aplikasi Web Internal, Database, dan Parameter Risiko CIA',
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
                        'E' => Alignment::HORIZONTAL_CENTER,
                        'J' => Alignment::HORIZONTAL_CENTER,
                        'K' => Alignment::HORIZONTAL_CENTER,
                        'L' => Alignment::HORIZONTAL_CENTER,
                        'M' => Alignment::HORIZONTAL_RIGHT,
                        'N' => Alignment::HORIZONTAL_CENTER,
                        'O' => Alignment::HORIZONTAL_CENTER,
                    ]
                );

                // Format Currency Column M
                $lastRow = 5 + max(1, $totalRows);
                $sheet->getStyle("M6:M{$lastRow}")->getNumberFormat()->setFormatCode('"Rp "#,##0');
            },
        ];
    }
}
