<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('official_source_scopes', function (Blueprint $table) {
            $table->id();
            $table->foreignId('official_source_id')
                ->constrained('official_sources')
                ->restrictOnDelete();
            $table->foreignId('selection_process_id')
                ->constrained('selection_processes')
                ->restrictOnDelete();
            $table->unsignedBigInteger('teaching_position_id')->nullable();
            $table->string('status', 20);
            $table->date('effective_from');
            $table->date('effective_until')->nullable();
            $table->foreignId('superseded_by_source_id')
                ->nullable()
                ->constrained('official_sources')
                ->restrictOnDelete();
            $table->text('notes')->nullable();
            $table->timestamp('created_at')->useCurrent();
            $table->timestamp('updated_at')->useCurrent();

            $table->index(
                ['selection_process_id', 'teaching_position_id', 'status', 'effective_from'],
                'idx_official_source_scopes_lookup'
            );
        });

        DB::statement(
            'ALTER TABLE official_source_scopes ADD CONSTRAINT fk_official_source_scopes_position_process FOREIGN KEY (teaching_position_id, selection_process_id) REFERENCES teaching_positions (id, selection_process_id) MATCH SIMPLE ON DELETE RESTRICT'
        );

        DB::statement(
            "ALTER TABLE official_source_scopes ADD CONSTRAINT chk_official_source_scopes_status CHECK (status IN ('active', 'superseded', 'revoked'))"
        );

        DB::statement(
            'ALTER TABLE official_source_scopes ADD CONSTRAINT chk_official_source_scopes_dates CHECK (effective_until IS NULL OR effective_until >= effective_from)'
        );

        DB::statement(
            'ALTER TABLE official_source_scopes ADD CONSTRAINT chk_official_source_scopes_not_self_superseded CHECK (superseded_by_source_id IS NULL OR superseded_by_source_id <> official_source_id)'
        );

        DB::statement(
            "ALTER TABLE official_source_scopes ADD CONSTRAINT chk_official_source_scopes_status_consistency CHECK ((status = 'superseded' AND superseded_by_source_id IS NOT NULL AND effective_until IS NOT NULL) OR (status = 'revoked' AND superseded_by_source_id IS NULL AND effective_until IS NOT NULL) OR (status = 'active' AND superseded_by_source_id IS NULL))"
        );

        DB::statement(
            "CREATE UNIQUE INDEX uq_official_source_scopes_active_process ON official_source_scopes (official_source_id, selection_process_id) WHERE status = 'active' AND teaching_position_id IS NULL"
        );

        DB::statement(
            "CREATE UNIQUE INDEX uq_official_source_scopes_active_position ON official_source_scopes (official_source_id, selection_process_id, teaching_position_id) WHERE status = 'active' AND teaching_position_id IS NOT NULL"
        );
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        DB::statement('DROP INDEX IF EXISTS uq_official_source_scopes_active_position');
        DB::statement('DROP INDEX IF EXISTS uq_official_source_scopes_active_process');
        Schema::dropIfExists('official_source_scopes');
    }
};
