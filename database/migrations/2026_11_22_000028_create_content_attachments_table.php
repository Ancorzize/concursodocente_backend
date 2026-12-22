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
        Schema::create('content_attachments', function (Blueprint $table) {
            $table->id();
            $table->foreignId('content_id')
                ->constrained('contents')
                ->cascadeOnDelete();
            $table->foreignId('official_source_id')
                ->nullable()
                ->constrained('official_sources')
                ->restrictOnDelete();
            $table->string('title', 200);
            $table->string('file_name', 255);
            $table->string('storage_disk', 50)->default('private');
            $table->string('storage_path', 500);
            $table->string('mime_type', 100);
            $table->unsignedBigInteger('size_bytes');
            $table->string('checksum', 64)->nullable();
            $table->timestamp('created_at')->useCurrent();
            $table->timestamp('updated_at')->useCurrent();

            $table->index(['content_id'], 'idx_content_attachments_content');
        });

        DB::statement(
            'ALTER TABLE content_attachments ADD CONSTRAINT chk_content_attachments_size_bytes CHECK (size_bytes > 0)'
        );
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('content_attachments');
    }
};
