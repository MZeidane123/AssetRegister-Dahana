<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    /**
     * Run the migrations.
     *
     * Converts activity_log.causer_id from CHAR(26) (with trailing spaces)
     * to BIGINT so that Eloquent morphTo relationship can properly join with users.id
     */
    public function up(): void
    {
        // First trim any whitespace from existing values, then cast to bigint
        DB::statement("
            ALTER TABLE activity_log
            ALTER COLUMN causer_id TYPE BIGINT
            USING CASE
                WHEN causer_id IS NULL OR trim(causer_id::text) = '' THEN NULL
                ELSE trim(causer_id::text)::BIGINT
            END
        ");
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        DB::statement("
            ALTER TABLE activity_log
            ALTER COLUMN causer_id TYPE VARCHAR(26)
            USING causer_id::text
        ");
    }
};
