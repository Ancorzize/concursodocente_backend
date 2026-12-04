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
        Schema::create('attempts', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')
                ->constrained('users')
                ->restrictOnDelete();
            $table->foreignId('preparation_profile_id')
                ->constrained('preparation_profiles')
                ->restrictOnDelete();
            $table->string('attempt_type', 20);
            $table->unsignedBigInteger('simulation_id')->nullable();
            $table->string('status', 20);
            $table->timestamp('started_at')->useCurrent();
            $table->timestamp('finished_at')->nullable();
            $table->integer('time_limit_seconds')->nullable();
            $table->jsonb('practice_filters')->nullable();
            $table->timestamp('created_at')->useCurrent();
            $table->timestamp('updated_at')->useCurrent();

            $table->unique(
                ['id', 'user_id', 'preparation_profile_id', 'attempt_type'],
                'uq_attempts_composite_candidate'
            );
            $table->index(
                ['user_id', 'preparation_profile_id', 'status'],
                'idx_attempts_user_prof_status'
            );
        });

        DB::statement(
            'ALTER TABLE attempts ADD CONSTRAINT fk_attempts_user_profile FOREIGN KEY (user_id, preparation_profile_id) REFERENCES user_preparation_profiles (user_id, preparation_profile_id) ON DELETE RESTRICT'
        );

        DB::statement(
            'ALTER TABLE attempts ADD CONSTRAINT fk_attempts_simulation_profile FOREIGN KEY (simulation_id, preparation_profile_id) REFERENCES simulations (id, preparation_profile_id) MATCH SIMPLE ON DELETE RESTRICT'
        );

        DB::statement(
            "ALTER TABLE attempts ADD CONSTRAINT chk_attempts_type CHECK (attempt_type IN ('practice', 'simulation'))"
        );

        DB::statement(
            "ALTER TABLE attempts ADD CONSTRAINT chk_attempts_sim_type CHECK ((attempt_type = 'simulation' AND simulation_id IS NOT NULL) OR (attempt_type = 'practice' AND simulation_id IS NULL))"
        );

        DB::statement(
            "ALTER TABLE attempts ADD CONSTRAINT chk_attempts_status CHECK (status IN ('in_progress', 'completed', 'abandoned'))"
        );

        DB::statement(
            "ALTER TABLE attempts ADD CONSTRAINT chk_attempts_finished_status CHECK ((status = 'in_progress' AND finished_at IS NULL) OR (status IN ('completed', 'abandoned') AND finished_at IS NOT NULL))"
        );

        DB::statement(
            'ALTER TABLE attempts ADD CONSTRAINT chk_attempts_finished_at CHECK (finished_at IS NULL OR finished_at >= started_at)'
        );

        DB::statement(
            'ALTER TABLE attempts ADD CONSTRAINT chk_attempts_time_limit CHECK (time_limit_seconds IS NULL OR time_limit_seconds > 0)'
        );
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('attempts');
    }
};
