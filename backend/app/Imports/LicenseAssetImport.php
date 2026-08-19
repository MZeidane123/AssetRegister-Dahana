<?php

namespace App\Imports;

use App\Models\LicenseAsset;
use App\Models\Vendor;
use Maatwebsite\Excel\Concerns\ToModel;
use Maatwebsite\Excel\Concerns\WithStartRow;

class LicenseAssetImport implements ToModel, WithStartRow
{
    private $headerPassed = false;

    public function startRow(): int
    {
        return 1;
    }

    public function model(array $row)
    {
        $r0 = trim((string)($row[0] ?? ''));
        
        // Dynamically find the header row containing "NO"
        if (!$this->headerPassed) {
            if (strtoupper($r0) === 'NO' || strtoupper($r0) === 'NO.') {
                $this->headerPassed = true;
            }
            return null;
        }

        // Data processing after header is passed
        $softwareName = !empty($row[1]) ? trim((string)$row[1]) : null;
        if (!$softwareName) {
            return null;
        }

        $rawLicenseNum = !empty($row[4]) ? trim((string)$row[4]) : null;
        $placeholders = ['-', 'n/a', 'na', 'none', 'kosong', 'tba'];
        
        $licenseNum = null;
        if ($rawLicenseNum && !in_array(strtolower($rawLicenseNum), $placeholders)) {
            $licenseNum = $rawLicenseNum;
        }

        // EXACT case-sensitive Duplicate Check by license_number
        $existing = null;
        if ($licenseNum) {
            $potentials = LicenseAsset::where('license_number', $licenseNum)->get();
            foreach ($potentials as $pot) {
                if ($pot->license_number === $licenseNum) {
                    $existing = $pot;
                    break;
                }
            }
        }

        $vendorName = !empty($row[3]) && trim((string)$row[3]) !== '-' ? trim((string)$row[3]) : 'Unknown';
        $vendor = Vendor::firstOrCreate(['name' => $vendorName]);

        $statusStr = !empty($row[7]) ? strtoupper(trim((string)$row[7])) : 'ACTIVE';
        $status = ($statusStr === 'AKTIF' || $statusStr === 'ACTIVE') ? 'Active' : 'Inactive';

        if ($existing) {
            $existing->update([
                'software_name' => $softwareName ?: $existing->software_name,
                'license_type' => !empty($row[2]) ? trim((string)$row[2]) : $existing->license_type,
                'vendor_id' => $vendor->id,
                'license_number' => $licenseNum ?: $existing->license_number,
                'seat_count' => isset($row[5]) && is_numeric($row[5]) ? (int)$row[5] : $existing->seat_count,
                'location' => !empty($row[6]) ? trim((string)$row[6]) : $existing->location,
                'status' => $status,
            ]);
            return $existing;
        }

        return new LicenseAsset([
            'software_name' => $softwareName,
            'license_type' => !empty($row[2]) ? trim((string)$row[2]) : 'Standard',
            'vendor_id' => $vendor->id,
            'license_number' => $licenseNum,
            'seat_count' => isset($row[5]) && is_numeric($row[5]) ? (int)$row[5] : 1,
            'location' => !empty($row[6]) ? trim((string)$row[6]) : null,
            'status' => $status,
            'start_date' => now(),
            'end_date' => now()->addYear(),
        ]);
    }
}
