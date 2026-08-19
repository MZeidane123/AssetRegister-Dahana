<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class MaintenanceSchedule extends Model
{
    use SoftDeletes;

    protected $fillable = [
        'asset_type',
        'asset_id',
        'maintenance_type',
        'description',
        'scheduled_date',
        'completed_date',
        'status',
        'assigned_to',
    ];

    protected $casts = [
        'scheduled_date' => 'date',
        'completed_date' => 'date',
    ];

    public function asset()
    {
        return $this->morphTo();
    }
}
