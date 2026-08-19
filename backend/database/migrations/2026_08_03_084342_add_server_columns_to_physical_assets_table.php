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
            $table->unsignedBigInteger('parent_id')->nullable()->after('id');
            $table->boolean('is_virtual')->default(false)->after('parent_id');
            $table->string('hostname')->nullable()->after('asset_name');
            $table->string('management_ip')->nullable()->after('hostname');
            $table->string('ip_public')->nullable()->after('management_ip');
            $table->string('port')->nullable()->after('ip_public');
            $table->string('ip_dist')->nullable()->after('port');
            $table->boolean('is_checklist')->default(false)->after('ip_dist');
            $table->string('status_backup_config')->nullable()->after('is_checklist');
            $table->string('status_banner')->nullable()->after('status_backup_config');
            $table->string('status_ssh_telnet')->nullable()->after('status_banner');
            $table->string('datasheet_url')->nullable()->after('status_ssh_telnet');

            // Set up self-referencing foreign key for VMs parent-child relationship
            $table->foreign('parent_id')->references('id')->on('physical_assets')->onDelete('set null');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('physical_assets', function (Blueprint $table) {
            $table->dropForeign(['parent_id']);
            $table->dropColumn([
                'parent_id',
                'is_virtual',
                'hostname',
                'management_ip',
                'ip_public',
                'port',
                'ip_dist',
                'is_checklist',
                'status_backup_config',
                'status_banner',
                'status_ssh_telnet',
                'datasheet_url'
            ]);
        });
    }
};
