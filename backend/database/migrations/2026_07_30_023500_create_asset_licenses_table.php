<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('asset_licenses', function (Blueprint $table) {
            $table->id();
            $table->foreignId('license_asset_id')->constrained('license_assets')->cascadeOnDelete();
            $table->morphs('asset'); // asset_type, asset_id
            $table->date('assigned_date')->nullable();
            $table->string('status')->default('Active'); // Active, Revoked
            $table->text('notes')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('asset_licenses');
    }
};
