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
        Schema::create('question_sources', function (Blueprint $table) {
            $table->foreignId('question_id')
                ->constrained('questions')
                ->restrictOnDelete();
            $table->foreignId('official_source_id')
                ->constrained('official_sources')
                ->restrictOnDelete();
            $table->string('source_version_snapshot', 100);
            $table->text('reference_excerpt')->nullable();
            $table->timestamp('created_at')->useCurrent();
            $table->timestamp('updated_at')->useCurrent();

            $table->primary(['question_id', 'official_source_id'], 'pk_question_sources');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('question_sources');
    }
};
