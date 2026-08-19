<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class NotebookUserHistory extends Model
{
    protected $fillable = [
        'notebook_asset_id',
        'from_user_name',
        'to_user_name',
        'transfer_date',
        'remarks',
    ];

    protected $casts = [
        'transfer_date' => 'datetime',
    ];

    public function notebookAsset()
    {
        return $this->belongsTo(NotebookAsset::class);
    }
}
