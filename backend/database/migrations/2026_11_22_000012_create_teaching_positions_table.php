<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('teaching_positions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('selection_process_id')
                ->constrained('selection_processes')
                ->restrictOnDelete();
            $table->string('opec_code', 50);
            $table->string('title', 200);
            $table->string('education_level', 100);
            $table->string('knowledge_area', 150);
            $table->text('education_requirements')->nullable();
            $table->text('experience_requirements')->nullable();
            $table->text('functions_summary')->nullable();
            $table->boolean('is_active')->default(true);
            $table->timestamp('created_at')->useCurrent();
            $table->timestamp('updated_at')->useCurrent();
            $table->softDeletes();

            $table->unique(['selection_process_id', 'opec_code'], 'uq_teaching_positions_process_opec');
            $table->unique(['id', 'selection_process_id'], 'uq_teaching_positions_id_process');
            $table->index(['selection_process_id', 'knowledge_area'], 'idx_teaching_positions_process_area');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('teaching_positions');
    }
};
