<?php

namespace App\Modules\Simulations\Models;

use App\Models\User;
use App\Modules\Academic\Models\PreparationProfile;
use App\Modules\Evaluations\Models\Evaluation;
use App\Modules\Users\Models\UserPreparationProfile;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;

#[Fillable([
    'user_id',
    'preparation_profile_id',
    'attempt_type',
    'simulation_id',
    'status',
    'started_at',
    'finished_at',
    'time_limit_seconds',
    'practice_filters',
])]
class Attempt extends Model
{
    protected $table = 'attempts';

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'started_at' => 'datetime',
            'finished_at' => 'datetime',
            'time_limit_seconds' => 'integer',
            'practice_filters' => 'array',
        ];
    }

    /**
     * User who owns this attempt.
     *
     * @return BelongsTo<User, $this>
     */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class, 'user_id');
    }

    /**
     * Preparation profile in which this attempt was executed.
     *
     * @return BelongsTo<PreparationProfile, $this>
     */
    public function preparationProfile(): BelongsTo
    {
        return $this->belongsTo(PreparationProfile::class, 'preparation_profile_id');
    }

    /**
     * User preparation profile enrollment backing this attempt.
     *
     * @return BelongsTo<UserPreparationProfile, $this>
     */
    public function userPreparationProfile(): BelongsTo
    {
        return $this->belongsTo(UserPreparationProfile::class, 'preparation_profile_id', 'preparation_profile_id')
            ->where('user_id', $this->user_id);
    }

    /**
     * Simulation formal configuration, if this is a simulation attempt.
     *
     * @return BelongsTo<Simulation, $this>
     */
    public function simulation(): BelongsTo
    {
        return $this->belongsTo(Simulation::class, 'simulation_id');
    }

    /**
     * Answers and frozen questions for this attempt.
     *
     * @return HasMany<AttemptAnswer, $this>
     */
    public function answers(): HasMany
    {
        return $this->hasMany(AttemptAnswer::class, 'attempt_id');
    }

    /**
     * Evaluation generated upon attempt completion.
     *
     * @return HasOne<Evaluation, $this>
     */
    public function evaluation(): HasOne
    {
        return $this->hasOne(Evaluation::class, 'attempt_id');
    }

    /**
     * Check if attempt is currently active and can receive answers.
     */
    public function isInProgress(): bool
    {
        return $this->status === 'in_progress';
    }

    /**
     * Check if attempt is finished.
     */
    public function isCompleted(): bool
    {
        return $this->status === 'completed';
    }
}
