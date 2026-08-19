<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('notebook_assets', function (Blueprint $table) {
            $table->id();
            $table->string('device_type');
            $table->string('ms_office_type')->nullable();
            $table->string('license_email')->nullable();
            $table->string('asset_no')->nullable()->unique();
            $table->string('serial_number')->nullable()->unique();
            $table->string('box_number')->nullable();
            $table->string('user_name')->nullable();
            $table->date('activation_date')->nullable();
            $table->string('mac_address')->nullable();
            $table->foreignId('vendor_id')->constrained();
            $table->date('contract_end_date')->nullable();
            $table->string('status')->default('Allocated');
            $table->timestamps();
            $table->softDeletes();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('notebook_assets');
    }
};
