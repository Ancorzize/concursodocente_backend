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
        Schema::create('user_preparation_profiles', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')
                ->constrained('users')
                ->restrictOnDelete();
            $table->foreignId('preparation_profile_id')
                ->constrained('preparation_profiles')
                ->restrictOnDelete();
            $table->boolean('is_active_context')->default(false);
            $table->string('status', 20)->default('active');
            $table->timestamp('created_at')->useCurrent();
            $table->timestamp('updated_at')->useCurrent();

            $table->unique(
                ['user_id', 'preparation_profile_id'],
                'uq_user_preparation_profiles_user_profile'
            );
        });

        DB::statement(
            'CREATE UNIQUE INDEX uq_user_active_preparation_profile ON user_preparation_profiles (user_id) WHERE is_active_context = true'
        );

        DB::statement(
            "ALTER TABLE user_preparation_profiles ADD CONSTRAINT chk_user_preparation_profiles_status CHECK (status IN ('active', 'archived'))"
        );

        DB::statement(
            "ALTER TABLE user_preparation_profiles ADD CONSTRAINT chk_user_preparation_profiles_active_status CHECK (NOT is_active_context OR status = 'active')"
        );
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        DB::statement('DROP INDEX IF EXISTS uq_user_active_preparation_profile');
        Schema::dropIfExists('user_preparation_profiles');
    }
};
