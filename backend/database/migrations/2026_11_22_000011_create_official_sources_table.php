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
        Schema::create('official_sources', function (Blueprint $table) {
            $table->id();
            $table->string('title', 255);
            $table->string('document_type', 40);
            $table->string('issuing_entity', 200);
            $table->string('document_number', 100)->nullable();
            $table->smallInteger('document_year')->nullable();
            $table->string('reference_url', 500)->nullable();
            $table->date('published_at')->nullable();
            $table->string('version_label', 60);
            $table->timestamp('created_at')->useCurrent();
            $table->timestamp('updated_at')->useCurrent();
        });

        DB::statement(
            "ALTER TABLE official_sources ADD CONSTRAINT chk_official_sources_document_type CHECK (document_type IN ('agreement', 'technical_annex', 'addendum', 'amendment', 'orientation_guide', 'curricular_reference'))"
        );
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('official_sources');
    }
};
