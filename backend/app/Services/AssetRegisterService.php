<?php

namespace App\Services;

use App\Models\LicenseAsset;
use App\Models\NotebookAsset;
use App\Models\PhysicalAsset;
use App\Models\SoftwareAppAsset;

class AssetRegisterService
{
    public function getUnifiedRegister(string $type = 'all', ?string $search = null, int $page = 1, int $perPage = 20): array
    {
        $results = [];

        if ($type === 'all' || $type === 'physical') {
            $physical = PhysicalAsset::with(['subClassification', 'brand', 'location'])
                ->when($search, fn($q) => $q->where('asset_name', 'ilike', "%{$search}%")
                    ->orWhere('asset_no', 'ilike', "%{$search}%")
                    ->orWhere('serial_number', 'ilike', "%{$search}%"))
                ->latest()->take(50)->get()
                ->map(function ($item) {
                    $isServer = $item->subClassification && stripos($item->subClassification->name, 'Server') !== false;
                    return [
                        'type'           => $isServer ? 'Server' : 'Physical',
                        'id'             => $item->id,
                        'name'           => $item->asset_name,
                        'code'           => $item->asset_no,
                        'serial'         => $item->serial_number,
                        'classification' => $item->subClassification?->name,
                        'brand'          => $item->brand?->name,
                        'location'       => $item->location?->name,
                        'status'         => $item->status,
                        'risk'           => $item->risk_level,
                        'updated_at'     => $item->updated_at,
                    ];
                });
            $results = array_merge($results, $physical->toArray());
        }

        if ($type === 'all' || $type === 'license') {
            $license = LicenseAsset::with(['vendor'])
                ->when($search, fn($q) => $q->where('software_name', 'ilike', "%{$search}%")
                    ->orWhere('asset_no', 'ilike', "%{$search}%")
                    ->orWhere('license_number', 'ilike', "%{$search}%"))
                ->latest()->take(50)->get()
                ->map(fn($item) => [
                    'type'           => 'Lisensi',
                    'id'             => $item->id,
                    'name'           => $item->software_name,
                    'code'           => $item->asset_no,
                    'serial'         => $item->license_number,
                    'classification' => $item->license_type,
                    'brand'          => $item->vendor?->name,
                    'location'       => $item->location,
                    'status'         => $item->status,
                    'risk'           => null,
                    'updated_at'     => $item->updated_at,
                ]);
            $results = array_merge($results, $license->toArray());
        }

        if ($type === 'all' || $type === 'notebook') {
            $notebook = NotebookAsset::with(['vendor'])
                ->when($search, fn($q) => $q->where('device_type', 'ilike', "%{$search}%")
                    ->orWhere('asset_no', 'ilike', "%{$search}%")
                    ->orWhere('serial_number', 'ilike', "%{$search}%")
                    ->orWhere('user_name', 'ilike', "%{$search}%"))
                ->latest()->take(50)->get()
                ->map(fn($item) => [
                    'type'           => 'Notebook',
                    'id'             => $item->id,
                    'name'           => $item->device_type,
                    'code'           => $item->asset_no,
                    'serial'         => $item->serial_number,
                    'classification' => null,
                    'brand'          => $item->vendor?->name,
                    'location'       => $item->user_name,
                    'status'         => $item->status,
                    'risk'           => null,
                    'updated_at'     => $item->updated_at,
                ]);
            $results = array_merge($results, $notebook->toArray());
        }

        if ($type === 'all' || $type === 'software') {
            $software = SoftwareAppAsset::with(['subClassification', 'location'])
                ->when($search, fn($q) => $q->where('asset_name', 'ilike', "%{$search}%")
                    ->orWhere('asset_no', 'ilike', "%{$search}%")
                    ->orWhere('ip_address', 'ilike', "%{$search}%"))
                ->latest()->take(50)->get()
                ->map(fn($item) => [
                    'type'           => 'Software',
                    'id'             => $item->id,
                    'name'           => $item->asset_name,
                    'code'           => $item->asset_no,
                    'serial'         => $item->ip_address,
                    'classification' => $item->subClassification?->name,
                    'brand'          => null,
                    'location'       => $item->location?->name,
                    'status'         => $item->asset_status,
                    'risk'           => $item->asset_status,
                    'updated_at'     => $item->updated_at,
                ]);
            $results = array_merge($results, $software->toArray());
        }

        usort($results, fn($a, $b) => strtotime($b['updated_at']) - strtotime($a['updated_at']));

        $offset = ($page - 1) * $perPage;
        $items = array_slice($results, $offset, $perPage);

        return [
            'data'         => $items,
            'total'        => count($results),
            'per_page'     => $perPage,
            'current_page' => $page,
            'last_page'    => ceil(count($results) / $perPage),
        ];
    }
}
