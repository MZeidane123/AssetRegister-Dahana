<?php

namespace App\Exports;

use PhpOffice\PhpSpreadsheet\Worksheet\Worksheet;
use PhpOffice\PhpSpreadsheet\Style\Border;
use PhpOffice\PhpSpreadsheet\Style\Fill;
use PhpOffice\PhpSpreadsheet\Style\Alignment;

class ExcelStyleHelper
{
    // Color Palette
    public const COLOR_PRIMARY_NAVY = '0F2942'; // Dark Executive Navy
    public const COLOR_HEADER_BLUE   = '1E3A8A'; // Deep Corporate Blue
    public const COLOR_SECTION_BG   = 'E2E8F0'; // Soft Slate Gray Section Header
    public const COLOR_TEXT_DARK    = '0F172A'; // Slate Dark Text
    public const COLOR_TEXT_MUTED   = '64748B'; // Muted Gray Text
    public const COLOR_ZEBRA_ODD    = 'F8FAFC'; // Soft Slate Tint
    public const COLOR_ZEBRA_EVEN   = 'FFFFFF'; // Pure White
    public const COLOR_TOTAL_BG     = 'DBEAFE'; // Light Blue Highlight for Totals
    public const COLOR_BORDER       = 'CBD5E1'; // Clean Table Border
    public const COLOR_BORDER_DARK  = '94A3B8'; // Darker Border for Totals

    /**
     * Apply Banner / Header Title Block at the top of the worksheet
     */
    public static function applyHeaderBanner(
        Worksheet $sheet,
        string $title,
        string $subtitle,
        string $lastColumn = 'M'
    ): void {
        $sheet->setShowGridLines(true);

        // Row 1: Company Banner
        $sheet->mergeCells("A1:{$lastColumn}1");
        $sheet->setCellValue('A1', 'PT DAHANA — ' . strtoupper($title));
        $sheet->getStyle('A1')->applyFromArray([
            'font' => [
                'name'  => 'Segoe UI',
                'bold'  => true,
                'size'  => 14,
                'color' => ['rgb' => 'FFFFFF'],
            ],
            'fill' => [
                'fillType'   => Fill::FILL_SOLID,
                'startColor' => ['rgb' => self::COLOR_PRIMARY_NAVY],
            ],
            'alignment' => [
                'horizontal' => Alignment::HORIZONTAL_LEFT,
                'vertical'   => Alignment::VERTICAL_CENTER,
                'indent'     => 1,
            ],
        ]);
        $sheet->getRowDimension(1)->setRowHeight(32);

        // Row 2: Subtitle & Description
        $sheet->mergeCells("A2:{$lastColumn}2");
        $sheet->setCellValue('A2', $subtitle);
        $sheet->getStyle('A2')->applyFromArray([
            'font' => [
                'name'  => 'Segoe UI',
                'bold'  => true,
                'size'  => 10,
                'color' => ['rgb' => self::COLOR_HEADER_BLUE],
            ],
            'fill' => [
                'fillType'   => Fill::FILL_SOLID,
                'startColor' => ['rgb' => 'EFF6FF'],
            ],
            'alignment' => [
                'horizontal' => Alignment::HORIZONTAL_LEFT,
                'vertical'   => Alignment::VERTICAL_CENTER,
                'indent'     => 1,
            ],
        ]);
        $sheet->getRowDimension(2)->setRowHeight(22);

        // Row 3: Metadata (Date / System)
        $sheet->mergeCells("A3:{$lastColumn}3");
        $sheet->setCellValue('A3', 'Tanggal Ekspor: ' . date('d F Y H:i:s') . ' WIB  |  Sistem Informasi Manajemen Aset IT (SIM Aset)');
        $sheet->getStyle('A3')->applyFromArray([
            'font' => [
                'name'   => 'Segoe UI',
                'italic' => true,
                'size'   => 9,
                'color'  => ['rgb' => self::COLOR_TEXT_MUTED],
            ],
            'fill' => [
                'fillType'   => Fill::FILL_SOLID,
                'startColor' => ['rgb' => 'F8FAFC'],
            ],
            'alignment' => [
                'horizontal' => Alignment::HORIZONTAL_LEFT,
                'vertical'   => Alignment::VERTICAL_CENTER,
                'indent'     => 1,
            ],
        ]);
        $sheet->getRowDimension(3)->setRowHeight(18);

        // Row 4: Spacer
        $sheet->getRowDimension(4)->setRowHeight(10);
    }

    /**
     * Apply Table Styling for Data Sheets (Headers, Zebra rows, Borders, Auto-filter)
     */
    public static function applyTableDataStyles(
        Worksheet $sheet,
        int $headerRow,
        int $totalRows,
        string $lastColumn,
        array $alignments = []
    ): void {
        $lastRow = $headerRow + max(1, $totalRows);

        // Table Header Styling
        $sheet->getStyle("A{$headerRow}:{$lastColumn}{$headerRow}")->applyFromArray([
            'font' => [
                'name'  => 'Segoe UI',
                'bold'  => true,
                'size'  => 10,
                'color' => ['rgb' => 'FFFFFF'],
            ],
            'fill' => [
                'fillType'   => Fill::FILL_SOLID,
                'startColor' => ['rgb' => self::COLOR_HEADER_BLUE],
            ],
            'alignment' => [
                'horizontal' => Alignment::HORIZONTAL_CENTER,
                'vertical'   => Alignment::VERTICAL_CENTER,
                'wrapText'   => true,
            ],
            'borders' => [
                'allBorders' => [
                    'borderStyle' => Border::BORDER_THIN,
                    'color'       => ['rgb' => self::COLOR_PRIMARY_NAVY],
                ],
            ],
        ]);
        $sheet->getRowDimension($headerRow)->setRowHeight(28);

        // Auto filter on table header
        $sheet->setAutoFilter("A{$headerRow}:{$lastColumn}{$lastRow}");

        // Data Rows Styling
        for ($r = $headerRow + 1; $r <= $lastRow; $r++) {
            $sheet->getRowDimension($r)->setRowHeight(20);
            $bg = ($r % 2 === 0) ? self::COLOR_ZEBRA_EVEN : self::COLOR_ZEBRA_ODD;

            $sheet->getStyle("A{$r}:{$lastColumn}{$r}")->applyFromArray([
                'font' => [
                    'name' => 'Segoe UI',
                    'size' => 9.5,
                ],
                'fill' => [
                    'fillType'   => Fill::FILL_SOLID,
                    'startColor' => ['rgb' => $bg],
                ],
                'alignment' => [
                    'vertical' => Alignment::VERTICAL_CENTER,
                ],
                'borders' => [
                    'allBorders' => [
                        'borderStyle' => Border::BORDER_THIN,
                        'color'       => ['rgb' => self::COLOR_BORDER],
                    ],
                ],
            ]);
        }

        // Custom Column Alignments
        foreach ($alignments as $col => $align) {
            $sheet->getStyle("{$col}" . ($headerRow + 1) . ":{$col}{$lastRow}")
                ->getAlignment()
                ->setHorizontal($align);
        }
    }
}
