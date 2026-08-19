<?php

namespace App\Enums;

enum LicenseStatus: string
{
    case Active = 'Aktif';
    case Expiring = 'Akan Habis';
    case Expired = 'Kedaluwarsa';
    case Nonaktif = 'Nonaktif';
}
