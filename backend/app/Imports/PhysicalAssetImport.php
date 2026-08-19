<?php

namespace App\Imports;

use App\Models\PhysicalAsset;
use App\Models\SubClassification;
use App\Models\Brand;
use App\Models\Location;
use App\Services\RiskCalculationService;
use Maatwebsite\Excel\Concerns\ToModel;
use Maatwebsite\Excel\Concerns\WithStartRow;

class PhysicalAssetImport implements ToModel, WithStartRow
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
            $lastAsset = PhysicalAsset::whereNotNull('asset_no')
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

        return 'PHYS' . str_pad((string) $this->nextSeqNum, 8, '0', STR_PAD_LEFT);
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
            return null;
        }

        $subName = !empty($row[2]) && trim((string)$row[2]) !== '-' ? trim((string)$row[2]) : 'Peripherals';
        $subClassification = SubClassification::where('category', 'Physical')
            ->where(function($q) use ($subName) {
                $q->where('name', 'like', "%{$subName}%");
            })->first();

        if (!$subClassification) {
            $subClassification = SubClassification::where('category', 'Physical')->where('name', 'Peripherals')->first()
                ?? SubClassification::where('category', 'Physical')->first();
        }

        $os = !empty($row[3]) && trim((string)$row[3]) !== '-' ? trim((string)$row[3]) : null;

        $brandName = !empty($row[4]) && trim((string)$row[4]) !== '-' ? trim((string)$row[4]) : 'Unknown';
        $brand = Brand::firstOrCreate(['name' => $brandName]);

        $model = !empty($row[5]) && trim((string)$row[5]) !== '-' ? trim((string)$row[5]) : null;

        $rawSerial = !empty($row[6]) ? trim((string)$row[6]) : null;
        $placeholders = ['-', 'n/a', 'na', 'none', 'kosong', 'tba'];
        $serial = null;
        if ($rawSerial && !in_array(strtolower($rawSerial), $placeholders)) {
            $serial = $rawSerial;
        }

        $owner = !empty($row[7]) && trim((string)$row[7]) !== '-' ? trim((string)$row[7]) : 'DAHANA';

        $locName = !empty($row[8]) && trim((string)$row[8]) !== '-' ? trim((string)$row[8]) : 'Subang';
        $location = Location::firstOrCreate(['name' => $locName]);

        $conf = isset($row[9]) && is_numeric($row[9]) ? (int)$row[9] : 1;
        $integ = isset($row[10]) && is_numeric($row[10]) ? (int)$row[10] : 1;
        $avail = isset($row[11]) && is_numeric($row[11]) ? (int)$row[11] : 1;

        $risk = RiskCalculationService::calculate($conf, $integ, $avail)->value;

        // EXACT case-sensitive Duplicate Check by serial_number
        $existing = null;
        if ($serial) {
            $potentials = PhysicalAsset::where('serial_number', $serial)->get();
            foreach ($potentials as $pot) {
                if ($pot->serial_number === $serial) {
                    $existing = $pot;
                    break;
                }
            }
        }

        if ($existing) {
            $existing->update([
                'asset_name' => $assetName ?: $existing->asset_name,
                'sub_classification_id' => $subClassification->id,
                'operating_system' => $os ?: $existing->operating_system,
                'brand_id' => $brand->id,
                'model' => $model ?: $existing->model,
                'serial_number' => $serial ?: $existing->serial_number,
                'owner' => $owner ?: $existing->owner,
                'location_id' => $location->id,
                'confidentiality' => $conf,
                'integrity' => $integ,
                'availability' => $avail,
                'risk_level' => $risk,
                'status' => 'Active',
            ]);
            return $existing;
        }

        $assetNo = $this->getNextAssetNo();
        while (PhysicalAsset::where('asset_no', $assetNo)->exists()) {
            $assetNo = $this->getNextAssetNo();
        }

        return new PhysicalAsset([
            'asset_no' => $assetNo,
            'asset_name' => $assetName,
            'sub_classification_id' => $subClassification->id,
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
        ]);
    }
}
