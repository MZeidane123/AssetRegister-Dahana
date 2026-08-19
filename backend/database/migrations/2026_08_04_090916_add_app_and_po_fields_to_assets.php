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
        Schema::table('physical_assets', function (Blueprint $table) {
            $table->string('po_number')->nullable()->after('asset_no');
            $table->string('app_web_type')->nullable()->after('operating_system');
            $table->string('app_db_type')->nullable()->after('app_web_type');
            $table->string('admin_user')->nullable()->after('app_db_type');
            $table->text('admin_password')->nullable()->after('admin_user');
        });

        Schema::table('virtual_machines', function (Blueprint $table) {
            $table->string('app_web_type')->nullable()->after('os_version');
            $table->string('app_db_type')->nullable()->after('app_web_type');
            $table->string('admin_user')->nullable()->after('app_db_type');
            $table->text('admin_password')->nullable()->after('admin_user');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('physical_assets', function (Blueprint $table) {
            $table->dropColumn(['po_number', 'app_web_type', 'app_db_type', 'admin_user', 'admin_password']);
        });

        Schema::table('virtual_machines', function (Blueprint $table) {
            $table->dropColumn(['app_web_type', 'app_db_type', 'admin_user', 'admin_password']);
        });
    }
};
