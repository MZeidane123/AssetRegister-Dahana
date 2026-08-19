<?php

namespace App\Enums;

enum NotebookStatus: string
{
    case Allocated = 'Allocated';
    case PendingReturn = 'PendingReturn';
    case Returned = 'Returned';

    public function label(): string
    {
        return match ($this) {
            self::Allocated => 'Dialokasikan',
            self::PendingReturn => 'Menunggu Pengembalian',
            self::Returned => 'Sudah Dikembalikan',
        };
    }
}
