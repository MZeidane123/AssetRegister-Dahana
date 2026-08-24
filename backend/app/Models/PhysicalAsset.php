<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\MorphMany;
use Spatie\Activitylog\Traits\LogsActivity;
use Spatie\Activitylog\LogOptions;
use App\Models\VirtualMachine;

class PhysicalAsset extends Model
{
    use SoftDeletes, LogsActivity;

    protected $fillable = [
        'asset_name',
        'sub_classification_id',
        'operating_system',
        'os_version',
        'activation_key',
        'brand_id',
        'model',
        'serial_number',
        'owner',
        'location_id',
        'confidentiality',
        'integrity',
        'availability',
        'risk_level',
        'asset_no',
        'status',
        // Server Specific Fields
        'parent_id',
        'is_virtual',
        'hostname',
        'management_ip',
        'ip_public',
        'port',
        'ip_dist',
        'is_checklist',
        'status_backup_config',
        'status_banner',
        'datasheet_url',
        'po_number',
        'app_web_type',
        'app_db_type',
        'admin_user',
        'admin_password',
    ];

    protected $casts = [
        'confidentiality' => 'integer',
        'integrity' => 'integer',
        'availability' => 'integer',
        'is_virtual' => 'boolean',
        'is_checklist' => 'boolean',
    ];

    protected $appends = ['photo_url'];

    public function userHistories(): HasMany
    {
        return $this->hasMany(PhysicalUserHistory::class);
    }

    public function subClassification(): BelongsTo
    {
        return $this->belongsTo(SubClassification::class);
    }

    public function brand(): BelongsTo
    {
        return $this->belongsTo(Brand::class);
    }

    public function location(): BelongsTo
    {
        return $this->belongsTo(Location::class);
    }

    public function parent(): BelongsTo
    {
        return $this->belongsTo(PhysicalAsset::class, 'parent_id');
    }

    public function children(): HasMany
    {
        return $this->hasMany(PhysicalAsset::class, 'parent_id');
    }

    public function maintenanceSchedules(): HasMany
    {
        return $this->hasMany(MaintenanceSchedule::class, 'asset_id')
            ->where('asset_type', 'PhysicalAsset');
    }

    public function virtualMachines(): HasMany
    {
        return $this->hasMany(VirtualMachine::class, 'host_asset_id');
    }

    public function maintenanceLogs(): HasMany
    {
        return $this->hasMany(MaintenanceLog::class, 'asset_id')
            ->where('asset_type', 'PhysicalAsset');
    }

    public function disposalChecklists(): HasMany
    {
        return $this->hasMany(DisposalChecklist::class, 'asset_id')
            ->where('asset_type', 'PhysicalAsset');
    }

    /**
     * Photos specifically assigned to this physical asset item.
     */
    public function photos(): HasMany
    {
        return $this->hasMany(AssetPhoto::class, 'asset_id')
                    ->where('asset_type', 'physical');
    }

    /**
     * Get the latest photo URL for this physical asset.
     */
    public function getPhotoUrlAttribute(): ?string
    {
        if ($this->relationLoaded('photos')) {
            return $this->photos->sortByDesc('created_at')->first()?->url;
        }
        $photo = AssetPhoto::forAssetItem('physical', $this->id)->latest()->first();
        return $photo?->url;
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
            ->useLogName('physical-asset');
    }
}
