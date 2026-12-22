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
        Schema::create('evaluation_breakdowns', function (Blueprint $table) {
            $table->id();
            $table->foreignId('evaluation_id')
                ->constrained('evaluations')
                ->restrictOnDelete();
            $table->string('dimension_type', 20);
            $table->unsignedBigInteger('dimension_id');
            $table->string('dimension_name_snapshot', 200);
            $table->integer('total_questions');
            $table->integer('correct_answers');
            $table->decimal('percentage', 5, 2);
            $table->decimal('weight_snapshot', 5, 2)->nullable();
            $table->timestamp('created_at')->useCurrent();
            $table->timestamp('updated_at')->useCurrent();

            $table->unique(
                ['evaluation_id', 'dimension_type', 'dimension_id'],
                'uq_evaluation_breakdowns_dim'
            );
        });

        DB::statement(
            "ALTER TABLE evaluation_breakdowns ADD CONSTRAINT chk_eval_breakdowns_dim_type CHECK (dimension_type IN ('component', 'competency', 'topic'))"
        );

        DB::statement(
            'ALTER TABLE evaluation_breakdowns ADD CONSTRAINT chk_eval_breakdowns_counts CHECK (total_questions >= 0 AND correct_answers >= 0 AND correct_answers <= total_questions)'
        );

        DB::statement(
            'ALTER TABLE evaluation_breakdowns ADD CONSTRAINT chk_eval_breakdowns_percentage CHECK (percentage >= 0 AND percentage <= 100)'
        );

        DB::statement(
            'ALTER TABLE evaluation_breakdowns ADD CONSTRAINT chk_eval_breakdowns_weight CHECK (weight_snapshot IS NULL OR (weight_snapshot >= 0 AND weight_snapshot <= 100))'
        );
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('evaluation_breakdowns');
    }
};
