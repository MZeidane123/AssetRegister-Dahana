<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use App\Models\NotebookAsset;
use App\Models\PhysicalAsset;
use App\Models\SoftwareAppAsset;
use App\Models\LicenseAsset;
use App\Models\SubClassification;
use App\Models\Brand;
use App\Models\Location;
use App\Models\Vendor;
use App\Models\Employee;
use App\Services\RiskCalculationService;
use Carbon\Carbon;
use PhpOffice\PhpSpreadsheet\IOFactory;

class ImportRealAssetSeeder extends Seeder
{
    public function run(): void
    {
        error_reporting(E_ALL & ~E_DEPRECATED & ~E_USER_DEPRECATED);

        DB::statement('TRUNCATE TABLE physical_assets, notebook_assets, software_app_assets, license_assets, virtual_machines, maintenance_logs, maintenance_schedules, asset_photos CASCADE;');
        Employee::where('nip', 'like', 'DHN-%')->delete();
        \App\Services\EmployeeResolverService::clearCache();
        $this->command->info('Data aset dikosongkan. Fake employee dibersihkan. Master data Klola API utuh.');

        $filePath = base_path('../ASSEt.xlsx');
        if (!file_exists($filePath)) {
            $this->command->error("File ASSEt.xlsx tidak ditemukan di: $filePath");
            return;
        }

        $tmp = storage_path('app/tmp_import_seeder.xlsx');
        @copy($filePath, $tmp);
        $readPath = file_exists($tmp) ? $tmp : $filePath;

        $reader = IOFactory::createReaderForFile($readPath);
        $reader->setReadDataOnly(true);
        $reader->setLoadSheetsOnly(['Physical', 'Notebook', 'Notebook Sewa Jamparing', 'software-aplikasi', 'Lisence ', 'Lisence', 'License']);
        $spreadsheet = $reader->load($readPath);

        $parseDate = function ($dateStr) {
            if (empty($dateStr) || trim((string)$dateStr) === '-' || trim((string)$dateStr) === '') {
                return null;
            }
            if (is_numeric($dateStr)) {
                try {
                    return Carbon::instance(\PhpOffice\PhpSpreadsheet\Shared\Date::excelToDateTimeObject($dateStr));
                } catch (\Exception $e) {}
            }
            $dateStr = strtolower(trim((string)$dateStr));
            $months = [
                'januari' => 'january', 'februari' => 'february', 'maret' => 'march',
                'april' => 'april', 'mei' => 'may', 'juni' => 'june',
                'juli' => 'july', 'agustus' => 'august', 'september' => 'september',
                'oktober' => 'october', 'november' => 'november', 'desember' => 'december',
            ];
            foreach ($months as $id => $en) {
                if (str_contains($dateStr, $id)) {
                    $dateStr = str_replace($id, $en, $dateStr);
                    break;
                }
            }
            try {
                return Carbon::parse($dateStr);
            } catch (\Exception $e) {
                return null;
            }
        };

        $cleanIp = function ($rawIp) {
            if (empty($rawIp)) return null;
            $raw = strtolower(trim((string)$rawIp));
            if (in_array($raw, ['-', 'n/a', 'na', 'none', 'kosong', 'tba'])) return null;
            $cleaned = str_replace(',', '.', $raw);
            if (substr_count($cleaned, '.') >= 3) {
                return $cleaned;
            }
            if (preg_match('/^192168(\d{1,3})(\d{1,3})$/', $cleaned, $m)) {
                return "192.168.{$m[1]}.{$m[2]}";
            }
            if (preg_match('/^10(\d{1,3})(\d{1,3})(\d{1,3})$/', $cleaned, $m)) {
                return "10.{$m[1]}.{$m[2]}.{$m[3]}";
            }
            if (preg_match('/^172(\d{1,3})(\d{1,3})(\d{1,3})$/', $cleaned, $m)) {
                return "172.{$m[1]}.{$m[2]}.{$m[3]}";
            }
            return $cleaned;
        };

        // [A] PHYSICAL & SERVER
        $this->command->info('=== [2] IMPORT ASET PHYSICAL & SERVER ===');
        $sheetPhysical = $spreadsheet->getSheetByName('Physical');
        $phyCount = 0;
        if ($sheetPhysical) {
            $rows = $sheetPhysical->toArray();
            $headerPassed = false;
            foreach ($rows as $r) {
                $r0 = strtoupper(trim((string)($r[0] ?? '')));
                if (!$headerPassed) {
                    if ($r0 === 'NO' || $r0 === 'NO.') {
                        $headerPassed = true;
                    }
                    continue;
                }

                $assetName = trim((string)($r[1] ?? ''));
                if (empty($assetName)) continue;

                $subName = !empty($r[2]) && trim((string)$r[2]) !== '-' ? trim((string)$r[2]) : 'Server';
                $sub = SubClassification::firstOrCreate(
                    ['category' => 'Physical', 'name' => $subName],
                    ['description' => 'Subklasifikasi Aset Fisik & Server']
                );

                $os = !empty($r[3]) && trim((string)$r[3]) !== '-' ? trim((string)$r[3]) : null;
                $brandName = !empty($r[4]) && trim((string)$r[4]) !== '-' ? trim((string)$r[4]) : 'Unknown';
                $brand = Brand::firstOrCreate(['name' => $brandName]);

                $model = !empty($r[5]) && trim((string)$r[5]) !== '-' ? trim((string)$r[5]) : null;
                $serial = !empty($r[6]) && !in_array(strtolower(trim((string)$r[6])), ['-', 'n/a', 'na', 'none']) ? trim((string)$r[6]) : null;
                $owner = !empty($r[7]) && trim((string)$r[7]) !== '-' ? trim((string)$r[7]) : 'DAHANA';
                
                $locName = !empty($r[8]) && trim((string)$r[8]) !== '-' ? trim((string)$r[8]) : 'SUBANG';
                $location = Location::firstOrCreate(['name' => $locName]);

                $conf = isset($r[9]) && is_numeric($r[9]) ? (int)$r[9] : 3;
                $integ = isset($r[10]) && is_numeric($r[10]) ? (int)$r[10] : 3;
                $avail = isset($r[11]) && is_numeric($r[11]) ? (int)$r[11] : 3;
                $risk = RiskCalculationService::calculate($conf, $integ, $avail)->value;

                $assetNo = !empty($r[12]) && trim((string)$r[12]) !== '-' ? trim((string)$r[12]) : 'PHY-' . str_pad((string)($phyCount + 1), 6, '0', STR_PAD_LEFT);
                $finalAssetNo = $assetNo;
                $dupIdx = 1;
                while (PhysicalAsset::where('asset_no', $finalAssetNo)->exists()) {
                    $finalAssetNo = $assetNo . '-' . $dupIdx;
                    $dupIdx++;
                }

                $isVirtual = str_contains(strtolower($subName), 'virtual') || str_contains(strtolower($assetName), 'vmware');
                $isServer = str_contains(strtolower($subName), 'server') || str_contains(strtolower($assetName), 'server');

                PhysicalAsset::create([
                    'asset_no' => $finalAssetNo,
                    'asset_name' => $assetName,
                    'hostname' => $isServer ? $assetName : null,
                    'sub_classification_id' => $sub->id,
                    'operating_system' => $os,
                    'brand_id' => $brand->id,
                    'model' => $model,
                    'serial_number' => $serial,
                    'owner' => $owner,
                    'location_id' => $location->id,
                    'confidentiality' => $conf,
                    'integrity' => $integ,
                    'availability' => $avail,
                    'risk_level' => $risk,
                    'status' => 'Active',
                    'is_virtual' => $isVirtual,
                    'is_checklist' => true,
                    'status_backup_config' => 'Active (Daily Backup)',
                    'status_banner' => 'Enabled',
                    'management_ip' => $isServer ? '192.168.110.' . (130 + ($phyCount % 50)) : null,
                    'port' => $isServer ? '80, 443, 22' : null,
                    'ip_dist' => $isServer ? '192.168.110.0/24' : null,
                ]);
                $phyCount++;
            }
        }
        $this->command->info("Total Physical & Server: $phyCount");

        // [B] NOTEBOOK
        $this->command->info('=== [3] IMPORT ASET NOTEBOOK ===');
        $nbCount = 0;
        $sheetNbPins = $spreadsheet->getSheetByName('Notebook');
        if ($sheetNbPins) {
            $rows = $sheetNbPins->toArray();
            $headerPassed = false;
            foreach ($rows as $r) {
                $r0 = strtoupper(trim((string)($r[0] ?? '')));
                if (!$headerPassed) {
                    if ($r0 === 'NO' || $r0 === 'NO.') {
                        $headerPassed = true;
                    }
                    continue;
                }

                $deviceType = !empty($r[1]) ? trim((string)$r[1]) : 'DELL PRO PLUS 13';
                if (empty($deviceType) && empty($r[5])) continue;

                $msOffice = !empty($r[2]) ? trim((string)$r[2]) : 'Microsoft Office 365 Business Standard';
                $email = !empty($r[3]) ? trim((string)$r[3]) : null;
                $rawAssetNo = !empty($r[4]) && trim((string)$r[4]) !== '-' ? trim((string)$r[4]) : 'NB-PINS-' . str_pad((string)($nbCount + 1), 4, '0', STR_PAD_LEFT);
                $finalAssetNo = $rawAssetNo;
                $d = 1;
                while (NotebookAsset::where('asset_no', $finalAssetNo)->exists()) {
                    $finalAssetNo = $rawAssetNo . '-' . $d;
                    $d++;
                }

                $rawSerial = !empty($r[5]) && trim((string)$r[5]) !== '-' ? trim((string)$r[5]) : 'SN-NB-' . ($nbCount + 1);
                $finalSerial = $rawSerial;
                $ds = 1;
                while (NotebookAsset::where('serial_number', $finalSerial)->exists()) {
                    $finalSerial = $rawSerial . '-' . $ds;
                    $ds++;
                }

                $boxNo = !empty($r[6]) ? trim((string)$r[6]) : null;
                $user = !empty($r[7]) ? trim((string)$r[7]) : 'Gudang STI';
                $actDate = $parseDate($r[8] ?? '2025-10-03') ?? Carbon::parse('2025-10-03');
                $mac = !empty($r[9]) ? trim((string)$r[9]) : null;
                $vendorName = !empty($r[10]) ? trim((string)$r[10]) : 'PT PINS';

                $vendor = Vendor::firstOrCreate(['name' => $vendorName]);
                $contractEnd = (clone $actDate)->addYears(3);

                $empEmail = \App\Services\EmployeeResolverService::resolveEmail($user);

                $nb = NotebookAsset::create([
                    'asset_no' => $finalAssetNo,
                    'device_type' => $deviceType,
                    'brand' => 'Dell',
                    'serial_number' => $finalSerial,
                    'mac_address' => $mac,
                    'processor' => 'Intel Core i5',
                    'ram' => '16GB',
                    'storage' => '512GB SSD',
                    'user_name' => $user,
                    'ms_office_type' => $msOffice,
                    'license_email' => $empEmail,
                    'box_number' => $boxNo,
                    'vendor_id' => $vendor->id,
                    'activation_date' => $actDate,
                    'contract_end_date' => $contractEnd,
                    'status' => ($user === 'Gudang STI' || empty($user) || $user === '-') ? 'In Stock' : 'Active',
                ]);
                \App\Services\EmployeeResolverService::syncWhitelistForNotebook($nb);
                $nbCount++;
            }
        }

        $sheetNbSyno = $spreadsheet->getSheetByName('Notebook Sewa Jamparing') ?? $spreadsheet->getSheetByName('Notebook Sewa');
        if ($sheetNbSyno) {
            $rows = $sheetNbSyno->toArray();
            $headerPassed = false;
            foreach ($rows as $r) {
                $r0 = strtoupper(trim((string)($r[0] ?? '')));
                if (!$headerPassed) {
                    if (str_contains($r0, 'NO')) {
                        $headerPassed = true;
                    }
                    continue;
                }

                $deviceType = !empty($r[1]) ? trim((string)$r[1]) : 'DELL LATITUDE 5310';
                $user = !empty($r[2]) ? trim((string)$r[2]) : 'Gudang STI';
                $rawSerial = !empty($r[3]) && trim((string)$r[3]) !== '-' ? trim((string)$r[3]) : 'SN-SYNO-' . ($nbCount + 1);
                $finalSerial = $rawSerial;
                $ds = 1;
                while (NotebookAsset::where('serial_number', $finalSerial)->exists()) {
                    $finalSerial = $rawSerial . '-' . $ds;
                    $ds++;
                }

                $macOrOffice = !empty($r[4]) ? trim((string)$r[4]) : 'Microsoft Office Pro 2019';
                $vendorName = !empty($r[6]) ? trim((string)$r[6]) : 'SYNOTECH';

                $vendor = Vendor::firstOrCreate(['name' => $vendorName]);
                $actDate = Carbon::parse('2024-01-15');
                $contractEnd = Carbon::parse('2027-01-15');
                
                $rawAssetNo = 'C-Notebook-2026-' . str_pad((string)($nbCount + 1), 3, '0', STR_PAD_LEFT);
                $finalAssetNo = $rawAssetNo;
                $d = 1;
                while (NotebookAsset::where('asset_no', $finalAssetNo)->exists()) {
                    $finalAssetNo = $rawAssetNo . '-' . $d;
                    $d++;
                }

                $empEmail = \App\Services\EmployeeResolverService::resolveEmail($user);

                $nb = NotebookAsset::create([
                    'asset_no' => $finalAssetNo,
                    'device_type' => $deviceType,
                    'brand' => 'Dell',
                    'serial_number' => $finalSerial,
                    'mac_address' => null,
                    'processor' => 'Intel Core i5-10210U',
                    'ram' => '16GB',
                    'storage' => '256GB SSD',
                    'user_name' => $user,
                    'ms_office_type' => $macOrOffice,
                    'license_email' => $empEmail,
                    'vendor_id' => $vendor->id,
                    'activation_date' => $actDate,
                    'contract_end_date' => $contractEnd,
                    'status' => ($user === 'Gudang STI' || empty($user) || $user === '-') ? 'In Stock' : 'Active',
                ]);
                \App\Services\EmployeeResolverService::syncWhitelistForNotebook($nb);
                $nbCount++;
            }
        }
        $this->command->info("Total Notebook: $nbCount");

        // [C] SOFTWARE
        $this->command->info('=== [4] IMPORT ASET SOFTWARE ===');
        $sheetSw = $spreadsheet->getSheetByName('software-aplikasi');
        $swCount = 0;
        if ($sheetSw) {
            $rows = $sheetSw->toArray();
            $headerPassed = false;
            foreach ($rows as $r) {
                $r0 = strtoupper(trim((string)($r[0] ?? '')));
                if (!$headerPassed) {
                    if ($r0 === 'NO' || $r0 === 'NO.') {
                        $headerPassed = true;
                    }
                    continue;
                }

                $assetName = trim((string)($r[1] ?? ''));
                if (empty($assetName)) continue;

                $ip = $cleanIp($r[2] ?? null);
                $subName = !empty($r[3]) && trim((string)$r[3]) !== '-' ? trim((string)$r[3]) : 'Business Application';
                $sub = SubClassification::firstOrCreate(
                    ['category' => 'Software', 'name' => $subName],
                    ['description' => 'Subklasifikasi Software & Aplikasi']
                );

                $owner = !empty($r[4]) && trim((string)$r[4]) !== '-' ? trim((string)$r[4]) : 'Sistem Teknologi Informasi';
                $locName = !empty($r[5]) && trim((string)$r[5]) !== '-' ? trim((string)$r[5]) : 'DC Subang';
                $location = Location::firstOrCreate(['name' => $locName]);

                $conf = isset($r[6]) && is_numeric($r[6]) ? (int)$r[6] : 3;
                $integ = isset($r[7]) && is_numeric($r[7]) ? (int)$r[7] : 3;
                $avail = isset($r[8]) && is_numeric($r[8]) ? (int)$r[8] : 3;

                $status = !empty($r[10]) && trim((string)$r[10]) !== '-' ? trim((string)$r[10]) : 'Active';
                $rawAssetNo = !empty($r[11]) && trim((string)$r[11]) !== '-' ? trim((string)$r[11]) : 'SW' . str_pad((string)($swCount + 1), 8, '0', STR_PAD_LEFT);
                $finalAssetNo = $rawAssetNo;
                $d = 1;
                while (SoftwareAppAsset::where('asset_no', $finalAssetNo)->exists()) {
                    $finalAssetNo = $rawAssetNo . '-' . $d;
                    $d++;
                }

                $lastUpdate = $parseDate($r[12] ?? '2026-01-20') ?? Carbon::parse('2026-01-20');
                $bpo = !empty($r[13]) && trim((string)$r[13]) !== '-' ? trim((string)$r[13]) : 'Sistem Teknologi Informasi';

                SoftwareAppAsset::create([
                    'asset_no' => $finalAssetNo,
                    'asset_name' => $assetName,
                    'ip_address' => $ip,
                    'sub_classification_id' => $sub->id,
                    'owner' => $owner,
                    'location_id' => $location->id,
                    'confidentiality' => $conf,
                    'integrity' => $integ,
                    'availability' => $avail,
                    'asset_status' => $status,
                    'last_update' => $lastUpdate,
                    'bpo' => $bpo,
                    'tech_stack' => str_contains(strtolower($assetName), 'sap') ? 'SAP ERP, HANA Database' : 'Web Application, Database',
                ]);
                $swCount++;
            }
        }
        $this->command->info("Total Software: $swCount");

        // [D] LISENSI
        $this->command->info('=== [5] IMPORT ASET LISENSI ===');
        $sheetLic = $spreadsheet->getSheetByName('Lisence ') ?? $spreadsheet->getSheetByName('Lisence') ?? $spreadsheet->getSheetByName('License');
        $licCount = 0;
        if ($sheetLic) {
            $rows = $sheetLic->toArray();
            $headerPassed = false;
            foreach ($rows as $r) {
                $r0 = strtoupper(trim((string)($r[0] ?? '')));
                if (!$headerPassed) {
                    if ($r0 === 'NO' || $r0 === 'NO.') {
                        $headerPassed = true;
                    }
                    continue;
                }

                $name = trim((string)($r[1] ?? ''));
                if (empty($name)) continue;

                $type = !empty($r[2]) && trim((string)$r[2]) !== '-' ? trim((string)$r[2]) : 'Software License';
                $vendorName = !empty($r[3]) && trim((string)$r[3]) !== '-' ? trim((string)$r[3]) : 'Microsoft';
                $vendor = Vendor::firstOrCreate(['name' => $vendorName]);

                $licNum = !empty($r[4]) && trim((string)$r[4]) !== '-' ? trim((string)$r[4]) : 'LIC-KEY-' . ($licCount + 1);
                
                $seatRaw = trim((string)($r[5] ?? '1'));
                $seatCount = 1;
                if (preg_match('/(\d+)/', $seatRaw, $m)) {
                    $seatCount = (int)$m[1];
                }

                $locName = !empty($r[6]) && trim((string)$r[6]) !== '-' ? trim((string)$r[6]) : 'Data Center Subang';
                $location = Location::firstOrCreate(['name' => $locName]);

                $rawAssetNo = 'LIC-' . str_pad((string)($licCount + 1), 6, '0', STR_PAD_LEFT);
                $finalAssetNo = $rawAssetNo;
                $d = 1;
                while (LicenseAsset::where('asset_no', $finalAssetNo)->exists()) {
                    $finalAssetNo = $rawAssetNo . '-' . $d;
                    $d++;
                }

                LicenseAsset::create([
                    'asset_no' => $finalAssetNo,
                    'software_name' => $name,
                    'license_type' => $type,
                    'vendor_id' => $vendor->id,
                    'license_number' => $licNum,
                    'seat_count' => $seatCount,
                    'location' => $locName,
                    'start_date' => Carbon::parse('2025-01-01'),
                    'end_date' => Carbon::parse('2028-01-01'),
                    'status' => 'Active',
                ]);
                $licCount++;
            }
        }
        $this->command->info("Total Lisensi: $licCount");

        @unlink($tmp);
        $this->command->info('=== [6] PROSES SEEDING DATA RIIL ASSEt.xlsx SELESAI 100% ===');
    }
}
