<?php

namespace App\Services;

use App\Models\NotebookAsset;
use App\Models\PhysicalAsset;
use App\Models\SoftwareAppAsset;
use App\Models\WhitelistAccount;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Database\Eloquent\Model;

class WhitelistAccountService
{
    public function resolveAsset(string $segment, int $id): Model
    {
        return match ($segment) {
            'notebook-assets'   => NotebookAsset::findOrFail($id),
            'physical-assets',
            'server-assets'     => PhysicalAsset::findOrFail($id),
            'software-app-assets' => SoftwareAppAsset::findOrFail($id),
            default             => abort(404, 'Asset type not found'),
        };
    }

    public function getAccounts(string $segment, int $assetId): Collection
    {
        $asset = $this->resolveAsset($segment, $assetId);
        return $asset->whitelistAccounts()->get();
    }

    public function createAccount(string $segment, int $assetId, array $validated): WhitelistAccount
    {
        $asset = $this->resolveAsset($segment, $assetId);
        return $asset->whitelistAccounts()->create($validated);
    }

    public function updateAccount(string $segment, int $assetId, int $accountId, array $validated): WhitelistAccount
    {
        $asset = $this->resolveAsset($segment, $assetId);
        $account = $asset->whitelistAccounts()->findOrFail($accountId);
        $account->update($validated);
        return $account;
    }

    public function deleteAccount(string $segment, int $assetId, int $accountId): void
    {
        $asset = $this->resolveAsset($segment, $assetId);
        $account = $asset->whitelistAccounts()->findOrFail($accountId);
        $account->delete();
    }
}
