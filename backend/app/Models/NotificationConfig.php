<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class NotificationConfig extends Model
{
    protected $fillable = ['key', 'label', 'value', 'is_active'];

    protected $casts = [
        'value' => 'integer',
        'is_active' => 'boolean',
    ];

    public static function getValue(string $key, int $default = 30): int
    {
        $config = static::where('key', $key)->where('is_active', true)->first();

        return $config ? $config->value : $default;
    }
}
