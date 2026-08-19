<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Employee extends Model
{
    protected $fillable = [
        'nip',
        'nik',
        'name',
        'departement',
        'divisi',
        'unit',
        'job_position',
        'rank',
        'struktural',
        'eselon_name',
        'grade_name',
        'email',
        'phone',
        'last_education',
        'major',
        'province',
        'gender',
        'tempat_lahir',
        'tanggal_lahir',
        'last_updated',
    ];
}
