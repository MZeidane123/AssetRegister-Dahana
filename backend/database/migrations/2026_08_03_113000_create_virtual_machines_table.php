<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('virtual_machines', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('host_asset_id');
            $table->foreign('host_asset_id')->references('id')->on('physical_assets')->onDelete('cascade');
            $table->string('vm_name');
            $table->integer('cpu_cores')->nullable();
            $table->float('ram_gb')->nullable();
            $table->float('storage_gb')->nullable();
            $table->text('function_description')->nullable()->comment('Fungsi atau aplikasi yang berjalan di dalam VM ini');
            $table->string('operating_system')->nullable();
            $table->string('os_version')->nullable();
            $table->string('status')->default('Running')->comment('Running, Stopped, Suspended');
            $table->text('notes')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('virtual_machines');
    }
};
