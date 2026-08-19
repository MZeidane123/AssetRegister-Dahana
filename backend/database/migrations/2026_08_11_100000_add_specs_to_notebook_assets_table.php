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
        Schema::table('notebook_assets', function (Blueprint $table) {
            $table->string('brand')->nullable()->after('device_type');
            $table->string('processor')->nullable()->after('brand');
            $table->string('ram')->nullable()->after('processor');
            $table->string('storage')->nullable()->after('ram');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('notebook_assets', function (Blueprint $table) {
            $table->dropColumn(['brand', 'processor', 'ram', 'storage']);
        });
    }
};
