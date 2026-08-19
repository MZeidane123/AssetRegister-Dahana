<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Location extends Model
{
    protected $fillable = ['name'];

    public function physicalAssets()
    {
        return $this->hasMany(PhysicalAsset::class);
    }

    public function softwareAppAssets()
    {
        return $this->hasMany(SoftwareAppAsset::class);
    }
}
