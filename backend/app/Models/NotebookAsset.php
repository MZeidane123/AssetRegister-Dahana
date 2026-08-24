<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\MorphMany;
use Spatie\Activitylog\Traits\LogsActivity;
use Spatie\Activitylog\LogOptions;

class NotebookAsset extends Model
{
    use SoftDeletes, LogsActivity;

    protected $fillable = [
        'device_type',
        'brand',
        'processor',
        'ram',
        'storage',
        'ms_office_type',
        'license_email',
        'asset_no',
        'serial_number',
        'box_number',
        'user_name',
        'activation_date',
        'mac_address',
        'vendor_id',
        'contract_end_date',
        'status',
    ];

    protected $casts = [
        'activation_date' => 'date',
        'contract_end_date' => 'date',
    ];

    protected $appends = ['photo_url'];

    public function vendor(): BelongsTo
    {
        return $this->belongsTo(Vendor::class);
    }

    /**
     * Photos specifically assigned to this notebook item.
     */
    public function photos(): HasMany
    {
        return $this->hasMany(AssetPhoto::class, 'asset_id')
                    ->where('asset_type', 'notebook');
    }

    /**
     * Resolve the best photo URL: per-item first, then per-device-type fallback.
     */
    public function getPhotoUrlAttribute(): ?string
    {
        if ($this->relationLoaded('photos')) {
            $itemPhoto = $this->photos->sortByDesc('created_at')->first();
            if ($itemPhoto) {
                return $itemPhoto->url;
            }
        }
        $photo = AssetPhoto::resolveForNotebook($this->id, $this->device_type);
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

    public function userHistories(): HasMany
    {
        return $this->hasMany(NotebookUserHistory::class, 'notebook_asset_id')->orderBy('transfer_date', 'desc');
    }

    public function getActivitylogOptions(): LogOptions
    {
        return LogOptions::defaults()
            ->logAll()
            ->logOnlyDirty()
            ->dontSubmitEmptyLogs()
            ->useLogName('notebook-asset');
    }
}
