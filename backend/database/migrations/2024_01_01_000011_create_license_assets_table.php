<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('license_assets', function (Blueprint $table) {
            $table->id();
            $table->string('software_name');
            $table->string('license_type')->nullable();
            $table->foreignId('vendor_id')->constrained();
            $table->string('license_number')->nullable()->unique();
            $table->integer('seat_count')->default(1);
            $table->string('location')->nullable();
            $table->string('status')->default('Aktif');
            $table->date('start_date')->nullable();
            $table->date('end_date')->nullable();
            $table->timestamps();
            $table->softDeletes();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('license_assets');
    }
};
