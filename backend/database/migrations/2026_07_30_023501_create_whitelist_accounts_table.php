<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('whitelist_accounts', function (Blueprint $table) {
            $table->id();
            $table->morphs('asset'); // asset_type, asset_id
            $table->string('account_type'); // Email, Ticketing, Sophos, VPN, etc.
            $table->string('account_name'); // Username or Email address
            $table->text('notes')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('whitelist_accounts');
    }
};
