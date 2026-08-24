<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        if (!Schema::hasColumn('license_assets', 'asset_no')) {
            Schema::table('license_assets', function (Blueprint $table) {
                $table->string('asset_no')->nullable()->after('id')->index();
            });
        }

        // Populate asset_no for existing license assets
        $licenses = DB::table('license_assets')->orderBy('id', 'asc')->get();
        $counter = 1;
        foreach ($licenses as $license) {
            $seq = str_pad((string)$counter, 3, '0', STR_PAD_LEFT);
            $assetNo = "C-License-2026-{$seq}";

            // If license_number was previously auto-filled with C-License-*, clear license_number
            $licNum = $license->license_number;
            if (str_starts_with($licNum ?? '', 'C-License-')) {
                $licNum = null;
            }

            DB::table('license_assets')
                ->where('id', $license->id)
                ->update([
                    'asset_no'       => $assetNo,
                    'license_number' => $licNum,
                ]);

            $counter++;
        }
    }

    public function down(): void
    {
        if (Schema::hasColumn('license_assets', 'asset_no')) {
            Schema::table('license_assets', function (Blueprint $table) {
                $table->dropColumn('asset_no');
            });
        }
    }
};
