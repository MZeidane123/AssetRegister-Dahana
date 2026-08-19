<?php

namespace App\Services;

use App\Models\AssetHistory;
use App\Models\NotebookAsset;
use App\Models\PhysicalAsset;
use Illuminate\Database\Eloquent\Collection;

class AssetHistoryService
{
    public function getHistories(string $assetType, int $assetId): Collection
    {
        $modelClass = match ($assetType) {
            'notebook'           => NotebookAsset::class,
            'physical', 'server' => PhysicalAsset::class,
            default              => null,
        };

        if (!$modelClass) {
            abort(400, 'Invalid asset type');
        }

        return AssetHistory::with('user:id,name')
            ->where('assetable_type', $modelClass)
            ->where('assetable_id', $assetId)
            ->orderBy('date', 'desc')
            ->orderBy('created_at', 'desc')
            ->get();
    }

    public function recordHistory(array $validated): AssetHistory
    {
        $modelClass = match ($validated['asset_type']) {
            'notebook'           => NotebookAsset::class,
            'physical', 'server' => PhysicalAsset::class,
            default              => null,
        };

        if (!$modelClass) {
            throw new \InvalidArgumentException('Invalid asset type');
        }

        return AssetHistory::create([
            'assetable_type'   => $modelClass,
            'assetable_id'     => $validated['asset_id'],
            'user_id'          => $validated['user_id'] ?? null,
            'action'           => $validated['action'],
            'date'             => $validated['date'],
            'condition_before' => $validated['condition_before'] ?? null,
            'condition_after'  => $validated['condition_after'] ?? null,
            'notes'            => $validated['notes'] ?? null,
        ]);
    }
}
