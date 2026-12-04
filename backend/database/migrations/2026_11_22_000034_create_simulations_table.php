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
        Schema::create('simulations', function (Blueprint $table) {
            $table->id();
            $table->foreignId('selection_process_id')
                ->constrained('selection_processes')
                ->restrictOnDelete();
            $table->unsignedBigInteger('teaching_position_id')->nullable();
            $table->foreignId('preparation_profile_id')
                ->constrained('preparation_profiles')
                ->restrictOnDelete();
            $table->unsignedBigInteger('assessment_test_id')->nullable();
            $table->string('title', 255);
            $table->text('description')->nullable();
            $table->integer('time_limit_minutes')->nullable();
            $table->integer('total_questions');
            $table->jsonb('rules_config');
            $table->boolean('is_active')->default(true);
            $table->timestamp('created_at')->useCurrent();
            $table->timestamp('updated_at')->useCurrent();
            $table->softDeletes();

            $table->unique(['id', 'preparation_profile_id'], 'uq_simulations_id_prep_profile');
            $table->index(['selection_process_id', 'preparation_profile_id', 'is_active'], 'idx_simulations_proc_prof_active');
        });

        DB::statement(
            'ALTER TABLE simulations ADD CONSTRAINT fk_simulations_position_process FOREIGN KEY (teaching_position_id, selection_process_id) REFERENCES teaching_positions (id, selection_process_id) MATCH SIMPLE ON DELETE RESTRICT'
        );

        DB::statement(
            'ALTER TABLE simulations ADD CONSTRAINT fk_simulations_test_process FOREIGN KEY (assessment_test_id, selection_process_id) REFERENCES assessment_tests (id, selection_process_id) MATCH SIMPLE ON DELETE RESTRICT'
        );

        DB::statement(
            'ALTER TABLE simulations ADD CONSTRAINT fk_simulations_profile_position FOREIGN KEY (preparation_profile_id, teaching_position_id) REFERENCES preparation_profile_positions (preparation_profile_id, teaching_position_id) MATCH SIMPLE ON DELETE RESTRICT'
        );

        DB::statement(
            'ALTER TABLE simulations ADD CONSTRAINT fk_simulations_position_test FOREIGN KEY (teaching_position_id, assessment_test_id) REFERENCES teaching_position_tests (teaching_position_id, assessment_test_id) MATCH SIMPLE ON DELETE RESTRICT'
        );

        DB::statement(
            'ALTER TABLE simulations ADD CONSTRAINT chk_simulations_time_limit CHECK (time_limit_minutes IS NULL OR time_limit_minutes > 0)'
        );

        DB::statement(
            'ALTER TABLE simulations ADD CONSTRAINT chk_simulations_total_questions CHECK (total_questions > 0)'
        );
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('simulations');
    }
};
