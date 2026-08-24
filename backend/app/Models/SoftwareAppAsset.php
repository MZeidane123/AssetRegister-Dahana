<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\MorphMany;
use Spatie\Activitylog\Traits\LogsActivity;
use Spatie\Activitylog\LogOptions;

class SoftwareAppAsset extends Model
{
    use SoftDeletes, LogsActivity;

    protected $fillable = [
        'asset_name',
        'ip_address',
        'sub_classification_id',
        'owner',
        'location_id',
        'confidentiality',
        'integrity',
        'availability',
        'value',
        'asset_status',
        'asset_no',
        'last_update',
        'bpo',
    ];

    protected $casts = [
        'confidentiality' => 'integer',
        'integrity' => 'integer',
        'availability' => 'integer',
        'value' => 'decimal:2',
        'last_update' => 'date',
    ];

    public function subClassification(): BelongsTo
    {
        return $this->belongsTo(SubClassification::class);
    }

    public function location(): BelongsTo
    {
        return $this->belongsTo(Location::class);
    }

    public function maintenanceLogs(): HasMany
    {
        return $this->hasMany(MaintenanceLog::class, 'asset_id')
            ->where('asset_type', 'SoftwareAppAsset');
    }

    public function techStackLogs(): HasMany
    {
        return $this->hasMany(TechStackLog::class, 'software_app_asset_id')
            ->orderBy('id', 'desc');
    }

    public function techStacks(): HasMany
    {
        return $this->hasMany(SoftwareTechStack::class, 'software_app_asset_id')
            ->orderBy('category_type');
    }

    public function licenses(): MorphMany
    {
        return $this->morphMany(AssetLicense::class, 'asset');
    }

    public function whitelistAccounts(): MorphMany
    {
        return $this->morphMany(WhitelistAccount::class, 'asset');
    }

    public function histories(): MorphMany
    {
        return $this->morphMany(AssetHistory::class, 'assetable');
    }

    public function getActivitylogOptions(): LogOptions
    {
        return LogOptions::defaults()
            ->logAll()
            ->logOnlyDirty()
            ->dontSubmitEmptyLogs()
            ->useLogName('software-app-asset');
    }
}

