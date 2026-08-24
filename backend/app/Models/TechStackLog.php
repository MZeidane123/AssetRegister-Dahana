<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class TechStackLog extends Model
{
    protected $fillable = [
        'software_app_asset_id',
        'version_tag',
        'category_type',
        'description',
        'changed_by',
        'action',
        'old_value',
        'new_value',
    ];

    protected $casts = [
        'old_value' => 'array',
        'new_value' => 'array',
    ];

    public function softwareAppAsset(): BelongsTo
    {
        return $this->belongsTo(SoftwareAppAsset::class);
    }
}
