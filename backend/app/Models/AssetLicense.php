<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\MorphTo;

class AssetLicense extends Model
{
    protected $fillable = [
        'license_asset_id',
        'asset_type',
        'asset_id',
        'assigned_date',
        'status',
        'notes',
    ];

    protected $casts = [
        'assigned_date' => 'date',
    ];

    public function license(): BelongsTo
    {
        return $this->belongsTo(LicenseAsset::class, 'license_asset_id');
    }

    public function asset(): MorphTo
    {
        return $this->morphTo();
    }
}
