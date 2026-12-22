<?php

namespace App\Modules\Evaluations\Models;

use App\Models\User;
use App\Modules\Academic\Models\PreparationProfile;
use App\Modules\Simulations\Models\Attempt;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

#[Fillable([
    'attempt_id',
    'user_id',
    'preparation_profile_id',
    'attempt_type',
    'evaluation_mode',
    'total_questions',
    'correct_answers',
    'incorrect_answers',
    'unanswered_count',
    'score',
    'percentage',
    'passed',
    'rules_snapshot',
    'evaluated_at',
])]
class Evaluation extends Model
{
    protected $table = 'evaluations';

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'total_questions' => 'integer',
            'correct_answers' => 'integer',
            'incorrect_answers' => 'integer',
            'unanswered_count' => 'integer',
            'score' => 'decimal:2',
            'percentage' => 'decimal:2',
            'passed' => 'boolean',
            'rules_snapshot' => 'array',
            'evaluated_at' => 'datetime',
        ];
    }

    /**
     * Attempt evaluated by this record.
     *
     * @return BelongsTo<Attempt, $this>
     */
    public function attempt(): BelongsTo
    {
        return $this->belongsTo(Attempt::class, 'attempt_id');
    }

    /**
     * Student who owns this evaluation.
     *
     * @return BelongsTo<User, $this>
     */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class, 'user_id');
    }

    /**
     * Preparation profile of this evaluation.
     *
     * @return BelongsTo<PreparationProfile, $this>
     */
    public function preparationProfile(): BelongsTo
    {
        return $this->belongsTo(PreparationProfile::class, 'preparation_profile_id');
    }

    /**
     * Dimensional breakdowns (competency, topic, component).
     *
     * @return HasMany<EvaluationBreakdown, $this>
     */
    public function breakdowns(): HasMany
    {
        return $this->hasMany(EvaluationBreakdown::class, 'evaluation_id');
    }
}
