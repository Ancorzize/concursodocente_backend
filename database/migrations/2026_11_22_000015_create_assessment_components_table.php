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
        Schema::create('assessment_components', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('selection_process_id');
            $table->unsignedBigInteger('assessment_test_id');
            $table->string('code', 60);
            $table->string('name', 200);
            $table->string('scope_type', 20);
            $table->integer('display_order')->default(0);
            $table->boolean('is_active')->default(true);
            $table->timestamp('created_at')->useCurrent();
            $table->timestamp('updated_at')->useCurrent();
            $table->softDeletes();

            $table->unique(['assessment_test_id', 'code'], 'uq_assessment_components_test_code');
            $table->unique(['id', 'assessment_test_id'], 'uq_assessment_components_id_test');
            $table->unique(['id', 'selection_process_id'], 'uq_assessment_components_id_process');
        });

        DB::statement(
            'ALTER TABLE assessment_components ADD CONSTRAINT fk_assessment_components_test_process FOREIGN KEY (assessment_test_id, selection_process_id) REFERENCES assessment_tests (id, selection_process_id) ON DELETE RESTRICT'
        );

        DB::statement(
            "ALTER TABLE assessment_components ADD CONSTRAINT chk_assessment_components_scope_type CHECK (scope_type IN ('common', 'specific'))"
        );
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('assessment_components');
    }
};
