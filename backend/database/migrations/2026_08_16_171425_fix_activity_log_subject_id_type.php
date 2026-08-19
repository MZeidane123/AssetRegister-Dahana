<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    /**
     * Run the migrations.
     *
     * Converts activity_log.subject_id from CHAR(26) (with trailing spaces)
     * to BIGINT so that Eloquent morphTo relationship can properly join with target models (e.g. NotebookAsset, PhysicalAsset, etc.)
     */
    public function up(): void
    {
        DB::statement("
            ALTER TABLE activity_log
            ALTER COLUMN subject_id TYPE BIGINT
            USING CASE
                WHEN subject_id IS NULL OR trim(subject_id::text) = '' THEN NULL
                ELSE trim(subject_id::text)::BIGINT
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
            ALTER COLUMN subject_id TYPE VARCHAR(26)
            USING subject_id::text
        ");
    }
};
