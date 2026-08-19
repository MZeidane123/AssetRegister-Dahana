<?php

namespace App\Enums;

enum RiskLevel: string
{
    case Low = 'Low';
    case Medium = 'Medium';
    case High = 'High';

    public function label(): string
    {
        return match ($this) {
            self::Low => 'Rendah',
            self::Medium => 'Sedang',
            self::High => 'Tinggi',
        };
    }
}
