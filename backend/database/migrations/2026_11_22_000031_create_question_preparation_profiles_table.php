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
        Schema::create('question_preparation_profiles', function (Blueprint $table) {
            $table->id();
            $table->foreignId('question_id')
                ->constrained('questions')
                ->restrictOnDelete();
            $table->foreignId('preparation_profile_id')
                ->constrained('preparation_profiles')
                ->restrictOnDelete();
            $table->unsignedBigInteger('assessment_component_id')->nullable();
            $table->timestamp('created_at')->useCurrent();
            $table->timestamp('updated_at')->useCurrent();

            $table->index(['question_id', 'preparation_profile_id'], 'idx_q_prep_profiles_q_profile');
        });

        DB::statement(
            'ALTER TABLE question_preparation_profiles ADD CONSTRAINT fk_q_prep_profiles_comp FOREIGN KEY (preparation_profile_id, assessment_component_id) REFERENCES profile_components (preparation_profile_id, assessment_component_id) MATCH SIMPLE ON DELETE RESTRICT'
        );

        DB::statement(
            'CREATE UNIQUE INDEX uq_q_prep_profiles_null_comp ON question_preparation_profiles (question_id, preparation_profile_id) WHERE assessment_component_id IS NULL'
        );

        DB::statement(
            'CREATE UNIQUE INDEX uq_q_prep_profiles_comp ON question_preparation_profiles (question_id, preparation_profile_id, assessment_component_id) WHERE assessment_component_id IS NOT NULL'
        );
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('question_preparation_profiles');
    }
};
