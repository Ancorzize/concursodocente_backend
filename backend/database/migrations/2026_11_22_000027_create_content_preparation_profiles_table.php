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
        Schema::create('content_preparation_profiles', function (Blueprint $table) {
            $table->foreignId('content_id')
                ->constrained('contents')
                ->restrictOnDelete();
            $table->foreignId('preparation_profile_id')
                ->constrained('preparation_profiles')
                ->restrictOnDelete();
            $table->integer('display_order')->default(0);
            $table->timestamp('created_at')->useCurrent();
            $table->timestamp('updated_at')->useCurrent();

            $table->primary(
                ['content_id', 'preparation_profile_id'],
                'pk_content_preparation_profiles'
            );
            $table->index(
                ['preparation_profile_id', 'display_order'],
                'idx_content_prep_profiles_order'
            );
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('content_preparation_profiles');
    }
};
