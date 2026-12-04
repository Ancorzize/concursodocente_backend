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
        Schema::create('competencies', function (Blueprint $table) {
            $table->id();
            $table->string('code', 60)->unique('uq_competencies_code');
            $table->string('name', 200);
            $table->text('description')->nullable();
            $table->string('scope_type', 30);
            $table->foreignId('official_source_id')
                ->nullable()
                ->constrained('official_sources')
                ->restrictOnDelete();
            $table->boolean('is_active')->default(true);
            $table->timestamp('created_at')->useCurrent();
            $table->timestamp('updated_at')->useCurrent();
            $table->softDeletes();
        });

        DB::statement(
            "ALTER TABLE competencies ADD CONSTRAINT chk_competencies_scope_type CHECK (scope_type IN ('common', 'pedagogical_shared', 'disciplinary_specific'))"
        );
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('competencies');
    }
};
