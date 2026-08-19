<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('physical_assets', function (Blueprint $table) {
            $table->string('os_version')->nullable()->after('operating_system');
            $table->string('activation_key')->nullable()->after('os_version');
        });

        Schema::table('maintenance_logs', function (Blueprint $table) {
            $table->integer('cpu_usage')->nullable()->after('notes');
            $table->integer('ram_usage')->nullable()->after('cpu_usage');
            $table->integer('storage_usage')->nullable()->after('ram_usage');
            $table->string('patching_status')->nullable()->after('storage_usage');
        });
    }

    public function down(): void
    {
        Schema::table('physical_assets', function (Blueprint $table) {
            $table->dropColumn(['os_version', 'activation_key']);
        });

        Schema::table('maintenance_logs', function (Blueprint $table) {
            $table->dropColumn(['cpu_usage', 'ram_usage', 'storage_usage', 'patching_status']);
        });
    }
};
