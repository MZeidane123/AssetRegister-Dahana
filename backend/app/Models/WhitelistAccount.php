<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\MorphTo;

class WhitelistAccount extends Model
{
    protected $fillable = [
        'asset_type',
        'asset_id',
        'account_type',
        'account_name',
        'notes',
        'is_active',
    ];

    protected $casts = [
        'is_active' => 'boolean',
    ];

    public function asset(): MorphTo
    {
        return $this->morphTo();
    }
}
