<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class PhysicalUserHistory extends Model
{
    protected $fillable = [
        'physical_asset_id',
        'from_owner',
        'to_owner',
        'transfer_date',
        'remarks',
    ];

    protected $casts = [
        'transfer_date' => 'datetime',
    ];

    public function physicalAsset()
    {
        return $this->belongsTo(PhysicalAsset::class);
    }
}
