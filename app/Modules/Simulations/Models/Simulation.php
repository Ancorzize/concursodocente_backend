<?php

namespace App\Modules\Simulations\Models;

use App\Modules\Academic\Models\AssessmentTest;
use App\Modules\Academic\Models\PreparationProfile;
use App\Modules\Academic\Models\SelectionProcess;
use App\Modules\Academic\Models\TeachingPosition;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;

#[Fillable([
    'selection_process_id',
    'teaching_position_id',
    'preparation_profile_id',
    'assessment_test_id',
    'title',
    'description',
    'time_limit_minutes',
    'total_questions',
    'rules_config',
    'is_active',
])]
class Simulation extends Model
{
    use SoftDeletes;

    protected $table = 'simulations';

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'time_limit_minutes' => 'integer',
            'total_questions' => 'integer',
            'rules_config' => 'array',
            'is_active' => 'boolean',
        ];
    }

    /**
     * Selection process (convocatoria) for this simulation.
     *
     * @return BelongsTo<SelectionProcess, $this>
     */
    public function selectionProcess(): BelongsTo
    {
        return $this->belongsTo(SelectionProcess::class, 'selection_process_id');
    }

    /**
     * Teaching position (OPEC) for this simulation, if specific.
     *
     * @return BelongsTo<TeachingPosition, $this>
     */
    public function teachingPosition(): BelongsTo
    {
        return $this->belongsTo(TeachingPosition::class, 'teaching_position_id');
    }

    /**
     * Preparation profile to which this simulation belongs.
     *
     * @return BelongsTo<PreparationProfile, $this>
     */
    public function preparationProfile(): BelongsTo
    {
        return $this->belongsTo(PreparationProfile::class, 'preparation_profile_id');
    }

    /**
     * Assessment test for this simulation, if specific.
     *
     * @return BelongsTo<AssessmentTest, $this>
     */
    public function assessmentTest(): BelongsTo
    {
        return $this->belongsTo(AssessmentTest::class, 'assessment_test_id');
    }

    /**
     * Attempts executed under this simulation configuration.
     *
     * @return HasMany<Attempt, $this>
     */
    public function attempts(): HasMany
    {
        return $this->hasMany(Attempt::class, 'simulation_id');
    }
}
