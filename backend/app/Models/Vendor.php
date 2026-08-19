<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Vendor extends Model
{
    protected $fillable = ['name'];

    public function licenseAssets()
    {
        return $this->hasMany(LicenseAsset::class);
    }

    public function notebookAssets()
    {
        return $this->hasMany(NotebookAsset::class);
    }
}
