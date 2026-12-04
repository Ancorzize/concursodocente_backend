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
        Schema::create('teaching_position_components', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('teaching_position_test_id');
            $table->unsignedBigInteger('assessment_test_id');
            $table->unsignedBigInteger('assessment_component_id');
            $table->foreignId('official_source_id')
                ->nullable()
                ->constrained('official_sources')
                ->restrictOnDelete();
            $table->decimal('weight_percentage', 5, 2)->nullable();
            $table->decimal('minimum_passing_score', 6, 2)->nullable();
            $table->integer('display_order')->default(0);
            $table->boolean('is_active')->default(true);
            $table->timestamp('created_at')->useCurrent();
            $table->timestamp('updated_at')->useCurrent();
            $table->softDeletes();

            $table->unique(
                ['teaching_position_test_id', 'assessment_component_id'],
                'uq_teaching_position_components_test_component'
            );
        });

        DB::statement(
            'ALTER TABLE teaching_position_components ADD CONSTRAINT fk_teaching_position_components_pos_test FOREIGN KEY (teaching_position_test_id, assessment_test_id) REFERENCES teaching_position_tests (id, assessment_test_id) ON DELETE RESTRICT'
        );

        DB::statement(
            'ALTER TABLE teaching_position_components ADD CONSTRAINT fk_teaching_position_components_component_test FOREIGN KEY (assessment_component_id, assessment_test_id) REFERENCES assessment_components (id, assessment_test_id) ON DELETE RESTRICT'
        );

        DB::statement(
            'ALTER TABLE teaching_position_components ADD CONSTRAINT chk_teaching_position_components_weight CHECK (weight_percentage IS NULL OR (weight_percentage >= 0 AND weight_percentage <= 100))'
        );

        DB::statement(
            'ALTER TABLE teaching_position_components ADD CONSTRAINT chk_teaching_position_components_min_score CHECK (minimum_passing_score IS NULL OR minimum_passing_score >= 0)'
        );
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('teaching_position_components');
    }
};
