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
        Schema::create('question_contexts', function (Blueprint $table) {
            $table->id();
            $table->foreignId('question_id')
                ->constrained('questions')
                ->restrictOnDelete();
            $table->foreignId('selection_process_id')
                ->constrained('selection_processes')
                ->restrictOnDelete();
            $table->unsignedBigInteger('teaching_position_id')->nullable();
            $table->unsignedBigInteger('assessment_component_id')->nullable();
            $table->boolean('is_active')->default(true);
            $table->timestamp('created_at')->useCurrent();
            $table->timestamp('updated_at')->useCurrent();

            $table->index(['question_id', 'selection_process_id'], 'idx_q_contexts_q_process');
        });

        DB::statement(
            'ALTER TABLE question_contexts ADD CONSTRAINT fk_q_contexts_position_process FOREIGN KEY (teaching_position_id, selection_process_id) REFERENCES teaching_positions (id, selection_process_id) MATCH SIMPLE ON DELETE RESTRICT'
        );

        DB::statement(
            'ALTER TABLE question_contexts ADD CONSTRAINT fk_q_contexts_component_process FOREIGN KEY (assessment_component_id, selection_process_id) REFERENCES assessment_components (id, selection_process_id) MATCH SIMPLE ON DELETE RESTRICT'
        );

        DB::statement(
            'CREATE UNIQUE INDEX uq_q_contexts_null_both ON question_contexts (question_id, selection_process_id) WHERE teaching_position_id IS NULL AND assessment_component_id IS NULL'
        );

        DB::statement(
            'CREATE UNIQUE INDEX uq_q_contexts_pos_only ON question_contexts (question_id, selection_process_id, teaching_position_id) WHERE teaching_position_id IS NOT NULL AND assessment_component_id IS NULL'
        );

        DB::statement(
            'CREATE UNIQUE INDEX uq_q_contexts_comp_only ON question_contexts (question_id, selection_process_id, assessment_component_id) WHERE teaching_position_id IS NULL AND assessment_component_id IS NOT NULL'
        );

        DB::statement(
            'CREATE UNIQUE INDEX uq_q_contexts_both ON question_contexts (question_id, selection_process_id, teaching_position_id, assessment_component_id) WHERE teaching_position_id IS NOT NULL AND assessment_component_id IS NOT NULL'
        );
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('question_contexts');
    }
};
