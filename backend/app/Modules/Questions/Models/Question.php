<?php

namespace App\Modules\Questions\Models;

use App\Modules\Academic\Models\OfficialSource;
use App\Modules\Academic\Models\PreparationProfile;
use App\Modules\Competencies\Models\Competency;
use App\Modules\Topics\Models\Topic;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Database\Eloquent\SoftDeletes;

#[Fillable([
    'competency_id',
    'topic_id',
    'scope_type',
    'statement',
    'explanation',
    'difficulty',
    'version',
    'is_active',
])]
class Question extends Model
{
    use SoftDeletes;

    protected $table = 'questions';

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'version' => 'integer',
            'is_active' => 'boolean',
        ];
    }

    /**
     * Competency intrinsically associated with this question.
     *
     * @return BelongsTo<Competency, $this>
     */
    public function competency(): BelongsTo
    {
        return $this->belongsTo(Competency::class, 'competency_id');
    }

    /**
     * Topic intrinsically associated with this question.
     *
     * @return BelongsTo<Topic, $this>
     */
    public function topic(): BelongsTo
    {
        return $this->belongsTo(Topic::class, 'topic_id');
    }

    /**
     * All options for this question.
     *
     * @return HasMany<QuestionOption, $this>
     */
    public function options(): HasMany
    {
        return $this->hasMany(QuestionOption::class, 'question_id')->orderBy('display_order');
    }

    /**
     * Active options for this question.
     *
     * @return HasMany<QuestionOption, $this>
     */
    public function activeOptions(): HasMany
    {
        return $this->hasMany(QuestionOption::class, 'question_id')
            ->where('is_active', true)
            ->orderBy('display_order');
    }

    /**
     * The single active correct option for this question.
     *
     * @return HasOne<QuestionOption, $this>
     */
    public function correctOption(): HasOne
    {
        return $this->hasOne(QuestionOption::class, 'question_id')
            ->where('is_correct', true)
            ->where('is_active', true);
    }

    /**
     * Question preparation profile link records.
     *
     * @return HasMany<QuestionPreparationProfile, $this>
     */
    public function questionPreparationProfiles(): HasMany
    {
        return $this->hasMany(QuestionPreparationProfile::class, 'question_id');
    }

    /**
     * Preparation profiles linked to this question.
     *
     * @return BelongsToMany<PreparationProfile, $this>
     */
    public function preparationProfiles(): BelongsToMany
    {
        return $this->belongsToMany(
            PreparationProfile::class,
            'question_preparation_profiles',
            'question_id',
            'preparation_profile_id',
        )->withPivot(['id', 'assessment_component_id'])->withTimestamps();
    }

    /**
     * Formal contexts (process, position, component) linked to this question.
     *
     * @return HasMany<QuestionContext, $this>
     */
    public function contexts(): HasMany
    {
        return $this->hasMany(QuestionContext::class, 'question_id');
    }

    /**
     * Official source citations supporting this question.
     *
     * @return HasMany<QuestionSource, $this>
     */
    public function questionSources(): HasMany
    {
        return $this->hasMany(QuestionSource::class, 'question_id');
    }

    /**
     * Official sources supporting this question.
     *
     * @return BelongsToMany<OfficialSource, $this>
     */
    public function officialSources(): BelongsToMany
    {
        return $this->belongsToMany(
            OfficialSource::class,
            'question_sources',
            'question_id',
            'official_source_id',
        )->withPivot(['source_version_snapshot', 'reference_excerpt'])->withTimestamps();
    }
}
