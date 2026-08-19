<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('disposal_checklists', function (Blueprint $table) {
            $table->id();
            $table->string('asset_type');
            $table->unsignedBigInteger('asset_id');
            $table->boolean('backup_completed')->default(false);
            $table->boolean('secure_wipe_completed')->default(false);
            $table->boolean('ga_handover_completed')->default(false);
            $table->date('disposal_date')->nullable();
            $table->string('disposed_by')->nullable();
            $table->text('notes')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('disposal_checklists');
    }
};
