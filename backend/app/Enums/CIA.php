<?php

namespace App\Enums;

enum CIA: int
{
    case Low = 1;      // Tidak Signifikan / Terbuka
    case Medium = 2;   // Signifikan / Rahasia
    case High = 3;     // Sangat Signifikan / Sangat Rahasia

    public function label(): string
    {
        return match ($this) {
            self::Low => 'Tidak Signifikan',
            self::Medium => 'Signifikan',
            self::High => 'Sangat Signifikan',
        };
    }
}
