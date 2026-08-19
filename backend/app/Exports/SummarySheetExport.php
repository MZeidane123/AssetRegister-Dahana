<?php

namespace App\Exports;

use App\Models\PhysicalAsset;
use App\Models\LicenseAsset;
use App\Models\NotebookAsset;
use App\Models\SoftwareAppAsset;
use App\Models\VirtualMachine;
use Maatwebsite\Excel\Concerns\FromArray;
use Maatwebsite\Excel\Concerns\WithTitle;
use Maatwebsite\Excel\Concerns\WithStyles;
use Maatwebsite\Excel\Concerns\ShouldAutoSize;
use Maatwebsite\Excel\Concerns\WithEvents;
use Maatwebsite\Excel\Events\AfterSheet;
use PhpOffice\PhpSpreadsheet\Worksheet\Worksheet;
use PhpOffice\PhpSpreadsheet\Style\Alignment;
use PhpOffice\PhpSpreadsheet\Style\Border;
use PhpOffice\PhpSpreadsheet\Style\Fill;

class SummarySheetExport implements FromArray, WithTitle, WithStyles, ShouldAutoSize, WithEvents
{
    public function title(): string
    {
        return 'Ringkasan Eksekutif';
    }

    public function array(): array
    {
        $totalPhysical = PhysicalAsset::count();
        $totalLicense = LicenseAsset::count();
        $totalNotebook = NotebookAsset::count();
        $totalSoftware = SoftwareAppAsset::count();
        $totalVM = VirtualMachine::count();
        $totalServer = PhysicalAsset::whereHas('subClassification', function($q) {
            $q->where('name', 'ilike', '%server%');
        })->count();
        $grandTotal = $totalPhysical + $totalLicense + $totalNotebook + $totalSoftware;

        // Notebook statuses
        $nbActive = NotebookAsset::where('status', 'Active')->count();
        $nbInStock = NotebookAsset::where('status', 'In Stock')->count();
        $nbInactive = NotebookAsset::where('status', 'Inactive')->count();

        // Physical statuses
        $physActive = PhysicalAsset::whereIn('status', ['Active', 'In Use'])->count();
        $physInStock = PhysicalAsset::where('status', 'In Stock')->count();
        $physMaintenance = PhysicalAsset::where('status', 'Maintenance')->count();
        $physDisposed = PhysicalAsset::whereIn('status', ['Disposed', 'Decommissioned'])->count();

        // Software statuses
        $softActive = SoftwareAppAsset::whereIn('asset_status', ['Active', 'Aktif', 'Medium', 'Low', 'High'])->count();
        $softInactive = SoftwareAppAsset::whereIn('asset_status', ['Inactive', 'Nonaktif'])->count();

        // License statuses
        $licActive = LicenseAsset::whereIn('status', ['Active', 'Aktif'])->count();
        $licExpired = LicenseAsset::whereIn('status', ['Expired', 'Kedaluwarsa'])->count();

        return [
            // Row 1 - 3: Header Banner
            ['PT DAHANA — SISTEM MANAJEMEN ASET TEKNOLOGI INFORMASI'],
            ['LAPORAN REKAPITULASI MASTER INVENTARIS ASET IT PERUSAHAAN'],
            ['Tanggal Cetak: ' . date('d F Y H:i:s') . ' WIB  |  Status Sistem: Online & Terverifikasi'],
            [''],

            // Row 5: Section 1
            ['1. REKAPITULASI TOTAL UNIT ASET IT'],
            ['No', 'Kategori Aset', 'Jumlah Unit / Data', 'Status & Keterangan Inventaris'],
            ['1', 'Aset Notebook / Laptop', $totalNotebook, 'Seluruh unit notebook operasional pengguna & inventaris gudang'],
            ['2', 'Aset Fisik & Hardware', $totalPhysical, 'Server, Network Switch, AP, Komputer PC, Peripherals, CCTV'],
            ['3', 'Aset Software & Aplikasi', $totalSoftware, 'Aplikasi enterprise, web internal, database, dan sistem informasi'],
            ['4', 'Aset Lisensi Perangkat Lunak', $totalLicense, 'Lisensi sistem operasi, productivity tools, dan software CAD'],
            ['5', 'Server Fisik', $totalServer, 'Sub-klasifikasi Server Host & Rackmount terdaftar'],
            ['6', 'Virtual Machine (VM)', $totalVM, 'Mesin virtual aktif dalam infrastruktur data center'],
            ['', 'TOTAL KESELURUHAN ASET IT', $grandTotal, 'Akumulasi seluruh inventaris aset teknologi informasi perusahaan'],
            [''],

            // Row 15: Section 2
            ['2. DISTRIBUSI STATUS OPERASIONAL PER KATEGORI'],
            ['No', 'Kategori Aset', 'Aktif / In Use', 'In Stock / Standby', 'Inactive / Pemeliharaan', 'Total Unit'],
            ['1', 'Notebook / Laptop', $nbActive, $nbInStock, $nbInactive, $totalNotebook],
            ['2', 'Fisik & Hardware', $physActive, $physInStock, ($physMaintenance + $physDisposed), $totalPhysical],
            ['3', 'Software & Aplikasi', $softActive, 0, $softInactive, $totalSoftware],
            ['4', 'Lisensi Perangkat Lunak', $licActive, 0, $licExpired, $totalLicense],
            [''],

            // Row 23: Section 3
            ['3. INDEKS LEMBAR KERJA DETAIL (WORKBOOK DIRECTORY)'],
            ['No', 'Lembar Kerja (Sheet Name)', 'Cakupan Informasi & Data yang Dimuat'],
            ['1', 'Sheet 2: Aset Notebook', 'Detail unit laptop, serial number, spesifikasi hardware, pengguna, tanggal kontrak'],
            ['2', 'Sheet 3: Aset Fisik & Hardware', 'Data perangkat hardware, merek, model, lokasi, sub-klasifikasi, nilai aset'],
            ['3', 'Sheet 4: Aset Software & Aplikasi', 'Daftar aplikasi bisnis, BPO (Business Process Owner), tech stack, parameter CIA'],
            ['4', 'Sheet 5: Aset Lisensi', 'Rincian lisensi software, nomor lisensi, kapasitas kuota seat, masa berlaku'],
            ['5', 'Sheet 6: Aset Server & Jaringan', 'Data server host, IP address management, konfigurasi port, dan virtual machine'],
        ];
    }

