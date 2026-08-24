<?php

namespace App\Services;

use App\Models\PhysicalAsset;
use App\Models\NotebookAsset;
use App\Models\SoftwareAppAsset;

class LabelGeneratorService
{
    public static function generateAssetNo(string $type, ?string $subType = null, ?string $year = null, ?string $locationCode = null): string
    {
        $typeLabel = match ($type) {
            'server' => 'Server',
            'physical' => 'Physical',
            'notebook' => 'Notebook',
            'software' => 'Software',
            'license' => 'License',
            default => 'Asset',
        };

        if ($subType) {
            $typeLabel = ucfirst(strtolower($subType));
        }

        $yr = $year ?? date('Y');

        $model = match ($type) {
            'notebook' => NotebookAsset::class,
            'software' => SoftwareAppAsset::class,
            'license' => \App\Models\LicenseAsset::class,
            default => PhysicalAsset::class,
        };

        $col = 'asset_no';

        $lastAsset = $model::whereNotNull($col)
            ->where($col, 'like', "C-{$typeLabel}-{$yr}-%")
            ->orderByDesc('id')
            ->value($col);

        if ($lastAsset && preg_match('/-(\d+)$/', $lastAsset, $matches)) {
            $nextNum = (int) $matches[1] + 1;
        } else {
            $nextNum = 1;
        }

        $seq = str_pad((string) $nextNum, 3, '0', STR_PAD_LEFT);

        if ($locationCode) {
            $loc = strtoupper(substr(preg_replace('/[^A-Za-z0-9]/', '', $locationCode), 0, 3));
            return "C-{$typeLabel}-{$yr}-{$loc}-{$seq}";
        }

        return "C-{$typeLabel}-{$yr}-{$seq}";
    }
}
