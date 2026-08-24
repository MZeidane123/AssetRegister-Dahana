<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Cache;
use App\Models\PhysicalAsset;
use App\Models\NotebookAsset;
use App\Models\LicenseAsset;
use App\Models\SoftwareAppAsset;

return new class extends Migration
{
    public function up(): void
    {
        $year = date('Y');

        // 1. PHYSICAL ASSETS
        // Give trashed assets a distinct prefix
        DB::table('physical_assets')
            ->whereNotNull('deleted_at')
            ->update(['asset_no' => DB::raw("CONCAT('TRASH-PHYS-', id)")]);

        // Temporarily prefix active assets to avoid unique collisions
        DB::table('physical_assets')
            ->whereNull('deleted_at')
            ->update(['asset_no' => DB::raw("CONCAT('TEMP-PHYS-', id)")]);

        // Number only active assets sequentially
        $activePhysical = PhysicalAsset::orderBy('id', 'asc')->get();
        $counter = 1;
        foreach ($activePhysical as $p) {
            $seq = str_pad((string)$counter, 3, '0', STR_PAD_LEFT);
            DB::table('physical_assets')->where('id', $p->id)->update([
                'asset_no' => "C-Physical-{$year}-{$seq}"
            ]);
            $counter++;
        }

        // 2. NOTEBOOK ASSETS
        DB::table('notebook_assets')
            ->whereNotNull('deleted_at')
            ->update(['asset_no' => DB::raw("CONCAT('TRASH-NB-', id)")]);

        DB::table('notebook_assets')
            ->whereNull('deleted_at')
            ->update(['asset_no' => DB::raw("CONCAT('TEMP-NB-', id)")]);

        $activeNotebooks = NotebookAsset::orderBy('id', 'asc')->get();
        $counter = 1;
        foreach ($activeNotebooks as $n) {
            $seq = str_pad((string)$counter, 3, '0', STR_PAD_LEFT);
            DB::table('notebook_assets')->where('id', $n->id)->update([
                'asset_no' => "C-Notebook-{$year}-{$seq}"
            ]);
            $counter++;
        }

        // 3. LICENSE ASSETS
        DB::table('license_assets')
            ->whereNotNull('deleted_at')
            ->update(['asset_no' => DB::raw("CONCAT('TRASH-LIC-', id)")]);

        DB::table('license_assets')
            ->whereNull('deleted_at')
            ->update(['asset_no' => DB::raw("CONCAT('TEMP-LIC-', id)")]);

        $activeLicenses = LicenseAsset::orderBy('id', 'asc')->get();
        $counter = 1;
        foreach ($activeLicenses as $l) {
            $seq = str_pad((string)$counter, 3, '0', STR_PAD_LEFT);
            DB::table('license_assets')->where('id', $l->id)->update([
                'asset_no' => "C-License-{$year}-{$seq}"
            ]);
            $counter++;
        }

        // 4. SOFTWARE APP ASSETS
        DB::table('software_app_assets')
            ->whereNotNull('deleted_at')
            ->update(['asset_no' => DB::raw("CONCAT('TRASH-SW-', id)")]);

        DB::table('software_app_assets')
            ->whereNull('deleted_at')
            ->update(['asset_no' => DB::raw("CONCAT('TEMP-SW-', id)")]);

        $activeSoftware = SoftwareAppAsset::orderBy('id', 'asc')->get();
        $counter = 1;
        foreach ($activeSoftware as $s) {
            $seq = str_pad((string)$counter, 3, '0', STR_PAD_LEFT);
            DB::table('software_app_assets')->where('id', $s->id)->update([
                'asset_no' => "C-Software-{$year}-{$seq}"
            ]);
            $counter++;
        }

        // Clear dashboard cache
        Cache::forget('dashboard_stats_data');
    }

    public function down(): void
    {
        // Forward cleanup
    }
};
