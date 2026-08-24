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

class LicenseAssetExport implements FromQuery, WithHeadings, WithMapping, WithTitle, WithStyles, ShouldAutoSize, WithCustomStartCell, WithEvents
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
        return 'Aset Lisensi';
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
            'Nomor Aset',
            'Nama Software / Lisensi',
            'Tipe Lisensi',
            'Nomor Lisensi / Product Key',
            'Vendor / Provider',
            'Kapasitas (Seat Count)',
            'Status',
            'Lokasi / Unit Kerja',
            'Tanggal Mulai',
            'Tanggal Kedaluwarsa',
            'Tanggal Registrasi'
        ];
    }

    public function map($asset): array
    {
        return [
            $asset->asset_no ?: '-',
            $asset->software_name,
            $asset->license_type ?: '-',
            $asset->license_number ?: '-',
            $asset->vendor ? $asset->vendor->name : '-',
            $asset->seat_count ?? 0,
            $asset->status ?: 'Active',
            $asset->location ?: '-',
            $asset->start_date ? $asset->start_date->format('Y-m-d') : '-',
            $asset->end_date ? $asset->end_date->format('Y-m-d') : '-',
            $asset->created_at ? $asset->created_at->format('Y-m-d') : '-',
        ];
    }

    public function registerEvents(): array
    {
        return [
            AfterSheet::class => function(AfterSheet $event) {
                $sheet = $event->sheet->getDelegate();
                $totalRows = $this->query->count();
                $lastColumn = 'J';

                ExcelStyleHelper::applyHeaderBanner(
                    $sheet,
                    'LAPORAN DETAIL INVENTARIS LISENSI PERANGKAT LUNAK',
                    'Data Hak Cipta, Lisensi Berlangganan, Nomor Serial Produk, Kuota Kursi (Seats), dan Masa Berlaku',
                    $lastColumn
                );

                ExcelStyleHelper::applyTableDataStyles(
                    $sheet,
                    5,
                    $totalRows,
                    $lastColumn,
                    [
                        'C' => Alignment::HORIZONTAL_CENTER,
                        'E' => Alignment::HORIZONTAL_CENTER,
                        'F' => Alignment::HORIZONTAL_CENTER,
                        'H' => Alignment::HORIZONTAL_CENTER,
                        'I' => Alignment::HORIZONTAL_CENTER,
                        'J' => Alignment::HORIZONTAL_CENTER,
                    ]
                );

                // Format Seat Count Column E
                $lastRow = 5 + max(1, $totalRows);
                $sheet->getStyle("E6:E{$lastRow}")->getNumberFormat()->setFormatCode('#,##0 "seats"');
            },
        ];
    }
}
