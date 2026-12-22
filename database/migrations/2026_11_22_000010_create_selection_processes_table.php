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
        Schema::create('selection_processes', function (Blueprint $table) {
            $table->id();
            $table->string('code', 60)->unique('uq_selection_processes_code');
            $table->string('name', 200);
            $table->string('issuing_entity', 200);
            $table->smallInteger('year');
            $table->text('description')->nullable();
            $table->text('schedule_summary')->nullable();
            $table->string('status', 50);
            $table->boolean('is_active')->default(true);
            $table->timestamp('created_at')->useCurrent();
            $table->timestamp('updated_at')->useCurrent();
            $table->softDeletes();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('selection_processes');
    }
};