    public function styles(Worksheet $sheet)
    {
        return [];
    }

    public function registerEvents(): array
    {
        return [
            AfterSheet::class => function(AfterSheet $event) {
                $sheet = $event->sheet->getDelegate();
                $sheet->setShowGridLines(true);

                // Set standard font
                $sheet->getParent()->getDefaultStyle()->getFont()->setName('Segoe UI');

                // ── HEADER BANNER (Rows 1-3) ──
                $sheet->mergeCells('A1:D1');
                $sheet->mergeCells('A2:D2');
                $sheet->mergeCells('A3:D3');

                $sheet->getStyle('A1')->applyFromArray([
                    'font' => ['bold' => true, 'size' => 14, 'color' => ['rgb' => 'FFFFFF']],
                    'fill' => ['fillType' => Fill::FILL_SOLID, 'startColor' => ['rgb' => ExcelStyleHelper::COLOR_PRIMARY_NAVY]],
                    'alignment' => ['vertical' => Alignment::VERTICAL_CENTER, 'indent' => 1],
                ]);
                $sheet->getRowDimension(1)->setRowHeight(32);

                $sheet->getStyle('A2')->applyFromArray([
                    'font' => ['bold' => true, 'size' => 11, 'color' => ['rgb' => ExcelStyleHelper::COLOR_HEADER_BLUE]],
                    'fill' => ['fillType' => Fill::FILL_SOLID, 'startColor' => ['rgb' => 'EFF6FF']],
                    'alignment' => ['vertical' => Alignment::VERTICAL_CENTER, 'indent' => 1],
                ]);
                $sheet->getRowDimension(2)->setRowHeight(22);

                $sheet->getStyle('A3')->applyFromArray([
                    'font' => ['italic' => true, 'size' => 9, 'color' => ['rgb' => ExcelStyleHelper::COLOR_TEXT_MUTED]],
                    'fill' => ['fillType' => Fill::FILL_SOLID, 'startColor' => ['rgb' => 'F8FAFC']],
                    'alignment' => ['vertical' => Alignment::VERTICAL_CENTER, 'indent' => 1],
                ]);
                $sheet->getRowDimension(3)->setRowHeight(18);
                $sheet->getRowDimension(4)->setRowHeight(10);

                // ── SECTION 1: REKAPITULASI TOTAL UNIT ASET IT ──
                $sheet->mergeCells('A5:D5');
                $sheet->getStyle('A5')->applyFromArray([
                    'font' => ['bold' => true, 'size' => 11, 'color' => ['rgb' => ExcelStyleHelper::COLOR_TEXT_DARK]],
                    'fill' => ['fillType' => Fill::FILL_SOLID, 'startColor' => ['rgb' => ExcelStyleHelper::COLOR_SECTION_BG]],
                    'alignment' => ['vertical' => Alignment::VERTICAL_CENTER, 'indent' => 1],
                ]);
                $sheet->getRowDimension(5)->setRowHeight(24);

                // Section 1 Table Header (Row 6)
                $sheet->getStyle('A6:D6')->applyFromArray([
                    'font' => ['bold' => true, 'size' => 10, 'color' => ['rgb' => 'FFFFFF']],
                    'fill' => ['fillType' => Fill::FILL_SOLID, 'startColor' => ['rgb' => ExcelStyleHelper::COLOR_HEADER_BLUE]],
                    'alignment' => ['horizontal' => Alignment::HORIZONTAL_CENTER, 'vertical' => Alignment::VERTICAL_CENTER],
                    'borders' => ['allBorders' => ['borderStyle' => Border::BORDER_THIN, 'color' => ['rgb' => ExcelStyleHelper::COLOR_PRIMARY_NAVY]]],
                ]);
                $sheet->getRowDimension(6)->setRowHeight(26);

                // Section 1 Data Rows (Rows 7-12)
                for ($r = 7; $r <= 12; $r++) {
                    $sheet->getRowDimension($r)->setRowHeight(20);
                    $bg = ($r % 2 === 0) ? ExcelStyleHelper::COLOR_ZEBRA_EVEN : ExcelStyleHelper::COLOR_ZEBRA_ODD;
                    $sheet->getStyle("A{$r}:D{$r}")->applyFromArray([
                        'font' => ['size' => 9.5],
                        'fill' => ['fillType' => Fill::FILL_SOLID, 'startColor' => ['rgb' => $bg]],
                        'alignment' => ['vertical' => Alignment::VERTICAL_CENTER],
                        'borders' => ['allBorders' => ['borderStyle' => Border::BORDER_THIN, 'color' => ['rgb' => ExcelStyleHelper::COLOR_BORDER]]],
                    ]);
                }
                $sheet->getStyle('A7:A12')->getAlignment()->setHorizontal(Alignment::HORIZONTAL_CENTER);
                $sheet->getStyle('C7:C12')->getAlignment()->setHorizontal(Alignment::HORIZONTAL_RIGHT);
                $sheet->getStyle('C7:C12')->getNumberFormat()->setFormatCode('#,##0 "unit"');

                // Section 1 Total Row (Row 13)
                $sheet->mergeCells('A13:B13');
                $sheet->getStyle('A13:D13')->applyFromArray([
                    'font' => ['bold' => true, 'size' => 10.5, 'color' => ['rgb' => ExcelStyleHelper::COLOR_PRIMARY_NAVY]],
                    'fill' => ['fillType' => Fill::FILL_SOLID, 'startColor' => ['rgb' => ExcelStyleHelper::COLOR_TOTAL_BG]],
                    'alignment' => ['vertical' => Alignment::VERTICAL_CENTER],
                    'borders' => [
                        'top' => ['borderStyle' => Border::BORDER_THIN, 'color' => ['rgb' => ExcelStyleHelper::COLOR_BORDER_DARK]],
                        'bottom' => ['borderStyle' => Border::BORDER_DOUBLE, 'color' => ['rgb' => ExcelStyleHelper::COLOR_PRIMARY_NAVY]],
                        'left' => ['borderStyle' => Border::BORDER_THIN, 'color' => ['rgb' => ExcelStyleHelper::COLOR_BORDER]],
                        'right' => ['borderStyle' => Border::BORDER_THIN, 'color' => ['rgb' => ExcelStyleHelper::COLOR_BORDER]],
                    ],
                ]);
                $sheet->getStyle('A13')->getAlignment()->setHorizontal(Alignment::HORIZONTAL_RIGHT)->setIndent(1);
                $sheet->getStyle('C13')->getAlignment()->setHorizontal(Alignment::HORIZONTAL_RIGHT);
                $sheet->getStyle('C13')->getNumberFormat()->setFormatCode('#,##0 "unit"');
                $sheet->getRowDimension(13)->setRowHeight(24);
                $sheet->getRowDimension(14)->setRowHeight(10);

                // ── SECTION 2: DISTRIBUSI STATUS OPERASIONAL ──
                $sheet->mergeCells('A15:F15');
                $sheet->getStyle('A15')->applyFromArray([
                    'font' => ['bold' => true, 'size' => 11, 'color' => ['rgb' => ExcelStyleHelper::COLOR_TEXT_DARK]],
                    'fill' => ['fillType' => Fill::FILL_SOLID, 'startColor' => ['rgb' => ExcelStyleHelper::COLOR_SECTION_BG]],
                    'alignment' => ['vertical' => Alignment::VERTICAL_CENTER, 'indent' => 1],
                ]);
                $sheet->getRowDimension(15)->setRowHeight(24);

                // Section 2 Table Header (Row 16)
                $sheet->getStyle('A16:F16')->applyFromArray([
                    'font' => ['bold' => true, 'size' => 10, 'color' => ['rgb' => 'FFFFFF']],
                    'fill' => ['fillType' => Fill::FILL_SOLID, 'startColor' => ['rgb' => ExcelStyleHelper::COLOR_HEADER_BLUE]],
                    'alignment' => ['horizontal' => Alignment::HORIZONTAL_CENTER, 'vertical' => Alignment::VERTICAL_CENTER],
                    'borders' => ['allBorders' => ['borderStyle' => Border::BORDER_THIN, 'color' => ['rgb' => ExcelStyleHelper::COLOR_PRIMARY_NAVY]]],
                ]);
                $sheet->getRowDimension(16)->setRowHeight(26);

                // Section 2 Data Rows (Rows 17-20)
                for ($r = 17; $r <= 20; $r++) {
                    $sheet->getRowDimension($r)->setRowHeight(20);
                    $bg = ($r % 2 === 0) ? ExcelStyleHelper::COLOR_ZEBRA_EVEN : ExcelStyleHelper::COLOR_ZEBRA_ODD;
                    $sheet->getStyle("A{$r}:F{$r}")->applyFromArray([
                        'font' => ['size' => 9.5],
                        'fill' => ['fillType' => Fill::FILL_SOLID, 'startColor' => ['rgb' => $bg]],
                        'alignment' => ['vertical' => Alignment::VERTICAL_CENTER],
                        'borders' => ['allBorders' => ['borderStyle' => Border::BORDER_THIN, 'color' => ['rgb' => ExcelStyleHelper::COLOR_BORDER]]],
                    ]);
                }
                $sheet->getStyle('A17:A20')->getAlignment()->setHorizontal(Alignment::HORIZONTAL_CENTER);
                $sheet->getStyle('C17:F20')->getAlignment()->setHorizontal(Alignment::HORIZONTAL_CENTER);
                $sheet->getStyle('F17:F20')->getFont()->setBold(true);
                $sheet->getRowDimension(21)->setRowHeight(10);

                // ── SECTION 3: INDEKS LEMBAR KERJA (SHEET DETAILS) ──
                $sheet->mergeCells('A22:C22');
                $sheet->getStyle('A22')->applyFromArray([
                    'font' => ['bold' => true, 'size' => 11, 'color' => ['rgb' => ExcelStyleHelper::COLOR_TEXT_DARK]],
                    'fill' => ['fillType' => Fill::FILL_SOLID, 'startColor' => ['rgb' => ExcelStyleHelper::COLOR_SECTION_BG]],
                    'alignment' => ['vertical' => Alignment::VERTICAL_CENTER, 'indent' => 1],
                ]);
                $sheet->getRowDimension(22)->setRowHeight(24);

                // Section 3 Table Header (Row 23)
                $sheet->getStyle('A23:C23')->applyFromArray([
                    'font' => ['bold' => true, 'size' => 10, 'color' => ['rgb' => 'FFFFFF']],
                    'fill' => ['fillType' => Fill::FILL_SOLID, 'startColor' => ['rgb' => ExcelStyleHelper::COLOR_HEADER_BLUE]],
                    'alignment' => ['horizontal' => Alignment::HORIZONTAL_CENTER, 'vertical' => Alignment::VERTICAL_CENTER],
                    'borders' => ['allBorders' => ['borderStyle' => Border::BORDER_THIN, 'color' => ['rgb' => ExcelStyleHelper::COLOR_PRIMARY_NAVY]]],
                ]);
                $sheet->getRowDimension(23)->setRowHeight(26);

                // Section 3 Data Rows (Rows 24-28)
                for ($r = 24; $r <= 28; $r++) {
                    $sheet->getRowDimension($r)->setRowHeight(20);
                    $bg = ($r % 2 === 0) ? ExcelStyleHelper::COLOR_ZEBRA_EVEN : ExcelStyleHelper::COLOR_ZEBRA_ODD;
                    $sheet->getStyle("A{$r}:C{$r}")->applyFromArray([
                        'font' => ['size' => 9.5],
                        'fill' => ['fillType' => Fill::FILL_SOLID, 'startColor' => ['rgb' => $bg]],
                        'alignment' => ['vertical' => Alignment::VERTICAL_CENTER],
                        'borders' => ['allBorders' => ['borderStyle' => Border::BORDER_THIN, 'color' => ['rgb' => ExcelStyleHelper::COLOR_BORDER]]],
                    ]);
                }
                $sheet->getStyle('A24:A28')->getAlignment()->setHorizontal(Alignment::HORIZONTAL_CENTER);
                $sheet->getStyle('B24:B28')->getFont()->setBold(true);

                // Explicit column widths for perfect reading
                $sheet->getColumnDimension('A')->setWidth(6);
                $sheet->getColumnDimension('B')->setWidth(34);
                $sheet->getColumnDimension('C')->setWidth(24);
                $sheet->getColumnDimension('D')->setWidth(40);
                $sheet->getColumnDimension('E')->setWidth(26);
                $sheet->getColumnDimension('F')->setWidth(16);
            },
        ];
    }
}
