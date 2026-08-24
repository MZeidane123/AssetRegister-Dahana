<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;
use App\Models\NotebookAsset;

return new class extends Migration
{
    public function up(): void
    {
        // 1. Temporarily clear/prefix existing asset_no to avoid unique constraint collisions
        DB::table('notebook_assets')->update([
            'asset_no' => DB::raw("CONCAT('TEMP-NB-', id)")
        ]);

        // 2. Standardize all notebook assets asset_no in order of id
        $assets = NotebookAsset::withTrashed()->orderBy('id', 'asc')->get();
        $counter = 1;
        $year = date('Y');

        foreach ($assets as $asset) {
            $seq = str_pad((string)$counter, 3, '0', STR_PAD_LEFT);
            $standardNo = "C-Notebook-{$year}-{$seq}";

            DB::table('notebook_assets')
                ->where('id', $asset->id)
                ->update(['asset_no' => $standardNo]);

            $counter++;
        }
    }

    public function down(): void
    {
        // No-op rollback
    }
};
