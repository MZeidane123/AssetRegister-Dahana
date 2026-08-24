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
    private $headerPassed = false;
    private $headerMap = [];

    public function startRow(): int
    {
        return 1;
    }

    private function getNextAssetNo()
    {
        return \App\Services\LabelGeneratorService::generateAssetNo('physical');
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
                    if (str_contains($clean, 'nama') || str_contains($clean, 'hostname') || str_contains($clean, 'asset name')) $this->headerMap['asset_name'] = $colIdx;
                    elseif (str_contains($clean, 'klasifikasi') || str_contains($clean, 'kategori')) $this->headerMap['sub_classification'] = $colIdx;
                    elseif (str_contains($clean, 'os') || str_contains($clean, 'operating')) $this->headerMap['operating_system'] = $colIdx;
                    elseif (str_contains($clean, 'brand') || str_contains($clean, 'merek') || str_contains($clean, 'merk')) $this->headerMap['brand'] = $colIdx;
                    elseif (str_contains($clean, 'model')) $this->headerMap['model'] = $colIdx;
                    elseif (str_contains($clean, 'serial') || str_contains($clean, 'service tag') || str_contains($clean, 'sn')) $this->headerMap['serial_number'] = $colIdx;
                    elseif (str_contains($clean, 'owner') || str_contains($clean, 'pemilik')) $this->headerMap['owner'] = $colIdx;
                    elseif (str_contains($clean, 'lokasi') || str_contains($clean, 'location') || str_contains($clean, 'rak')) $this->headerMap['location'] = $colIdx;
                    elseif (str_contains($clean, 'confidentiality') || str_contains($clean, 'kerahasiaan')) $this->headerMap['confidentiality'] = $colIdx;
                    elseif (str_contains($clean, 'integrity') || str_contains($clean, 'keutuhan')) $this->headerMap['integrity'] = $colIdx;
                    elseif (str_contains($clean, 'availability') || str_contains($clean, 'ketersediaan')) $this->headerMap['availability'] = $colIdx;
                    elseif (str_contains($clean, 'management') || str_contains($clean, 'ilo') || str_contains($clean, 'idrac')) $this->headerMap['management_ip'] = $colIdx;
                    elseif (str_contains($clean, 'public') || str_contains($clean, 'publik')) $this->headerMap['ip_public'] = $colIdx;
                    elseif (str_contains($clean, 'port')) $this->headerMap['port'] = $colIdx;
                    elseif (str_contains($clean, 'dist') || str_contains($clean, 'distribution')) $this->headerMap['ip_dist'] = $colIdx;
                    elseif (str_contains($clean, 'virtual') || str_contains($clean, 'vm')) $this->headerMap['is_virtual'] = $colIdx;
                    elseif (str_contains($clean, 'hardening')) $this->headerMap['is_checklist'] = $colIdx;
                    elseif (str_contains($clean, 'backup')) $this->headerMap['status_backup_config'] = $colIdx;
                    elseif (str_contains($clean, 'banner')) $this->headerMap['status_banner'] = $colIdx;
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

        $subName = $getVal('sub_classification', 2) ?: 'Server';
        $subClassification = SubClassification::where('category', 'Physical')
            ->where(function($q) use ($subName) {
                $q->where('name', 'like', "%{$subName}%");
            })->first();

        if (!$subClassification) {
            $subClassification = SubClassification::firstOrCreate(
                ['category' => 'Physical', 'name' => $subName],
                ['description' => 'Subklasifikasi Aset Fisik & Server']
            );
        }

        $os = $getVal('operating_system', 3);
        $brandName = $getVal('brand', 4) ?: 'DELL';
        $brand = Brand::firstOrCreate(['name' => $brandName]);

        $model = $getVal('model', 5);

        $rawSerial = $getVal('serial_number', 6);
        if (!$rawSerial) $rawSerial = $getVal('serial_number', 5);
        $placeholders = ['-', 'n/a', 'na', 'none', 'kosong', 'tba'];
        $serial = null;
        if ($rawSerial && !in_array(strtolower($rawSerial), $placeholders)) {
            $serial = $rawSerial;
        }

        $owner = $getVal('owner', 7) ?: 'DAHANA';
        $locName = $getVal('location', 8) ?: 'SUBANG';
        $location = Location::firstOrCreate(['name' => $locName]);

        $confRaw = $getVal('confidentiality', 9);
        $conf = is_numeric($confRaw) ? (int)$confRaw : 3;

        $integRaw = $getVal('integrity', 10);
        $integ = is_numeric($integRaw) ? (int)$integRaw : 3;

        $availRaw = $getVal('availability', 11);
        $avail = is_numeric($availRaw) ? (int)$availRaw : 3;

        $risk = RiskCalculationService::calculate($conf, $integ, $avail)->value;

        $mgmtIp = $getVal('management_ip');
        $port = $getVal('port');
        $ipDist = $getVal('ip_dist');
        $rawVirtual = strtolower((string)$getVal('is_virtual'));
        $isVirtual = str_contains($rawVirtual, 'ya') || str_contains($rawVirtual, 'vm') || str_contains(strtolower($subName), 'virtual');
        
        $rawHardening = strtolower((string)$getVal('is_checklist'));
        $isChecklist = str_contains($rawHardening, 'ya') || str_contains($rawHardening, 'true') || $rawHardening === '1';

        $backupConfig = $getVal('status_backup_config') ?: 'Active (Daily Backup)';
        $banner = $getVal('status_banner') ?: 'Enabled';
        $status = $getVal('status') ?: 'Active';

        $rawAssetNo = $getVal('asset_no');

        // EXACT Duplicate Check by serial_number or asset_no
        $existing = null;
        if ($rawAssetNo) {
            $existing = PhysicalAsset::where('asset_no', $rawAssetNo)->first();
        }
        if (!$existing && $serial) {
            $existing = PhysicalAsset::where('serial_number', $serial)->first();
        }

        if ($existing) {
            $existing->update([
                'asset_name' => $assetName ?: $existing->asset_name,
                'hostname' => $existing->hostname ?: $assetName,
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
                'status' => $status,
                'management_ip' => $mgmtIp ?: $existing->management_ip,
                'port' => $port ?: $existing->port,
                'ip_dist' => $ipDist ?: $existing->ip_dist,
                'is_virtual' => $isVirtual,
                'is_checklist' => $isChecklist,
                'status_backup_config' => $backupConfig,
                'status_banner' => $banner,
            ]);
            return $existing;
        }

        $finalAssetNo = $rawAssetNo ?: $this->getNextAssetNo();
        while (PhysicalAsset::where('asset_no', $finalAssetNo)->exists()) {
            $finalAssetNo = $this->getNextAssetNo();
        }

        return PhysicalAsset::create([
            'asset_no' => $finalAssetNo,
            'asset_name' => $assetName,
            'hostname' => str_contains(strtolower($subName), 'server') ? $assetName : null,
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
            'status' => $status,
            'management_ip' => $mgmtIp,
            'port' => $port,
            'ip_dist' => $ipDist,
            'is_virtual' => $isVirtual,
            'is_checklist' => $isChecklist,
            'status_backup_config' => $backupConfig,
            'status_banner' => $banner,
        ]);
    }
}
