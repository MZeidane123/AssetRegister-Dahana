<?php

namespace App\Imports;

use App\Models\LicenseAsset;
use App\Models\Vendor;
use Carbon\Carbon;
use Maatwebsite\Excel\Concerns\ToModel;
use Maatwebsite\Excel\Concerns\WithStartRow;

class LicenseAssetImport implements ToModel, WithStartRow
{
    private $headerPassed = false;
    private $headerMap = [];

    public function startRow(): int
    {
        return 1;
    }

    private function getNextAssetNo()
    {
        return \App\Services\LabelGeneratorService::generateAssetNo('license');
    }

    private function parseIndonesianDate($dateStr)
    {
        if (empty($dateStr) || trim((string)$dateStr) === '-') {
            return null;
        }

        if (is_numeric($dateStr)) {
            try {
                return Carbon::instance(\PhpOffice\PhpSpreadsheet\Shared\Date::excelToDateTimeObject($dateStr));
            } catch (\Exception $e) {}
        }

        $dateStr = strtolower(trim((string)$dateStr));
        $months = [
            'januari' => 'january',
            'februari' => 'february',
            'maret' => 'march',
            'april' => 'april',
            'mei' => 'may',
            'juni' => 'june',
            'juli' => 'july',
            'agustus' => 'august',
            'september' => 'september',
            'oktober' => 'october',
            'november' => 'november',
            'desember' => 'december',
        ];

        foreach ($months as $id => $en) {
            if (strpos($dateStr, $id) !== false) {
                $dateStr = str_replace($id, $en, $dateStr);
                break;
            }
        }

        try {
            return Carbon::parse($dateStr);
        } catch (\Exception $e) {
            return null;
        }
    }

    public function model(array $row)
    {
        $r0 = trim((string)($row[0] ?? ''));
        
        // Dynamically find the header row containing "NO"
        if (!$this->headerPassed) {
            if (strtoupper($r0) === 'NO' || strtoupper($r0) === 'NO.' || str_contains(strtoupper($r0), 'NO')) {
                $this->headerPassed = true;
                foreach ($row as $colIdx => $colVal) {
                    $clean = strtolower(trim((string)$colVal));
                    if (str_contains($clean, 'nama') || str_contains($clean, 'software') || str_contains($clean, 'lisensi')) $this->headerMap['software_name'] = $colIdx;
                    elseif (str_contains($clean, 'jenis') || str_contains($clean, 'tipe') || str_contains($clean, 'type')) $this->headerMap['license_type'] = $colIdx;
                    elseif (str_contains($clean, 'nomor lisensi') || str_contains($clean, 'serial') || str_contains($clean, 'key')) $this->headerMap['license_number'] = $colIdx;
                    elseif (str_contains($clean, 'vendor') || str_contains($clean, 'provider') || str_contains($clean, 'distributor')) $this->headerMap['vendor'] = $colIdx;
                    elseif (str_contains($clean, 'seat') || str_contains($clean, 'jumlah') || str_contains($clean, 'kuota')) $this->headerMap['seat_count'] = $colIdx;
                    elseif (str_contains($clean, 'lokasi') || str_contains($clean, 'penggunaan') || str_contains($clean, 'instalasi')) $this->headerMap['location'] = $colIdx;
                    elseif (str_contains($clean, 'mulai') || str_contains($clean, 'start')) $this->headerMap['start_date'] = $colIdx;
                    elseif (str_contains($clean, 'akhir') || str_contains($clean, 'berakhir') || str_contains($clean, 'end') || str_contains($clean, 'expired')) $this->headerMap['end_date'] = $colIdx;
                    elseif (str_contains($clean, 'status')) $this->headerMap['status'] = $colIdx;
                    elseif (str_contains($clean, 'nomor aset') || str_contains($clean, 'no. aset') || str_contains($clean, 'no aset')) $this->headerMap['asset_no'] = $colIdx;
                }
            }
            return null;
        }

        $getVal = function ($key, $defaultCol = null) use ($row) {
            if (!empty($this->headerMap)) {
                if (isset($this->headerMap[$key])) {
                    return !empty($row[$this->headerMap[$key]]) ? trim((string)$row[$this->headerMap[$key]]) : null;
                }
                return null;
            }
            return $defaultCol !== null && !empty($row[$defaultCol]) ? trim((string)$row[$defaultCol]) : null;
        };

        $softwareName = $getVal('software_name', 1);
        if (!$softwareName) {
            return null;
        }

        $licenseType = $getVal('license_type', 2) ?: 'Sistem Operasi';
        $vendorName = $getVal('vendor', 3) ?: 'Microsoft';
        $vendor = Vendor::firstOrCreate(['name' => $vendorName]);

        $rawLicenseNum = $getVal('license_number', 4);
        $placeholders = ['-', 'n/a', 'na', 'none', 'kosong', 'tba'];
        $licenseNum = null;
        if ($rawLicenseNum && !in_array(strtolower($rawLicenseNum), $placeholders)) {
            $licenseNum = $rawLicenseNum;
        }

        $rawSeats = $getVal('seat_count', 5);
        $seatCount = 1;
        if ($rawSeats && preg_match('/(\d+)/', (string)$rawSeats, $m)) {
            $seatCount = (int)$m[1];
        }

        $locName = $getVal('location', 6) ?: 'Data Center Subang';

        $statusStr = strtoupper((string)($getVal('status', 7) ?: 'ACTIVE'));
        $status = (str_contains($statusStr, 'AKTIF') || str_contains($statusStr, 'ACTIVE')) ? 'Active' : 'Inactive';

        $rawStart = $getVal('start_date', 8);
        $startDate = $rawStart ? $this->parseIndonesianDate($rawStart) : Carbon::parse('2025-01-01');

        $rawEnd = $getVal('end_date', 9);
        $endDate = $rawEnd ? $this->parseIndonesianDate($rawEnd) : Carbon::parse('2028-01-01');

        $rawAssetNo = $getVal('asset_no');

        // EXACT Duplicate Check by license_number or asset_no
        $existing = null;
        if ($rawAssetNo) {
            $existing = LicenseAsset::where('asset_no', $rawAssetNo)->first();
        }
        if (!$existing && $licenseNum) {
            $existing = LicenseAsset::where('license_number', $licenseNum)->first();
        }

        if ($existing) {
            $existing->update([
                'software_name' => $softwareName ?: $existing->software_name,
                'license_type' => $licenseType ?: $existing->license_type,
                'vendor_id' => $vendor->id,
                'license_number' => $licenseNum ?: $existing->license_number,
                'seat_count' => $seatCount,
                'location' => $locName,
                'status' => $status,
                'start_date' => $startDate ?: $existing->start_date,
                'end_date' => $endDate ?: $existing->end_date,
            ]);
            return $existing;
        }

        $finalAssetNo = $rawAssetNo ?: $this->getNextAssetNo();
        while (LicenseAsset::where('asset_no', $finalAssetNo)->exists()) {
            $finalAssetNo = $this->getNextAssetNo();
        }

        return LicenseAsset::create([
            'asset_no' => $finalAssetNo,
            'software_name' => $softwareName,
            'license_type' => $licenseType,
            'vendor_id' => $vendor->id,
            'license_number' => $licenseNum,
            'seat_count' => $seatCount,
            'location' => $locName,
            'status' => $status,
            'start_date' => $startDate,
            'end_date' => $endDate,
        ]);
    }
}
