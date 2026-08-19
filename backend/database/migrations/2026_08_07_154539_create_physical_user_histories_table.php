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
        Schema::create('physical_user_histories', function (Blueprint $table) {
            $table->id();
            $table->foreignId('physical_asset_id')->constrained('physical_assets')->onDelete('cascade');
            $table->string('from_owner')->nullable();
            $table->string('to_owner')->nullable();
            $table->timestamp('transfer_date');
            $table->text('remarks')->nullable();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('physical_user_histories');
    }
};
