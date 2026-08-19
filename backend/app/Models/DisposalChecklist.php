<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class DisposalChecklist extends Model
{
    protected $fillable = [
        'asset_type',
        'asset_id',
        'backup_completed',
        'secure_wipe_completed',
        'ga_handover_completed',
        'disposal_date',
        'disposed_by',
        'notes',
    ];

    protected $casts = [
        'backup_completed' => 'boolean',
        'secure_wipe_completed' => 'boolean',
        'ga_handover_completed' => 'boolean',
        'disposal_date' => 'date',
    ];

    public function asset()
    {
        return $this->morphTo();
    }
}
