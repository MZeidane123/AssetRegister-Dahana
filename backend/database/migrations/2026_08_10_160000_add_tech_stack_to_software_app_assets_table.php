<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('software_app_assets', function (Blueprint $table) {
            $table->string('tech_stack')->nullable()->after('bpo');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('software_app_assets', function (Blueprint $table) {
            $table->dropColumn('tech_stack');
        });
    }
};
