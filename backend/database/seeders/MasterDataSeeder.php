<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\SubClassification;
use App\Models\Brand;
use App\Models\Location;
use App\Models\Vendor;
use App\Models\NotificationConfig;

class MasterDataSeeder extends Seeder
{
    public function run(): void
    {
        $subClassifications = [
            ['category' => 'Information', 'name' => 'Report/Monitoring Data', 'description' => 'Informasi yang berbentuk laporan dan hasil monitoring'],
            ['category' => 'Information', 'name' => 'Database', 'description' => 'Informasi yang berbentuk data dalam aplikasi database'],
            ['category' => 'Information', 'name' => 'Business Process/Procedure', 'description' => 'Informasi yang berbentuk dokumen mutu (Pedoman/Protokol/SOP)'],
            ['category' => 'Information', 'name' => 'Contract/Legal Document', 'description' => 'Informasi yang berbentuk dokumen kontrak dan dokumen yang mempunyai kekuatan hukum'],
            ['category' => 'Information', 'name' => 'Data File', 'description' => 'Informasi yang berbentuk file data'],
            ['category' => 'Information', 'name' => 'Technical Documentation', 'description' => 'Informasi yang berbentuk data/dokumen terkait dengan hal-hal teknis'],
            ['category' => 'Information', 'name' => 'Access List', 'description' => 'Informasi yang berbentuk daftar akses personil dan role personil pada aplikasi atau perangkat'],

            ['category' => 'Physical', 'name' => 'Desktop/Laptop/Smartphone', 'description' => 'Perangkat pengolah informasi yang langsung digunakan oleh pengguna'],
            ['category' => 'Physical', 'name' => 'Network Devices', 'description' => 'Perangkat jaringan'],
            ['category' => 'Physical', 'name' => 'Server', 'description' => 'Perangkat pengolah informasi yang digunakan untuk mengelola aplikasi'],
            ['category' => 'Physical', 'name' => 'Virtual Server', 'description' => 'Perangkat pengolah informasi yang digunakan untuk mengelola aplikasi yang berbentuk virtual'],
            ['category' => 'Physical', 'name' => 'Fire Suppressor Device', 'description' => 'Perangkat yang berfungsi untuk mengatasi kebakaran'],
            ['category' => 'Physical', 'name' => 'Physical Access Control', 'description' => 'Perangkat yang digunakan untuk membatasi akses personil ke area kerja atau area aman'],
            ['category' => 'Physical', 'name' => 'Storage Devices', 'description' => 'Perangkat yang digunakan untuk menyimpan data elektronik'],
            ['category' => 'Physical', 'name' => 'Air Conditioning Device', 'description' => 'Perangkat yang digunakan untuk pengaturan suhu'],
            ['category' => 'Physical', 'name' => 'Power Supply Device', 'description' => 'Perangkat yang digunakan sebagai penyedia dan pengatur daya'],
            ['category' => 'Physical', 'name' => 'Peripherals', 'description' => 'Perlengkapan yang digunakan untuk mendukung/support kegiatan operasional'],
            ['category' => 'Physical', 'name' => 'Physical Monitoring Devices', 'description' => 'Perangkat yang digunakan untuk melakukan monitoring'],
            ['category' => 'Physical', 'name' => 'Area Aman', 'description' => 'Area Data Center'],

            ['category' => 'Software', 'name' => 'Productivity Software', 'description' => 'Aplikasi yang digunakan untuk kegiatan perkantoran (Ms Office, Corel Draw, Adobe Photoshop)'],
            ['category' => 'Software', 'name' => 'Business Application', 'description' => 'Aplikasi yang digunakan untuk menjalankan proses bisnis (ERP, LIMS)'],
            ['category' => 'Software', 'name' => 'System Utility', 'description' => 'Aplikasi yang digunakan untuk pengelolaan (Training Record, BIOSIS)'],
            ['category' => 'Software', 'name' => 'Development Tools', 'description' => 'Aplikasi yang digunakan untuk pengembangan'],
            ['category' => 'Software', 'name' => 'Database Engine', 'description' => 'Sistem database (MSSQL, Oracle, MySQL, Sybase)'],
            ['category' => 'Software', 'name' => 'Server Operating System', 'description' => 'Sistem operasi yang digunakan pada server'],

            ['category' => 'People', 'name' => 'Direktur', 'description' => null],
            ['category' => 'People', 'name' => 'Kabag/Kadiv', 'description' => null],
            ['category' => 'People', 'name' => 'Staff', 'description' => null],
            ['category' => 'People', 'name' => 'Tenaga Outsource', 'description' => null],

            ['category' => 'Services', 'name' => 'Layanan Internal', 'description' => 'Layanan yang diperoleh dari internal Perusahaan'],
            ['category' => 'Services', 'name' => 'Layanan Eksternal', 'description' => 'Layanan yang diperoleh dari eksternal Perusahaan'],

            ['category' => 'Intangible', 'name' => 'Reputasi dan Image Organisasi', 'description' => 'Reputasi organisasi'],
        ];

        foreach ($subClassifications as $sub) {
            SubClassification::firstOrCreate(
                ['category' => $sub['category'], 'name' => $sub['name']],
                ['description' => $sub['description']]
            );
        }

        $brands = ['DELL', 'KIDDE', 'ALLIED TELESIS-SWITCH', 'CISCO', 'HP', 'LENOVO', 'SAMSUNG',
                   'FUJI XEROX', 'SCHNEIDER', 'VERTIV', 'APC', 'HONEYWELL', 'SONY', 'HUAWEI',
                   'UBIQUITI', 'MIKROTIK', 'SYSCOOL', 'INTEL', 'AMD', 'APPLE'];
        foreach ($brands as $brand) {
            Brand::firstOrCreate(['name' => $brand]);
        }

        $locations = ['SUBANG', 'JAKARTA', 'DC SUBANG', 'DC JAKARTA'];
        foreach ($locations as $location) {
            Location::firstOrCreate(['name' => $location]);
        }

        $vendors = ['PT PINS', 'MICROSOFT', 'PT. EIKON TECHNOLOGY', 'TABLEAU',
                    'PT. SYNOTECH', 'GOOGLE', 'ORACLE', 'SAP'];
        foreach ($vendors as $vendor) {
            Vendor::firstOrCreate(['name' => $vendor]);
        }

        NotificationConfig::firstOrCreate(['key' => 'license_expiry_days'], ['label' => 'Notifikasi kedaluwarsa lisensi (hari sebelum)', 'value' => 30, 'is_active' => true]);
        NotificationConfig::firstOrCreate(['key' => 'notebook_contract_days'], ['label' => 'Notifikasi akhir kontrak notebook (hari sebelum)', 'value' => 90, 'is_active' => true]);
        NotificationConfig::firstOrCreate(['key' => 'maintenance_reminder_days'], ['label' => 'Pengingat jadwal pemeliharaan (hari sebelum)', 'value' => 7, 'is_active' => true]);
    }
}
