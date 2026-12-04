<?php

namespace App\Modules\Questions\Models;

use App\Modules\Academic\Models\AssessmentComponent;
use App\Modules\Academic\Models\PreparationProfile;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

#[Fillable([
    'question_id',
    'preparation_profile_id',
    'assessment_component_id',
])]
class QuestionPreparationProfile extends Model
{
    protected $table = 'question_preparation_profiles';

    /**
     * Question associated with this profile link.
     *
     * @return BelongsTo<Question, $this>
     */
    public function question(): BelongsTo
    {
        return $this->belongsTo(Question::class, 'question_id');
    }

    /**
     * Preparation profile associated with the question.
     *
     * @return BelongsTo<PreparationProfile, $this>
     */
    public function preparationProfile(): BelongsTo
    {
        return $this->belongsTo(PreparationProfile::class, 'preparation_profile_id');
    }

    /**
     * Assessment component under which the question applies for this profile, if any.
     *
     * @return BelongsTo<AssessmentComponent, $this>
     */
    public function assessmentComponent(): BelongsTo
    {
        return $this->belongsTo(AssessmentComponent::class, 'assessment_component_id');
    }
}
