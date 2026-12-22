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
        Schema::create('questions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('competency_id')
                ->constrained('competencies')
                ->restrictOnDelete();
            $table->foreignId('topic_id')
                ->constrained('topics')
                ->restrictOnDelete();
            $table->string('scope_type', 20);
            $table->text('statement');
            $table->text('explanation')->nullable();
            $table->string('difficulty', 30)->nullable();
            $table->integer('version')->default(1);
            $table->boolean('is_active')->default(true);
            $table->timestamp('created_at')->useCurrent();
            $table->timestamp('updated_at')->useCurrent();
            $table->softDeletes();

            $table->index(['competency_id', 'topic_id', 'is_active'], 'idx_questions_comp_topic_active');
            $table->unique(['id', 'competency_id'], 'uq_questions_id_competency');
        });

        DB::statement(
            'ALTER TABLE questions ADD CONSTRAINT fk_questions_topic_competency FOREIGN KEY (topic_id, competency_id) REFERENCES topics (id, competency_id) MATCH SIMPLE ON DELETE RESTRICT'
        );

        DB::statement(
            "ALTER TABLE questions ADD CONSTRAINT chk_questions_scope_type CHECK (scope_type IN ('common', 'specific'))"
        );

        DB::statement(
            'ALTER TABLE questions ADD CONSTRAINT chk_questions_version CHECK (version >= 1)'
        );
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('questions');
    }
};
