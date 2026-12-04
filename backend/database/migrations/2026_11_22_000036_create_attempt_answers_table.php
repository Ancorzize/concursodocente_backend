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
        Schema::create('attempt_answers', function (Blueprint $table) {
            $table->id();
            $table->foreignId('attempt_id')
                ->constrained('attempts')
                ->restrictOnDelete();
            $table->foreignId('question_id')
                ->constrained('questions')
                ->restrictOnDelete();
            $table->unsignedBigInteger('selected_option_id')->nullable();
            $table->integer('question_version');
            $table->boolean('is_correct')->nullable();
            $table->timestamp('answered_at')->nullable();
            $table->jsonb('question_snapshot');
            $table->jsonb('selected_option_snapshot')->nullable();
            $table->timestamp('created_at')->useCurrent();
            $table->timestamp('updated_at')->useCurrent();

            $table->unique(['attempt_id', 'question_id'], 'uq_attempt_answers_attempt_question');
            $table->index(['attempt_id', 'answered_at'], 'idx_attempt_answers_attempt_answered');
        });

        DB::statement(
            'ALTER TABLE attempt_answers ADD CONSTRAINT fk_attempt_answers_selected_option FOREIGN KEY (selected_option_id, question_id) REFERENCES question_options (id, question_id) MATCH SIMPLE ON DELETE RESTRICT'
        );

        DB::statement(
            'ALTER TABLE attempt_answers ADD CONSTRAINT chk_attempt_answers_version CHECK (question_version >= 1)'
        );

        DB::statement(
            'ALTER TABLE attempt_answers ADD CONSTRAINT chk_attempt_answers_selection CHECK ((selected_option_id IS NULL AND selected_option_snapshot IS NULL AND answered_at IS NULL) OR (selected_option_id IS NOT NULL AND selected_option_snapshot IS NOT NULL AND answered_at IS NOT NULL))'
        );
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('attempt_answers');
    }
};
