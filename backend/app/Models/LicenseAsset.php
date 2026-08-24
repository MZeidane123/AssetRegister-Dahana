<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Spatie\Activitylog\Traits\LogsActivity;
use Spatie\Activitylog\LogOptions;

class LicenseAsset extends Model
{
    use SoftDeletes, LogsActivity;

    protected $fillable = [
        'asset_no',
        'software_name',
        'license_type',
        'vendor_id',
        'license_number',
        'seat_count',
        'location',
        'status',
        'start_date',
        'end_date',
    ];

    protected $appends = ['allocated_seats', 'available_seats'];

    protected $casts = [
        'start_date' => 'date',
        'end_date' => 'date',
        'seat_count' => 'integer',
    ];

    public function vendor(): BelongsTo
    {
        return $this->belongsTo(Vendor::class);
    }

    public function assetLicenses(): HasMany
    {
        return $this->hasMany(AssetLicense::class, 'license_asset_id');
    }

    public function getAllocatedSeatsAttribute(): int
    {
        return $this->assetLicenses()->where('status', 'Active')->count();
    }

    public function getAvailableSeatsAttribute(): int
    {
        return max(0, $this->seat_count - $this->allocated_seats);
    }

    public function getActivitylogOptions(): LogOptions
    {
        return LogOptions::defaults()
            ->logAll()
            ->logOnlyDirty()
            ->dontSubmitEmptyLogs()
            ->useLogName('license-asset');
    }
}
