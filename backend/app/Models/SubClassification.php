<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class SubClassification extends Model
{
    protected $fillable = ['category', 'name', 'description'];

    public function physicalAssets()
    {
        return $this->hasMany(PhysicalAsset::class);
    }

    public function softwareAppAssets()
    {
        return $this->hasMany(SoftwareAppAsset::class);
    }
}
