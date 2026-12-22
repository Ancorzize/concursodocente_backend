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
        Schema::create('topics', function (Blueprint $table) {
            $table->id();
            $table->foreignId('competency_id')
                ->constrained('competencies')
                ->restrictOnDelete();
            $table->unsignedBigInteger('parent_id')->nullable();
            $table->smallInteger('depth')->default(1);
            $table->string('code', 60);
            $table->string('name', 200);
            $table->text('description')->nullable();
            $table->integer('display_order')->default(0);
            $table->foreignId('official_source_id')
                ->nullable()
                ->constrained('official_sources')
                ->restrictOnDelete();
            $table->boolean('is_active')->default(true);
            $table->timestamp('created_at')->useCurrent();
            $table->timestamp('updated_at')->useCurrent();
            $table->softDeletes();

            $table->unique(['competency_id', 'code'], 'uq_topics_competency_code');
            $table->unique(['id', 'competency_id'], 'uq_topics_id_competency');
            $table->index(['competency_id', 'parent_id', 'display_order'], 'idx_topics_competency_parent_order');
        });

        DB::statement(
            'ALTER TABLE topics ADD CONSTRAINT fk_topics_parent_competency FOREIGN KEY (parent_id, competency_id) REFERENCES topics (id, competency_id) MATCH SIMPLE ON DELETE RESTRICT'
        );

        DB::statement(
            'ALTER TABLE topics ADD CONSTRAINT chk_topics_depth CHECK (depth BETWEEN 1 AND 3)'
        );

        DB::statement(
            'ALTER TABLE topics ADD CONSTRAINT chk_topics_root_depth CHECK ((parent_id IS NULL AND depth = 1) OR (parent_id IS NOT NULL AND depth > 1))'
        );

        DB::statement(
            'ALTER TABLE topics ADD CONSTRAINT chk_topics_not_self_parent CHECK (parent_id IS NULL OR parent_id <> id)'
        );
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('topics');
    }
};
