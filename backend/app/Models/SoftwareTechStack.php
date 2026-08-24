<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class SoftwareTechStack extends Model
{
    protected $fillable = [
        'software_app_asset_id',
        'category_type',
        'tech_name',
        'version',
        'notes',
    ];

    public function softwareAppAsset(): BelongsTo
    {
        return $this->belongsTo(SoftwareAppAsset::class);
    }
}
