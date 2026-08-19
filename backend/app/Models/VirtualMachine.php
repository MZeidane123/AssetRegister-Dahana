<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class VirtualMachine extends Model
{
    protected $fillable = [
        'host_asset_id',
        'vm_name',
        'cpu_cores',
        'ram_gb',
        'storage_gb',
        'function_description',
        'operating_system',
        'os_version',
        'status',
        'notes',
        'app_web_type',
        'app_db_type',
        'admin_user',
        'admin_password',
    ];

    public function hostAsset(): BelongsTo
    {
        return $this->belongsTo(PhysicalAsset::class, 'host_asset_id');
    }
}
