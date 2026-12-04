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
        Schema::create('assessment_tests', function (Blueprint $table) {
            $table->id();
            $table->foreignId('selection_process_id')
                ->constrained('selection_processes')
                ->restrictOnDelete();
            $table->string('code', 60);
            $table->string('name', 200);
            $table->text('description')->nullable();
            $table->integer('display_order')->default(0);
            $table->boolean('is_active')->default(true);
            $table->timestamp('created_at')->useCurrent();
            $table->timestamp('updated_at')->useCurrent();
            $table->softDeletes();

            $table->unique(['selection_process_id', 'code'], 'uq_assessment_tests_process_code');
            $table->unique(['id', 'selection_process_id'], 'uq_assessment_tests_id_process');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('assessment_tests');
    }
};
