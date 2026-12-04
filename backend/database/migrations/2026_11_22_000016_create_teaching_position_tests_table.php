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
        Schema::create('teaching_position_tests', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('selection_process_id');
            $table->unsignedBigInteger('teaching_position_id');
            $table->unsignedBigInteger('assessment_test_id');
            $table->foreignId('official_source_id')
                ->nullable()
                ->constrained('official_sources')
                ->restrictOnDelete();
            $table->string('nature', 20);
            $table->decimal('weight_percentage', 5, 2)->nullable();
            $table->decimal('minimum_passing_score', 6, 2)->nullable();
            $table->boolean('is_required')->default(true);
            $table->integer('display_order')->default(0);
            $table->boolean('is_active')->default(true);
            $table->timestamp('created_at')->useCurrent();
            $table->timestamp('updated_at')->useCurrent();
            $table->softDeletes();

            $table->unique(['teaching_position_id', 'assessment_test_id'], 'uq_teaching_position_tests_position_test');
            $table->unique(['id', 'assessment_test_id'], 'uq_teaching_position_tests_id_test');
        });

        DB::statement(
            'ALTER TABLE teaching_position_tests ADD CONSTRAINT fk_teaching_position_tests_position_process FOREIGN KEY (teaching_position_id, selection_process_id) REFERENCES teaching_positions (id, selection_process_id) ON DELETE RESTRICT'
        );

        DB::statement(
            'ALTER TABLE teaching_position_tests ADD CONSTRAINT fk_teaching_position_tests_test_process FOREIGN KEY (assessment_test_id, selection_process_id) REFERENCES assessment_tests (id, selection_process_id) ON DELETE RESTRICT'
        );

        DB::statement(
            "ALTER TABLE teaching_position_tests ADD CONSTRAINT chk_teaching_position_tests_nature CHECK (nature IN ('eliminatory', 'classificatory'))"
        );

        DB::statement(
            'ALTER TABLE teaching_position_tests ADD CONSTRAINT chk_teaching_position_tests_weight CHECK (weight_percentage IS NULL OR (weight_percentage >= 0 AND weight_percentage <= 100))'
        );

        DB::statement(
            'ALTER TABLE teaching_position_tests ADD CONSTRAINT chk_teaching_position_tests_min_score CHECK (minimum_passing_score IS NULL OR minimum_passing_score >= 0)'
        );
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('teaching_position_tests');
    }
};
