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
        Schema::create('question_options', function (Blueprint $table) {
            $table->id();
            $table->foreignId('question_id')
                ->constrained('questions')
                ->restrictOnDelete();
            $table->string('label', 10);
            $table->text('option_text');
            $table->boolean('is_correct')->default(false);
            $table->integer('display_order')->default(0);
            $table->boolean('is_active')->default(true);
            $table->timestamp('created_at')->useCurrent();
            $table->timestamp('updated_at')->useCurrent();
            $table->softDeletes();

            $table->unique(['id', 'question_id'], 'uq_question_options_id_question');
            $table->index(['question_id', 'display_order'], 'idx_question_options_question_order');
        });

        DB::statement(
            'CREATE UNIQUE INDEX uq_question_options_question_label ON question_options (question_id, label) WHERE deleted_at IS NULL'
        );

        DB::statement(
            'CREATE UNIQUE INDEX uq_question_options_single_correct ON question_options (question_id) WHERE is_correct = true AND is_active = true AND deleted_at IS NULL'
        );
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('question_options');
    }
};
