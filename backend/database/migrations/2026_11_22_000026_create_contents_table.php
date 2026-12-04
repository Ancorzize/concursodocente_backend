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
        Schema::create('contents', function (Blueprint $table) {
            $table->id();
            $table->foreignId('topic_id')
                ->constrained('topics')
                ->restrictOnDelete();
            $table->string('title', 255);
            $table->string('slug', 255);
            $table->string('content_type', 30);
            $table->string('scope_type', 20);
            $table->text('body_markdown');
            $table->foreignId('official_source_id')
                ->nullable()
                ->constrained('official_sources')
                ->restrictOnDelete();
            $table->boolean('is_published')->default(false);
            $table->integer('display_order')->default(0);
            $table->timestamp('created_at')->useCurrent();
            $table->timestamp('updated_at')->useCurrent();
            $table->softDeletes();

            $table->index(['topic_id', 'is_published', 'display_order'], 'idx_contents_topic_pub_order');
        });

        DB::statement(
            'CREATE UNIQUE INDEX uq_contents_topic_slug ON contents (topic_id, slug) WHERE deleted_at IS NULL'
        );

        DB::statement(
            "ALTER TABLE contents ADD CONSTRAINT chk_contents_content_type CHECK (content_type IN ('official_reference', 'study_guide', 'summary', 'example'))"
        );

        DB::statement(
            "ALTER TABLE contents ADD CONSTRAINT chk_contents_scope_type CHECK (scope_type IN ('common', 'specific'))"
        );
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('contents');
    }
};
