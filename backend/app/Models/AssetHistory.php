<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class AssetHistory extends Model
{
    protected $fillable = [
        'assetable_type',
        'assetable_id',
        'user_id',
        'action',
        'date',
        'condition_before',
        'condition_after',
        'notes',
    ];

    protected $casts = [
        'date' => 'date',
    ];

    public function assetable()
    {
        return $this->morphTo();
    }

    public function user()
    {
        return $this->belongsTo(User::class);
    }
}
