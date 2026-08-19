<?php

namespace App\Imports;

use App\Models\NotebookAsset;
use App\Models\Vendor;
use Carbon\Carbon;
use Maatwebsite\Excel\Concerns\ToModel;
use Maatwebsite\Excel\Concerns\WithStartRow;

class NotebookAssetImport implements ToModel, WithStartRow
{
    private $nextSeqNum = null;
    private $headerPassed = false;

    public function startRow(): int
    {
        return 1;
    }

    private function getNextAssetNo()
    {
        if ($this->nextSeqNum === null) {
            $lastAsset = NotebookAsset::whereNotNull('asset_no')
                ->orderByDesc('id')
                ->value('asset_no');

            if ($lastAsset && preg_match('/(\d+)$/', $lastAsset, $matches)) {
                $this->nextSeqNum = (int) $matches[1] + 1;
            } else {
                $this->nextSeqNum = 1;
            }
        } else {
            $this->nextSeqNum++;
        }

        return 'NB' . str_pad((string) $this->nextSeqNum, 8, '0', STR_PAD_LEFT);
    }

    private function parseIndonesianDate($dateStr)
    {
        if (empty($dateStr) || trim((string)$dateStr) === '-') {
            return null;
        }

        if (is_numeric($dateStr)) {
            try {
                return Carbon::instance(\PhpOffice\PhpSpreadsheet\Shared\Date::excelToDateTimeObject($dateStr));
            } catch (\Exception $e) {
                // fallback
            }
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
            if (strtoupper($r0) === 'NO' || strtoupper($r0) === 'NO.') {
                $this->headerPassed = true;
            }
            return null;
        }

        // Data processing after header is passed
        // row[0]: NO
        // row[1]: TIPE PERANGKAT
        // row[2]: JENIS MS OFFICE
        // row[3]: EMAIL LISENSI
        // row[4]: NOMOR ASET
        // row[5]: SERIAL NUMBER
        // row[6]: NOMOR KERDUS
        // row[7]: USER
        // row[8]: TANGGAL LAYANAN AKTIVASI
        // row[9]: MAC ADDRESS
        // row[10]: VENDOR (opsional, or default to PINS)

        // If 'Tipe Perangkat' and 'Nomor Aset' are empty, skip
        if (empty($row[1]) && empty($row[4])) {
            return null;
        }

        $deviceType = !empty($row[1]) ? trim((string)$row[1]) : 'Notebook';
        $msOfficeType = !empty($row[2]) ? trim((string)$row[2]) : null;
        $licenseEmail = !empty($row[3]) ? trim((string)$row[3]) : null;
        $assetNo = !empty($row[4]) && trim((string)$row[4]) !== '-' ? trim((string)$row[4]) : null;
        
        $rawSerial = !empty($row[5]) ? trim((string)$row[5]) : null;
        $placeholders = ['-', 'n/a', 'na', 'none', 'kosong', 'tba'];
        $serial = null;
        if ($rawSerial && !in_array(strtolower($rawSerial), $placeholders)) {
            $serial = $rawSerial;
        }

        $boxNumber = !empty($row[6]) ? trim((string)$row[6]) : null;
        $userName = !empty($row[7]) ? trim((string)$row[7]) : null;
        $activationDate = isset($row[8]) ? $this->parseIndonesianDate($row[8]) : null;
        $macAddress = !empty($row[9]) ? trim((string)$row[9]) : null;

        $vendorName = !empty($row[10]) && trim((string)$row[10]) !== '-' ? trim((string)$row[10]) : 'PINS / Dahana Vendor';
        $vendor = Vendor::firstOrCreate(['name' => $vendorName]);

        $contractEndDate = $activationDate ? (clone $activationDate)->addYears(3) : null;

        // EXACT case-sensitive Duplicate Check by asset_no or serial_number
        $existing = null;
        if ($assetNo) {
            $potentials = NotebookAsset::where('asset_no', $assetNo)->get();
            foreach ($potentials as $pot) {
                if ($pot->asset_no === $assetNo) {
                    $existing = $pot;
                    break;
                }
            }
        }
        if (!$existing && $serial) {
            $potentials = NotebookAsset::where('serial_number', $serial)->get();
            foreach ($potentials as $pot) {
                if ($pot->serial_number === $serial) {
                    $existing = $pot;
                    break;
                }
            }
        }

        if ($existing) {
            $existing->update([
                'serial_number' => $serial ?: $existing->serial_number,
                'device_type' => $deviceType ?: $existing->device_type,
                'status' => 'Active',
                'user_name' => $userName ?: $existing->user_name,
                'vendor_id' => $vendor->id,
                'license_email' => $licenseEmail ?: $existing->license_email,
                'ms_office_type' => $msOfficeType ?: $existing->ms_office_type,
                'box_number' => $boxNumber ?: $existing->box_number,
                'mac_address' => $macAddress ?: $existing->mac_address,
                'activation_date' => $activationDate ?: $existing->activation_date,
                'contract_end_date' => $contractEndDate ?: $existing->contract_end_date,
            ]);
            return $existing;
        }

        if (!$assetNo) {
            $assetNo = $this->getNextAssetNo();
            while (NotebookAsset::where('asset_no', $assetNo)->exists()) {
                $assetNo = $this->getNextAssetNo();
            }
        }

        return new NotebookAsset([
            'asset_no' => $assetNo,
            'serial_number' => $serial,
            'device_type' => $deviceType,
            'status' => 'Active',
            'user_name' => $userName,
            'vendor_id' => $vendor->id,
            'license_email' => $licenseEmail,
            'ms_office_type' => $msOfficeType,
            'box_number' => $boxNumber,
            'mac_address' => $macAddress,
            'activation_date' => $activationDate,
            'contract_end_date' => $contractEndDate,
        ]);
    }
}
