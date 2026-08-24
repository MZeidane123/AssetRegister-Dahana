<?php

namespace App\Exports;

use Maatwebsite\Excel\Concerns\Exportable;
use Maatwebsite\Excel\Concerns\WithMultipleSheets;
use Maatwebsite\Excel\Concerns\FromArray;
use Maatwebsite\Excel\Concerns\WithHeadings;
use Maatwebsite\Excel\Concerns\WithTitle;
use Maatwebsite\Excel\Concerns\WithStyles;
use Maatwebsite\Excel\Concerns\ShouldAutoSize;
use PhpOffice\PhpSpreadsheet\Worksheet\Worksheet;
use PhpOffice\PhpSpreadsheet\Style\Fill;
use PhpOffice\PhpSpreadsheet\Style\Border;
use PhpOffice\PhpSpreadsheet\Style\Alignment;

class AssetImportTemplateExport implements WithMultipleSheets
{
    use Exportable;

    public function sheets(): array
    {
        return [
            new GuideTemplateSheet(),
            new PhysicalTemplateSheet(),
            new NotebookTemplateSheet(),
            new LicenseTemplateSheet(),
            new SoftwareAppTemplateSheet(),
        ];
    }
}

class GuideTemplateSheet implements FromArray, WithHeadings, WithTitle, WithStyles, ShouldAutoSize
{
    public function title(): string
    {
        return 'PANDUAN_IMPORT';
    }

    public function headings(): array
    {
        return [
            'PANDUAN PENGISIAN TEMPLATE IMPORT DATA ASET PT DAHANA',
            '',
            '',
        ];
    }

    public function array(): array
    {
        return [
            ['PETUNJUK UMUM:', '', ''],
            ['1. Jangan mengubah nama sheet di file ini (Physical, Notebook, License, software-aplikasi).', '', ''],
            ['2. Jangan menghapus atau mengubah urutan kolom header pada Baris 1 di setiap sheet.', '', ''],
            ['3. Kolom NOMOR ASET bersifat OPSIONAL. Jika dikosongkan, sistem otomatis membuatkan nomor aset resmi berurutan.', '', ''],
            ['4. Master data (Vendor, Merk/Brand, Lokasi, Sub-Klasifikasi) yang belum ada di sistem akan otomatis didaftarkan.', '', ''],
            ['', '', ''],
            ['ATURAN TANGGAL MULAI & TANGGAL AKHIR (KONTRAK / LISENSI):', '', ''],
            ['Notebook (Laptop)', 'Tgl Aktivasi (Mulai) & Tgl Akhir Kontrak', 'Format YYYY-MM-DD. Jika Tgl Akhir Kontrak dikosongkan, sistem otomatis menghitung +3 Tahun dari Tgl Aktivasi.'],
            ['License (Lisensi)', 'Tgl Mulai & Tgl Berakhir Lisensi', 'Format YYYY-MM-DD. Jika dikosongkan, sistem otomatis mengisi tgl mulai hari ini & tgl berakhir +1 Tahun.'],
            ['Software Aplikasi', 'Tgl Terakhir Diperbarui (Last Update)', 'Format YYYY-MM-DD (Contoh: 2026-01-10)'],
            ['Physical (Fisik)', 'Skor CIA (Kerahasiaan, Integritas, Ketersediaan)', 'Diisi angka 1 (Rendah), 2 (Sedang), atau 3 (Tinggi)'],
            ['', '', ''],
            ['CONTOH DATA:', 'Data contoh pada masing-masing sheet dapat dihapus / ditimpa dengan data aset baru Anda.', ''],
        ];
    }

    public function styles(Worksheet $sheet)
    {
        $sheet->mergeCells('A1:C1');
        $sheet->getStyle('A1:C1')->applyFromArray([
            'font' => [
                'bold' => true,
                'color' => ['rgb' => 'FFFFFF'],
                'size' => 14,
            ],
            'fill' => [
                'fillType' => Fill::FILL_SOLID,
                'startColor' => ['rgb' => '1F497D'],
            ],
            'alignment' => [
                'horizontal' => Alignment::HORIZONTAL_LEFT,
                'vertical' => Alignment::VERTICAL_CENTER,
            ],
        ]);
        $sheet->getRowDimension(1)->setRowHeight(32);

        $sheet->getStyle('A2:C15')->applyFromArray([
            'alignment' => [
                'vertical' => Alignment::VERTICAL_CENTER,
            ],
        ]);

        $sheet->getStyle('A2')->getFont()->setBold(true);
        $sheet->getStyle('A7')->getFont()->setBold(true);

        return [];
    }
}

class BaseTemplateSheet implements FromArray, WithHeadings, WithTitle, WithStyles, ShouldAutoSize
{
    protected string $title = 'Sheet';
    protected array $headings = [];
    protected array $sampleData = [];

    public function array(): array
    {
        return $this->sampleData;
    }

    public function headings(): array
    {
        return $this->headings;
    }

    public function title(): string
    {
        return $this->title;
    }

