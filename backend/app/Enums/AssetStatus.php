<?php

namespace App\Enums;

enum AssetStatus: string
{
    case Active = 'Active';
    case Maintenance = 'Maintenance';
    case Disposed = 'Disposed';
    case Decommissioned = 'Decommissioned';
    case Returned = 'Returned';

    public function label(): string
    {
        return match ($this) {
            self::Active => 'Aktif',
            self::Maintenance => 'Dalam Pemeliharaan',
            self::Disposed => 'Dibuang',
            self::Decommissioned => 'Dinonaktifkan',
            self::Returned => 'Dikembalikan',
        };
    }
}
