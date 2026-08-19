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

class ServerAssetExport implements FromQuery, WithHeadings, WithMapping, WithTitle, WithStyles, ShouldAutoSize, WithCustomStartCell, WithEvents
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
        return 'Aset Server & Jaringan';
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
            'Hostname / Nama Server',
            'IP Management',
            'IP Public',
            'Port Service',
            'IP Dist',
            'Checklist Hardening',
            'Virtual Server',
            'Serial Number',
            'Status Operasional',
            'Tingkat Risiko',
            'Lokasi Rak / Data Center',
            'Sub Klasifikasi',
            'Brand / Merk',
            'Model Server',
            'Status Backup Config',
            'Status Banner',
            'Status SSH / Telnet',
            'Tanggal Registrasi'
        ];
    }

    public function map($asset): array
    {
        return [
            $asset->asset_no,
            $asset->hostname ?: $asset->asset_name,
            $asset->management_ip ?: '-',
            $asset->ip_public ?: '-',
            $asset->port ?: '-',
            $asset->ip_dist ?: '-',
            $asset->is_checklist ? 'Ya' : 'Tidak',
            $asset->is_virtual ? 'Ya (VM)' : 'Fisik (Host)',
            $asset->serial_number ?: '-',
            $asset->status ?: 'Active',
            $asset->risk_level ?: '-',
            $asset->location ? $asset->location->name : '-',
            $asset->subClassification ? $asset->subClassification->name : '-',
            $asset->brand ? $asset->brand->name : '-',
            $asset->model ?: '-',
            $asset->status_backup_config ?: '-',
            $asset->status_banner ?: '-',
            $asset->status_ssh_telnet ?: '-',
            $asset->created_at ? $asset->created_at->format('Y-m-d') : '-',
        ];
    }

    public function registerEvents(): array
    {
        return [
            AfterSheet::class => function(AfterSheet $event) {
                $sheet = $event->sheet->getDelegate();
                $totalRows = $this->query->count();
                $lastColumn = 'S';

                ExcelStyleHelper::applyHeaderBanner(
                    $sheet,
                    'LAPORAN DETAIL INVENTARIS SERVER & INFRASTRUKTUR JARINGAN',
                    'Data Server Host Fisik, Virtual Machine, IP Addressing, Status Hardening Jaringan, dan Backup Konfigurasi',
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
                        'F' => Alignment::HORIZONTAL_CENTER,
                        'G' => Alignment::HORIZONTAL_CENTER,
                        'H' => Alignment::HORIZONTAL_CENTER,
                        'I' => Alignment::HORIZONTAL_CENTER,
                        'J' => Alignment::HORIZONTAL_CENTER,
                        'K' => Alignment::HORIZONTAL_CENTER,
                        'P' => Alignment::HORIZONTAL_CENTER,
                        'Q' => Alignment::HORIZONTAL_CENTER,
                        'R' => Alignment::HORIZONTAL_CENTER,
                        'S' => Alignment::HORIZONTAL_CENTER,
                    ]
                );
            },
        ];
    }
}
