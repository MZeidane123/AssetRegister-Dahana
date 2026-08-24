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
        // 1. Physical Assets Indexes
        Schema::table('physical_assets', function (Blueprint $table) {
            $table->index('status', 'idx_physical_assets_status');
            $table->index('risk_level', 'idx_physical_assets_risk');
            $table->index('sub_classification_id', 'idx_physical_assets_sub_class');
            $table->index('brand_id', 'idx_physical_assets_brand');
            $table->index('location_id', 'idx_physical_assets_location');
            $table->index('serial_number', 'idx_physical_assets_serial');
            $table->index('parent_id', 'idx_physical_assets_parent');
            $table->index('is_virtual', 'idx_physical_assets_is_virtual');
            $table->index('deleted_at', 'idx_physical_assets_deleted_at');
        });

        // 2. Notebook Assets Indexes
        Schema::table('notebook_assets', function (Blueprint $table) {
            $table->index('status', 'idx_notebook_assets_status');
            $table->index('device_type', 'idx_notebook_assets_device_type');
            $table->index('vendor_id', 'idx_notebook_assets_vendor');
            $table->index('user_name', 'idx_notebook_assets_user_name');
            $table->index('contract_end_date', 'idx_notebook_assets_contract_end');
            $table->index('deleted_at', 'idx_notebook_assets_deleted_at');
        });

        // 3. Software App Assets Indexes
        Schema::table('software_app_assets', function (Blueprint $table) {
            $table->index('asset_status', 'idx_software_assets_status');
            $table->index('sub_classification_id', 'idx_software_assets_sub_class');
            $table->index('location_id', 'idx_software_assets_location');
            $table->index('bpo', 'idx_software_assets_bpo');
            $table->index('deleted_at', 'idx_software_assets_deleted_at');
        });

        // 4. License Assets Indexes
        Schema::table('license_assets', function (Blueprint $table) {
            $table->index('status', 'idx_license_assets_status');
            $table->index('vendor_id', 'idx_license_assets_vendor');
            $table->index('end_date', 'idx_license_assets_end_date');
            $table->index('deleted_at', 'idx_license_assets_deleted_at');
        });

        // 5. Virtual Machines Indexes
        Schema::table('virtual_machines', function (Blueprint $table) {
            $table->index('host_asset_id', 'idx_vms_host_asset');
            $table->index('status', 'idx_vms_status');
        });

        // 6. Maintenance Schedules & Logs Indexes
        Schema::table('maintenance_schedules', function (Blueprint $table) {
            $table->index(['asset_type', 'asset_id'], 'idx_maint_sched_asset');
            $table->index('scheduled_date', 'idx_maint_sched_date');
            $table->index('status', 'idx_maint_sched_status');
        });

        Schema::table('maintenance_logs', function (Blueprint $table) {
            $table->index(['asset_type', 'asset_id'], 'idx_maint_logs_asset');
            $table->index('performed_date', 'idx_maint_logs_date');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('physical_assets', function (Blueprint $table) {
            $table->dropIndex('idx_physical_assets_status');
            $table->dropIndex('idx_physical_assets_risk');
            $table->dropIndex('idx_physical_assets_sub_class');
            $table->dropIndex('idx_physical_assets_brand');
            $table->dropIndex('idx_physical_assets_location');
            $table->dropIndex('idx_physical_assets_serial');
            $table->dropIndex('idx_physical_assets_parent');
            $table->dropIndex('idx_physical_assets_is_virtual');
            $table->dropIndex('idx_physical_assets_deleted_at');
        });

        Schema::table('notebook_assets', function (Blueprint $table) {
            $table->dropIndex('idx_notebook_assets_status');
            $table->dropIndex('idx_notebook_assets_device_type');
            $table->dropIndex('idx_notebook_assets_vendor');
            $table->dropIndex('idx_notebook_assets_user_name');
            $table->dropIndex('idx_notebook_assets_contract_end');
            $table->dropIndex('idx_notebook_assets_deleted_at');
        });

        Schema::table('software_app_assets', function (Blueprint $table) {
            $table->dropIndex('idx_software_assets_status');
            $table->dropIndex('idx_software_assets_sub_class');
            $table->dropIndex('idx_software_assets_location');
            $table->dropIndex('idx_software_assets_bpo');
            $table->dropIndex('idx_software_assets_deleted_at');
        });

        Schema::table('license_assets', function (Blueprint $table) {
            $table->dropIndex('idx_license_assets_status');
            $table->dropIndex('idx_license_assets_vendor');
            $table->dropIndex('idx_license_assets_end_date');
            $table->dropIndex('idx_license_assets_deleted_at');
        });

        Schema::table('virtual_machines', function (Blueprint $table) {
            $table->dropIndex('idx_vms_host_asset');
            $table->dropIndex('idx_vms_status');
        });

        Schema::table('maintenance_schedules', function (Blueprint $table) {
            $table->dropIndex('idx_maint_sched_asset');
            $table->dropIndex('idx_maint_sched_date');
            $table->dropIndex('idx_maint_sched_status');
        });

        Schema::table('maintenance_logs', function (Blueprint $table) {
            $table->dropIndex('idx_maint_logs_asset');
            $table->dropIndex('idx_maint_logs_date');
        });
    }
};
