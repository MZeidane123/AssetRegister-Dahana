<?php

namespace App\Imports;

use App\Models\SoftwareAppAsset;
use App\Models\SubClassification;
use App\Models\Location;
use Carbon\Carbon;
use Maatwebsite\Excel\Concerns\ToModel;
use Maatwebsite\Excel\Concerns\WithStartRow;

class SoftwareAppAssetImport implements ToModel, WithStartRow
{
    private $nextSeqNum = null;
    private $headerPassed = false;
    private $lastBpo = 'Sistem Teknologi Informasi'; // default fallback

    public function startRow(): int
    {
        return 1;
    }

    private function getNextAssetNo()
    {
        if ($this->nextSeqNum === null) {
            $lastAsset = SoftwareAppAsset::whereNotNull('asset_no')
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

        return 'SW' . str_pad((string) $this->nextSeqNum, 8, '0', STR_PAD_LEFT);
    }

    private function parseIndonesianDate($dateStr)
    {
        if (empty($dateStr)) {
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
            'desember' => 'december'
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
        $assetName = !empty($row[1]) ? trim((string)$row[1]) : null;
        if (!$assetName) {
            return null; // skip empty rows
        }

        $rawIp = !empty($row[2]) ? trim((string)$row[2]) : null;
        $placeholders = ['-', 'n/a', 'na', 'none', 'kosong', 'tba'];
        $ip = null;
        if ($rawIp && !in_array(strtolower($rawIp), $placeholders)) {
            $cleaned = str_replace(',', '.', $rawIp);
            if (substr_count($cleaned, '.') >= 3) {
                $ip = $cleaned;
            } elseif (preg_match('/^192168(\d{1,3})(\d{1,3})$/', $cleaned, $m)) {
                $ip = "192.168.{$m[1]}.{$m[2]}";
            } elseif (preg_match('/^10(\d{1,3})(\d{1,3})(\d{1,3})$/', $cleaned, $m)) {
                $ip = "10.{$m[1]}.{$m[2]}.{$m[3]}";
            } elseif (preg_match('/^172(\d{1,3})(\d{1,3})(\d{1,3})$/', $cleaned, $m)) {
                $ip = "172.{$m[1]}.{$m[2]}.{$m[3]}";
            } elseif (preg_match('/^(\d{3})(\d{3})(\d{3})(\d{3})$/', $cleaned, $m)) {
                $ip = "{$m[1]}.{$m[2]}.{$m[3]}.{$m[4]}";
            } else {
                $ip = $cleaned;
            }
        }

        $subName = !empty($row[3]) && trim((string)$row[3]) !== '-' ? trim((string)$row[3]) : 'Business Application';
        $subClassification = SubClassification::firstOrCreate(
            ['category' => 'Software', 'name' => $subName],
            ['description' => 'Imported software sub-classification']
        );

        $owner = !empty($row[4]) && trim((string)$row[4]) !== '-' ? trim((string)$row[4]) : 'Sistem Teknologi Informasi';

        $locName = !empty($row[5]) && trim((string)$row[5]) !== '-' ? trim((string)$row[5]) : 'DC Subang';
        $location = Location::firstOrCreate(['name' => $locName]);

        $conf = isset($row[6]) && is_numeric($row[6]) ? (int)$row[6] : 1;
        $integ = isset($row[7]) && is_numeric($row[7]) ? (int)$row[7] : 1;
        $avail = isset($row[8]) && is_numeric($row[8]) ? (int)$row[8] : 1;
        $value = isset($row[9]) && is_numeric($row[9]) ? (float)$row[9] : 0.0;

        $status = !empty($row[10]) ? trim((string)$row[10]) : 'Active';
        $assetNo = !empty($row[11]) && trim((string)$row[11]) !== '-' ? trim((string)$row[11]) : null;
        $lastUpdate = isset($row[12]) ? $this->parseIndonesianDate($row[12]) : null;
        
        $currentBpo = !empty($row[13]) && trim((string)$row[13]) !== '-' ? trim((string)$row[13]) : null;
        if ($currentBpo) {
            $this->lastBpo = $currentBpo;
        }
        $bpo = $this->lastBpo;

        // EXACT case-sensitive Duplicate Check by asset_name
        $existing = null;
        if ($assetNo) {
            $existing = SoftwareAppAsset::where('asset_no', $assetNo)->first();
        }
        if (!$existing && $assetName) {
            // Retrieve all matching (case-insensitive in some DBs) and filter strictly by exact case in PHP
            $potentials = SoftwareAppAsset::where('asset_name', $assetName)->get();
            foreach ($potentials as $pot) {
                if ($pot->asset_name === $assetName) {
                    $existing = $pot;
                    break;
                }
            }
        }

        if ($existing) {
            $existing->update([
                'ip_address' => $ip ?: $existing->ip_address,
                'sub_classification_id' => $subClassification->id,
                'asset_status' => $status ?: $existing->asset_status,
                'owner' => $owner ?: $existing->owner,
                'bpo' => $bpo ?: $existing->bpo,
                'location_id' => $location->id,
                'confidentiality' => $conf,
                'integrity' => $integ,
                'availability' => $avail,
                'value' => $value > 0 ? $value : $existing->value,
                'last_update' => $lastUpdate ?: $existing->last_update,
            ]);
            return $existing;
        }

        if (!$assetNo) {
            $assetNo = $this->getNextAssetNo();
            while (SoftwareAppAsset::where('asset_no', $assetNo)->exists()) {
                $assetNo = $this->getNextAssetNo();
            }
        }

        return new SoftwareAppAsset([
            'asset_no' => $assetNo,
            'asset_name' => $assetName,
            'ip_address' => $ip,
            'sub_classification_id' => $subClassification->id,
            'asset_status' => $status,
            'owner' => $owner,
            'bpo' => $bpo,
            'location_id' => $location->id,
            'confidentiality' => $conf,
            'integrity' => $integ,
            'availability' => $avail,
            'value' => $value,
            'last_update' => $lastUpdate,
        ]);
    }
}
