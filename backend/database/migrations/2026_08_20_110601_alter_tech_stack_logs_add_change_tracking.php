<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('tech_stack_logs', function (Blueprint $table) {
            // action: 'created', 'updated', 'deleted'
            $table->string('action')->default('updated')->after('changed_by');
            $table->text('old_value')->nullable()->after('action'); // JSON: {category_type, tech_name, version}
            $table->text('new_value')->nullable()->after('old_value'); // JSON: {category_type, tech_name, version}
        });
    }

    public function down(): void
    {
        Schema::table('tech_stack_logs', function (Blueprint $table) {
            $table->dropColumn(['action', 'old_value', 'new_value']);
        });
    }
};
