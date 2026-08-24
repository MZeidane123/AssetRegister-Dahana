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
        Schema::create('tech_stack_logs', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('software_app_asset_id');
            $table->string('version_tag')->nullable();
            $table->string('category_type')->nullable(); // Database, Backend, Frontend, OS/Infra, Tools
            $table->text('description');
            $table->string('changed_by')->nullable();
            $table->date('change_date')->nullable();
            $table->timestamps();

            $table->foreign('software_app_asset_id')
                ->references('id')
                ->on('software_app_assets')
                ->onDelete('cascade');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('tech_stack_logs');
    }
};
