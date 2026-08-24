<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('software_tech_stacks', function (Blueprint $table) {
            $table->id();
            $table->foreignId('software_app_asset_id')
                ->constrained('software_app_assets')
                ->onDelete('cascade');
            $table->string('category_type'); // Database, Backend, Frontend, Framework, OS/Infra, Tools, Lainnya
            $table->string('tech_name');     // e.g. PostgreSQL, Laravel, React
            $table->string('version')->nullable(); // e.g. 17, 12.x, 18.3
            $table->text('notes')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('software_tech_stacks');
    }
};
