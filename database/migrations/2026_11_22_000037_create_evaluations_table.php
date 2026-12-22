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
        Schema::create('evaluations', function (Blueprint $table) {
            $table->id();
            $table->foreignId('attempt_id')
                ->unique('uq_evaluations_attempt')
                ->constrained('attempts')
                ->restrictOnDelete();
            $table->foreignId('user_id')
                ->constrained('users')
                ->restrictOnDelete();
            $table->foreignId('preparation_profile_id')
                ->constrained('preparation_profiles')
                ->restrictOnDelete();
            $table->string('attempt_type', 20);
            $table->string('evaluation_mode', 30);
            $table->integer('total_questions');
            $table->integer('correct_answers');
            $table->integer('incorrect_answers');
            $table->integer('unanswered_count');
            $table->decimal('score', 5, 2);
            $table->decimal('percentage', 5, 2);
            $table->boolean('passed')->nullable();
            $table->jsonb('rules_snapshot');
            $table->timestamp('evaluated_at')->useCurrent();
            $table->timestamp('created_at')->useCurrent();
            $table->timestamp('updated_at')->useCurrent();

            $table->index(
                ['user_id', 'preparation_profile_id', 'evaluated_at'],
                'idx_evaluations_user_profile_date'
            );
        });

        DB::statement(
            'ALTER TABLE evaluations ADD CONSTRAINT fk_evaluations_attempt_context FOREIGN KEY (attempt_id, user_id, preparation_profile_id, attempt_type) REFERENCES attempts (id, user_id, preparation_profile_id, attempt_type) MATCH SIMPLE ON DELETE RESTRICT'
        );

        DB::statement(
            "ALTER TABLE evaluations ADD CONSTRAINT chk_evaluations_mode CHECK ((attempt_type = 'practice' AND evaluation_mode = 'practice_summary') OR (attempt_type = 'simulation' AND evaluation_mode = 'simulation_full'))"
        );

        DB::statement(
            "ALTER TABLE evaluations ADD CONSTRAINT chk_evaluations_practice_passed CHECK (evaluation_mode <> 'practice_summary' OR passed IS NULL)"
        );

        DB::statement(
            'ALTER TABLE evaluations ADD CONSTRAINT chk_evaluations_counts_positive CHECK (total_questions >= 0 AND correct_answers >= 0 AND incorrect_answers >= 0 AND unanswered_count >= 0)'
        );

        DB::statement(
            'ALTER TABLE evaluations ADD CONSTRAINT chk_evaluations_counts_sum CHECK (correct_answers <= total_questions AND correct_answers + incorrect_answers + unanswered_count = total_questions)'
        );

        DB::statement(
            'ALTER TABLE evaluations ADD CONSTRAINT chk_evaluations_score_percentage CHECK (score >= 0 AND percentage >= 0 AND percentage <= 100)'
        );
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('evaluations');
    }
};
