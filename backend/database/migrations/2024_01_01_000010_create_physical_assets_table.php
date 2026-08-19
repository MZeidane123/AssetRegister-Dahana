<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('physical_assets', function (Blueprint $table) {
            $table->id();
            $table->string('asset_name');
            $table->foreignId('sub_classification_id')->constrained();
            $table->string('operating_system')->nullable();
            $table->foreignId('brand_id')->constrained();
            $table->string('model')->nullable();
            $table->string('serial_number')->nullable();
            $table->string('owner')->default('DAHANA');
            $table->foreignId('location_id')->constrained();
            $table->smallInteger('confidentiality')->default(1);
            $table->smallInteger('integrity')->default(1);
            $table->smallInteger('availability')->default(1);
            $table->string('risk_level')->default('Low');
            $table->string('asset_no')->nullable()->unique();
            $table->string('status')->default('Active');
            $table->timestamps();
            $table->softDeletes();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('physical_assets');
    }
};
