<?php

namespace App\Modules\Academic\Models;

use App\Modules\Competencies\Models\Competency;
use App\Modules\Topics\Models\Topic;
use App\Modules\Users\Models\UserPreparationProfile;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;

#[Fillable([
    'code',
    'name',
    'knowledge_area',
    'education_level',
    'description',
    'is_active',
])]
class PreparationProfile extends Model
{
    use SoftDeletes;

    protected $table = 'preparation_profiles';

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'is_active' => 'boolean',
        ];
    }

    /**
     * Teaching positions linked to this preparation profile.
     *
     * @return BelongsToMany<TeachingPosition, $this>
     */
    public function teachingPositions(): BelongsToMany
    {
        return $this->belongsToMany(
            TeachingPosition::class,
            'preparation_profile_positions',
            'preparation_profile_id',
            'teaching_position_id',
        )->withTimestamps();
    }

    /**
     * Assessment components associated with this preparation profile.
     *
     * @return BelongsToMany<AssessmentComponent, $this>
     */
    public function assessmentComponents(): BelongsToMany
    {
        return $this->belongsToMany(
            AssessmentComponent::class,
            'profile_components',
            'preparation_profile_id',
            'assessment_component_id',
        )->withTimestamps();
    }

    /**
     * Competencies associated with this preparation profile.
     *
     * @return BelongsToMany<Competency, $this>
     */
    public function competencies(): BelongsToMany
    {
        return $this->belongsToMany(
            Competency::class,
            'profile_competencies',
            'preparation_profile_id',
            'competency_id',
        )->withTimestamps();
    }

    /**
     * Topics included in the syllabus of this preparation profile.
     *
     * @return BelongsToMany<Topic, $this>
     */
    public function topics(): BelongsToMany
    {
        return $this->belongsToMany(
            Topic::class,
            'profile_topics',
            'preparation_profile_id',
            'topic_id',
        )->withPivot('display_order')->withTimestamps();
    }

    /**
     * User subscriptions to this preparation profile.
     *
     * @return HasMany<UserPreparationProfile, $this>
     */
    public function userPreparationProfiles(): HasMany
    {
        return $this->hasMany(UserPreparationProfile::class, 'preparation_profile_id');
    }

    /**
     * Study contents included in this preparation profile.
     *
     * @return BelongsToMany<\App\Modules\Contents\Models\Content, $this>
     */
    public function contents(): BelongsToMany
    {
        return $this->belongsToMany(
            \App\Modules\Contents\Models\Content::class,
            'content_preparation_profiles',
            'preparation_profile_id',
            'content_id',
        )->withPivot('display_order')->withTimestamps();
    }

    /**
     * Questions linked to this preparation profile.
     *
     * @return BelongsToMany<\App\Modules\Questions\Models\Question, $this>
     */
    public function questions(): BelongsToMany
    {
        return $this->belongsToMany(
            \App\Modules\Questions\Models\Question::class,
            'question_preparation_profiles',
            'preparation_profile_id',
            'question_id',
        )->withPivot(['id', 'assessment_component_id'])->withTimestamps();
    }

    /**
     * Practice and simulation attempts executed under this profile.
     *
     * @return HasMany<\App\Modules\Simulations\Models\Attempt, $this>
     */
    public function attempts(): HasMany
    {
        return $this->hasMany(\App\Modules\Simulations\Models\Attempt::class, 'preparation_profile_id');
    }

    /**
     * Evaluations generated under this preparation profile.
     *
     * @return HasMany<\App\Modules\Evaluations\Models\Evaluation, $this>
     */
    public function evaluations(): HasMany
    {
        return $this->hasMany(\App\Modules\Evaluations\Models\Evaluation::class, 'preparation_profile_id');
    }
}