    public function styles(Worksheet $sheet)
    {
        $highestColumn = $sheet->getHighestColumn();
        $highestRow = $sheet->getHighestRow();

        // Header Styling
        $sheet->getStyle("A1:{$highestColumn}1")->applyFromArray([
            'font' => [
                'bold' => true,
                'color' => ['rgb' => 'FFFFFF'],
                'size' => 11,
            ],
            'fill' => [
                'fillType' => Fill::FILL_SOLID,
                'startColor' => ['rgb' => '1F497D'], // Dark Navy Blue
            ],
            'alignment' => [
                'horizontal' => Alignment::HORIZONTAL_CENTER,
                'vertical' => Alignment::VERTICAL_CENTER,
                'wrapText' => true,
            ],
        ]);

        $sheet->getRowDimension(1)->setRowHeight(28);

        // Data Rows Borders & Alignment
        if ($highestRow > 1) {
            $sheet->getStyle("A2:{$highestColumn}{$highestRow}")->applyFromArray([
                'borders' => [
                    'allBorders' => [
                        'borderStyle' => Border::BORDER_THIN,
                        'color' => ['rgb' => 'D3D3D3'],
                    ],
                ],
                'alignment' => [
                    'vertical' => Alignment::VERTICAL_CENTER,
                ],
            ]);
        }

        return [];
    }
}

class PhysicalTemplateSheet extends BaseTemplateSheet
{
    protected string $title = 'Physical';
    protected array $headings = [
        'NO',
        'NAMA PERANGKAT',
        'SUB KLASIFIKASI',
        'OS',
        'MERK',
        'MODEL / TYPE',
        'SERIAL NUMBER',
        'PEMILIK / PENANGGUNG JAWAB',
        'LOKASI',
        'KERAHASIAAN (C)',
        'INTEGRITAS (I)',
        'KETERSEDIAAN (A)',
    ];
    protected array $sampleData = [
        [1, 'SERVER DB 1 HCMIS', 'Server', 'Windows Server 2022', 'Dell', 'PowerEdge R740', 'FR8G824', 'DAHANA', 'Data Center Subang', 3, 3, 3],
        [2, 'SWITCH 48 PORT DC', 'Network Devices', '-', 'Cisco', 'Catalyst 2960', 'FCW2145A0Z2', 'DAHANA', 'Data Center Subang', 2, 2, 2],
        [3, 'PC WORKSTATION DESIGN 01', 'Peripherals', 'Windows 11 Pro', 'HP', 'Z4 G4 Workstation', 'CZC9123ABC', 'Divisi STI', 'Kantor Subang', 1, 2, 1],
    ];
}

class NotebookTemplateSheet extends BaseTemplateSheet
{
    protected string $title = 'Notebook';
    protected array $headings = [
        'NO',
        'TIPE PERANGKAT',
        'JENIS MS OFFICE',
        'EMAIL LISENSI',
        'NOMOR ASET',
        'SERIAL NUMBER',
        'NOMOR KERDUS',
        'USER',
        'TANGGAL LAYANAN AKTIVASI (MULAI)',
        'TANGGAL AKHIR KONTRAK',
        'MAC ADDRESS',
        'VENDOR',
    ];
    protected array $sampleData = [
        [1, 'Dell Latitude 5420', 'Office Home & Business 2021', 'budi.santoso@dahana.id', '', '8CD1234567', 'BOX-001', 'Budi Santoso', '2026-01-15', '2029-01-15', '00:1B:44:11:3A:B7', 'PINS'],
        [2, 'ThinkPad T14 Gen 3', 'Office 365', 'it.support@dahana.id', '', 'PF3ABC12', '', 'Gudang STI', '2026-02-01', '2029-02-01', '00:1B:44:11:3A:C8', 'PINS'],
    ];
}

class LicenseTemplateSheet extends BaseTemplateSheet
{
    protected string $title = 'License';
    protected array $headings = [
        'NO',
        'NAMA SOFTWARE / APLIKASI',
        'JENIS LISENSI',
        'VENDOR',
        'NOMOR LISENSI / PRODUCT KEY',
        'JUMLAH SEAT',
        'LOKASI',
        'STATUS',
        'TANGGAL MULAI LISENSI',
        'TANGGAL BERAKHIR LISENSI',
    ];
    protected array $sampleData = [
        [1, 'WINDOWS SERVER 2025 STANDARD', 'OEM', 'Microsoft', 'DMNP8-PCYCK-FHJ2-V8MDD-CBCQT', 1, 'Data Center Subang', 'Active', '2026-01-01', '2027-01-01'],
        [2, 'GOOGLE WORKSPACE ENTERPRISE', 'Subscription', 'Google', '', 250, 'All Location', 'Active', '2026-01-15', '2027-01-15'],
        [3, 'AUTOCAD INCLUDING SPECIALIZED TOOLS', 'Subscription', 'Autodesk', '575-50455634', 5, 'Divisi Enjiniring', 'Active', '2026-02-01', '2027-02-01'],
    ];
}

class SoftwareAppTemplateSheet extends BaseTemplateSheet
{
    protected string $title = 'software-aplikasi';
    protected array $headings = [
        'NO',
        'NAMA APLIKASI',
        'IP ADDRESS',
        'SUB KLASIFIKASI',
        'PEMILIK ASET',
        'LOKASI',
        'KERAHASIAAN (C)',
        'INTEGRITAS (I)',
        'KETERSEDIAAN (A)',
        'NILAI ASET (RP)',
        'STATUS',
        'NOMOR ASET',
        'TERAKHIR DIPERBARUI',
        'BPO (BUSINESS PROCESS OWNER)',
    ];
    protected array $sampleData = [
        [1, 'HCMIS - Human Capital Management', '192.168.1.50', 'Business Application', 'Sistem Teknologi Informasi', 'DC Subang', 3, 3, 3, 50000000, 'Active', '', '2026-01-10', 'Divisi SDM'],
        [2, 'E-Ticketing Service Desk', '192.168.1.55', 'Support Application', 'Sistem Teknologi Informasi', 'DC Subang', 2, 2, 2, 15000000, 'Active', '', '2026-02-01', 'Divisi STI'],
    ];
}
