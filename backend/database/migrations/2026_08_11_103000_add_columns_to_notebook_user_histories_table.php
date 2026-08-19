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
        Schema::table('notebook_user_histories', function (Blueprint $table) {
            $table->foreignId('notebook_asset_id')->nullable()->constrained('notebook_assets')->onDelete('cascade');
            $table->string('from_user_name')->nullable();
            $table->string('to_user_name')->nullable();
            $table->timestamp('transfer_date')->nullable();
            $table->text('remarks')->nullable();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('notebook_user_histories', function (Blueprint $table) {
            $table->dropForeign(['notebook_asset_id']);
            $table->dropColumn(['notebook_asset_id', 'from_user_name', 'to_user_name', 'transfer_date', 'remarks']);
        });
    }
};
