<?php

namespace App\Imports;

use App\Models\NotebookAsset;
use App\Models\Vendor;
use App\Models\Employee;
use Carbon\Carbon;
use Maatwebsite\Excel\Concerns\ToModel;
use Maatwebsite\Excel\Concerns\WithStartRow;

class NotebookAssetImport implements ToModel, WithStartRow
{
    private $headerPassed = false;
    private $headerMap = [];

    public function startRow(): int
    {
        return 1;
    }

    private function getNextAssetNo()
    {
        return \App\Services\LabelGeneratorService::generateAssetNo('notebook');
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
                    if (str_contains($clean, 'tipe') || str_contains($clean, 'perangkat')) $this->headerMap['device_type'] = $colIdx;
                    elseif (str_contains($clean, 'serial') || str_contains($clean, 'service tag') || str_contains($clean, 'sn')) $this->headerMap['serial_number'] = $colIdx;
                    elseif (str_contains($clean, 'brand') || str_contains($clean, 'merek') || str_contains($clean, 'merk')) $this->headerMap['brand'] = $colIdx;
                    elseif (str_contains($clean, 'processor') || str_contains($clean, 'prosesor')) $this->headerMap['processor'] = $colIdx;
                    elseif (str_contains($clean, 'ram') || str_contains($clean, 'memory')) $this->headerMap['ram'] = $colIdx;
                    elseif (str_contains($clean, 'storage') || str_contains($clean, 'ssd') || str_contains($clean, 'hdd')) $this->headerMap['storage'] = $colIdx;
                    elseif (str_contains($clean, 'mac')) $this->headerMap['mac_address'] = $colIdx;
                    elseif (str_contains($clean, 'office')) $this->headerMap['ms_office_type'] = $colIdx;
                    elseif (str_contains($clean, 'user') || str_contains($clean, 'pemegang') || str_contains($clean, 'karyawan')) $this->headerMap['user_name'] = $colIdx;
                    elseif (str_contains($clean, 'email')) $this->headerMap['license_email'] = $colIdx;
                    elseif (str_contains($clean, 'nomor aset') || str_contains($clean, 'no. aset') || str_contains($clean, 'no aset')) $this->headerMap['asset_no'] = $colIdx;
                    elseif (str_contains($clean, 'vendor') || str_contains($clean, 'penyedia') || str_contains($clean, 'pihak ketiga')) $this->headerMap['vendor'] = $colIdx;
                    elseif (str_contains($clean, 'akhir') || str_contains($clean, 'berakhir') || str_contains($clean, 'end')) $this->headerMap['contract_end_date'] = $colIdx;
                    elseif (str_contains($clean, 'aktivasi') || str_contains($clean, 'mulai') || str_contains($clean, 'start')) $this->headerMap['activation_date'] = $colIdx;
                    elseif (str_contains($clean, 'status')) $this->headerMap['status'] = $colIdx;
                    elseif (str_contains($clean, 'kerdus') || str_contains($clean, 'box')) $this->headerMap['box_number'] = $colIdx;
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

        $deviceType = $getVal('device_type', 1) ?: 'DELL PRO PLUS 13';
        $msOfficeType = $getVal('ms_office_type', 2) ?: 'Microsoft Office 365 Business Standard';
        $licenseEmail = $getVal('license_email', 3);
        $assetNo = $getVal('asset_no');
        if ($assetNo === '-') $assetNo = null;

        $rawSerial = $getVal('serial_number', 2);
        if (!$rawSerial) $rawSerial = $getVal('serial_number', 5);
        $placeholders = ['-', 'n/a', 'na', 'none', 'kosong', 'tba'];
        $serial = null;
        if ($rawSerial && !in_array(strtolower($rawSerial), $placeholders)) {
            $serial = $rawSerial;
        }

        if (empty($deviceType) && empty($serial)) {
            return null;
        }

        $boxNumber = $getVal('box_number');
        $userName = $getVal('user_name') ?: 'Gudang STI';
        
        $rawActDate = $getVal('activation_date');
        $activationDate = $rawActDate ? $this->parseIndonesianDate($rawActDate) : Carbon::parse('2025-10-01');

        $macAddress = $getVal('mac_address');
        $vendorName = $getVal('vendor') ?: 'PT PINS';

        $rawEndDate = $getVal('contract_end_date');
        $contractEndDate = $rawEndDate ? $this->parseIndonesianDate($rawEndDate) : null;
        if (!$contractEndDate && $activationDate) {
            $contractEndDate = (clone $activationDate)->addYears(3);
        }

        $status = $getVal('status');
        if (!$status) {
            $status = ($userName === 'Gudang STI' || empty($userName) || $userName === '-') ? 'In Stock' : 'Active';
        }

        $brand = $getVal('brand') ?: 'Dell';
        $processor = $getVal('processor') ?: 'Intel Core i5';
        $ram = $getVal('ram') ?: '16GB';
        $storage = $getVal('storage') ?: '512GB SSD';

        $vendor = Vendor::firstOrCreate(['name' => $vendorName ?: 'PT PINS']);

        // Automatically resolve official employee email from Klola HRIS Master API data
        if (empty($licenseEmail) && !empty($userName) && $userName !== 'Gudang STI' && $userName !== '-') {
            $licenseEmail = \App\Services\EmployeeResolverService::resolveEmail($userName);
        }

        // EXACT Duplicate Check by asset_no or serial_number
        $existing = null;
        if ($assetNo) {
            $existing = NotebookAsset::where('asset_no', $assetNo)->first();
        }
        if (!$existing && $serial) {
            $existing = NotebookAsset::where('serial_number', $serial)->first();
        }

        if ($existing) {
            $existing->update([
                'serial_number' => $serial ?: $existing->serial_number,
                'device_type' => $deviceType ?: $existing->device_type,
                'brand' => $brand ?: $existing->brand,
                'processor' => $processor ?: $existing->processor,
                'ram' => $ram ?: $existing->ram,
                'storage' => $storage ?: $existing->storage,
                'status' => $status,
                'user_name' => $userName ?: $existing->user_name,
                'vendor_id' => $vendor->id,
                'license_email' => $licenseEmail ?: $existing->license_email,
                'ms_office_type' => $msOfficeType ?: $existing->ms_office_type,
                'box_number' => $boxNumber ?: $existing->box_number,
                'mac_address' => $macAddress ?: $existing->mac_address,
                'activation_date' => $activationDate ?: $existing->activation_date,
                'contract_end_date' => $contractEndDate ?: $existing->contract_end_date,
            ]);
            \App\Services\EmployeeResolverService::syncWhitelistForNotebook($existing);
            return $existing;
        }

        $finalAssetNo = $assetNo ?: $this->getNextAssetNo();
        while (NotebookAsset::where('asset_no', $finalAssetNo)->exists()) {
            $finalAssetNo = $this->getNextAssetNo();
        }

        $created = NotebookAsset::create([
            'asset_no' => $finalAssetNo,
            'serial_number' => $serial,
            'device_type' => $deviceType,
            'brand' => $brand,
            'processor' => $processor,
            'ram' => $ram,
            'storage' => $storage,
            'status' => $status,
            'user_name' => $userName,
            'vendor_id' => $vendor->id,
            'license_email' => $licenseEmail,
            'ms_office_type' => $msOfficeType,
            'box_number' => $boxNumber,
            'mac_address' => $macAddress,
            'activation_date' => $activationDate,
            'contract_end_date' => $contractEndDate,
        ]);

        \App\Services\EmployeeResolverService::syncWhitelistForNotebook($created);

        return $created;
    }
}
