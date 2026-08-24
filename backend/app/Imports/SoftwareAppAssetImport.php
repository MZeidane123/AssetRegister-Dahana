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
    private $headerPassed = false;
    private $headerMap = [];

    public function startRow(): int
    {
        return 1;
    }

    private function getNextAssetNo()
    {
        $lastAsset = SoftwareAppAsset::whereNotNull('asset_no')
            ->orderByDesc('id')
            ->value('asset_no');

        if ($lastAsset && preg_match('/(\d+)$/', $lastAsset, $matches)) {
            $nextSeqNum = (int) $matches[1] + 1;
        } else {
            $nextSeqNum = 1;
        }

        return 'SW' . str_pad((string) $nextSeqNum, 8, '0', STR_PAD_LEFT);
    }

    private function parseIndonesianDate($dateStr)
    {
        if (empty($dateStr)) {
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
            if (strtoupper($r0) === 'NO' || strtoupper($r0) === 'NO.' || str_contains(strtoupper($r0), 'NO')) {
                $this->headerPassed = true;
                foreach ($row as $colIdx => $colVal) {
                    $clean = strtolower(trim((string)$colVal));
                    if (str_contains($clean, 'nama') || str_contains($clean, 'sistem') || str_contains($clean, 'aplikasi') || str_contains($clean, 'asset name')) $this->headerMap['asset_name'] = $colIdx;
                    elseif (str_contains($clean, 'ip') || str_contains($clean, 'endpoint') || str_contains($clean, 'url')) $this->headerMap['ip_address'] = $colIdx;
                    elseif (str_contains($clean, 'klasifikasi') || str_contains($clean, 'kategori')) $this->headerMap['sub_classification'] = $colIdx;
                    elseif (str_contains($clean, 'owner') || str_contains($clean, 'pengelola')) $this->headerMap['owner'] = $colIdx;
                    elseif (str_contains($clean, 'bpo')) $this->headerMap['bpo'] = $colIdx;
                    elseif (str_contains($clean, 'lokasi') || str_contains($clean, 'hosting') || str_contains($clean, 'server')) $this->headerMap['location'] = $colIdx;
                    elseif (str_contains($clean, 'tech') || str_contains($clean, 'framework') || str_contains($clean, 'stack')) $this->headerMap['tech_stack'] = $colIdx;
                    elseif (str_contains($clean, 'confidentiality') || str_contains($clean, 'kerahasiaan')) $this->headerMap['confidentiality'] = $colIdx;
                    elseif (str_contains($clean, 'integrity') || str_contains($clean, 'keutuhan')) $this->headerMap['integrity'] = $colIdx;
                    elseif (str_contains($clean, 'availability') || str_contains($clean, 'ketersediaan')) $this->headerMap['availability'] = $colIdx;
                    elseif (str_contains($clean, 'update') || str_contains($clean, 'terakhir')) $this->headerMap['last_update'] = $colIdx;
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

        $assetName = $getVal('asset_name', 1);
        if (!$assetName) {
            return null;
        }

        $rawIp = $getVal('ip_address', 2);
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
            } else {
                $ip = $cleaned;
            }
        }

        $subName = $getVal('sub_classification', 3) ?: 'Business Application';
        $subClassification = SubClassification::firstOrCreate(
            ['category' => 'Software', 'name' => $subName],
            ['description' => 'Subklasifikasi Software & Aplikasi']
        );

        $owner = $getVal('owner', 4) ?: 'Sistem Teknologi Informasi';
        $locName = $getVal('location', 5) ?: 'DC Subang';
        $location = Location::firstOrCreate(['name' => $locName]);

        $confRaw = $getVal('confidentiality', 6);
        $conf = is_numeric($confRaw) ? (int)$confRaw : 3;

        $integRaw = $getVal('integrity', 7);
        $integ = is_numeric($integRaw) ? (int)$integRaw : 3;

        $availRaw = $getVal('availability', 8);
        $avail = is_numeric($availRaw) ? (int)$availRaw : 3;

        $status = $getVal('status') ?: 'Active';

        $rawUpdate = $getVal('last_update');
        $lastUpdate = $rawUpdate ? $this->parseIndonesianDate($rawUpdate) : Carbon::parse('2026-01-20');

        $bpo = $getVal('bpo') ?: 'Sistem Teknologi Informasi';
        $techStack = $getVal('tech_stack') ?: (str_contains(strtolower($assetName), 'sap') ? 'SAP ERP, HANA Database' : 'Web Application, Database');

        $rawAssetNo = $getVal('asset_no');

        // EXACT Duplicate Check by asset_no or asset_name
        $existing = null;
        if ($rawAssetNo) {
            $existing = SoftwareAppAsset::where('asset_no', $rawAssetNo)->first();
        }
        if (!$existing && $assetName) {
            $existing = SoftwareAppAsset::where('asset_name', $assetName)->first();
        }

        if ($existing) {
            $existing->update([
                'asset_name' => $assetName ?: $existing->asset_name,
                'ip_address' => $ip ?: $existing->ip_address,
                'sub_classification_id' => $subClassification->id,
                'owner' => $owner ?: $existing->owner,
                'location_id' => $location->id,
                'confidentiality' => $conf,
                'integrity' => $integ,
                'availability' => $avail,
                'asset_status' => $status,
                'last_update' => $lastUpdate ?: $existing->last_update,
                'bpo' => $bpo ?: $existing->bpo,
                'tech_stack' => $techStack ?: $existing->tech_stack,
            ]);
            return $existing;
        }

        $finalAssetNo = $rawAssetNo ?: $this->getNextAssetNo();
        while (SoftwareAppAsset::where('asset_no', $finalAssetNo)->exists()) {
            $finalAssetNo = $this->getNextAssetNo();
        }

        return SoftwareAppAsset::create([
            'asset_no' => $finalAssetNo,
            'asset_name' => $assetName,
            'ip_address' => $ip,
            'sub_classification_id' => $subClassification->id,
            'owner' => $owner,
            'location_id' => $location->id,
            'confidentiality' => $conf,
            'integrity' => $integ,
            'availability' => $avail,
            'asset_status' => $status,
            'last_update' => $lastUpdate,
            'bpo' => $bpo,
            'tech_stack' => $techStack,
        ]);
    }
}
