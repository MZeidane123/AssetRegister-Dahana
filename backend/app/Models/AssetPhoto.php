<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Storage;

class AssetPhoto extends Model
{
    protected $fillable = [
        'asset_type',
        'asset_id',
        'device_type',
        'file_path',
        'file_name',
        'mime_type',
    ];

    protected $appends = ['url'];

    /**
     * Get the full URL to the photo file.
     */
    public function getUrlAttribute(): ?string
    {
        if (!$this->file_path) {
            return null;
        }

        $diskName = env('MEDIA_DISK', 'public');
        if ($diskName === 'minio') {
            try {
                $bucket = config('filesystems.disks.minio.bucket', 'asset-documents');
                return "http://localhost:9000/{$bucket}/{$this->file_path}";
            } catch (\Exception $e) {
                // fallback below
            }
        }

        try {
            return Storage::disk('public')->url($this->file_path);
        } catch (\Exception $e) {
            return null;
        }
    }

    /* ── Scopes ────────────────────────────────────────── */

    /**
     * Photos for a specific device type (bulk).
     */
    public function scopeForDeviceType($query, string $assetType, string $deviceType)
    {
        return $query->where('asset_type', $assetType)
                     ->whereNull('asset_id')
                     ->where('device_type', $deviceType);
    }

    /**
     * Photos for a specific asset item.
     */
    public function scopeForAssetItem($query, string $assetType, int $assetId)
    {
        return $query->where('asset_type', $assetType)
                     ->where('asset_id', $assetId);
    }

    /**
     * Alias for scopeForAssetItem.
     */
    public function scopeForAsset($query, string $assetType, int $assetId)
    {
        return $query->where('asset_type', $assetType)
                     ->where('asset_id', $assetId);
    }

    /**
     * Resolve the best photo for a notebook: per-item first, then per-device-type.
     */
    public static function resolveForNotebook(int $assetId, string $deviceType): ?self
    {
        // 1. Try per-item photo
        $itemPhoto = static::forAssetItem('notebook', $assetId)->latest()->first();
        if ($itemPhoto) {
            return $itemPhoto;
        }

        // 2. Fallback to device-type photo
        return static::forDeviceType('notebook', $deviceType)->latest()->first();
    }
}
