<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class MaintenanceLog extends Model
{
    protected $fillable = [
        'asset_type',
        'asset_id',
        'action',
        'notes',
        'cpu_usage',
        'ram_usage',
        'storage_usage',
        'patching_status',
        'performed_date',
        'performed_by',
    ];

    protected $casts = [
        'performed_date' => 'date',
    ];

    public function asset()
    {
        return $this->morphTo();
    }
}
