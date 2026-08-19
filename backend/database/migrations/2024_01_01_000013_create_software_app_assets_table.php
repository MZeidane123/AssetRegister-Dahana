<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('software_app_assets', function (Blueprint $table) {
            $table->id();
            $table->string('asset_name');
            $table->string('ip_address')->nullable();
            $table->foreignId('sub_classification_id')->constrained();
            $table->string('owner')->nullable();
            $table->foreignId('location_id')->constrained();
            $table->smallInteger('confidentiality')->default(1);
            $table->smallInteger('integrity')->default(1);
            $table->smallInteger('availability')->default(1);
            $table->decimal('value', 15, 2)->default(0);
            $table->string('asset_status')->default('Low');
            $table->string('asset_no')->nullable()->unique();
            $table->date('last_update')->nullable();
            $table->string('bpo')->nullable();
            $table->timestamps();
            $table->softDeletes();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('software_app_assets');
    }
};
