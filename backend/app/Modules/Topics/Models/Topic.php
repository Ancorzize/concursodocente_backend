<?php

namespace App\Modules\Topics\Models;

use App\Modules\Academic\Models\OfficialSource;
use App\Modules\Academic\Models\PreparationProfile;
use App\Modules\Competencies\Models\Competency;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;

#[Fillable([
    'competency_id',
    'parent_id',
    'depth',
    'code',
    'name',
    'description',
    'display_order',
    'official_source_id',
    'is_active',
])]
class Topic extends Model
{
    use SoftDeletes;

    protected $table = 'topics';

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'depth' => 'integer',
            'display_order' => 'integer',
            'is_active' => 'boolean',
        ];
    }

    /**
     * Competency to which this topic belongs.
     *
     * @return BelongsTo<Competency, $this>
     */
    public function competency(): BelongsTo
    {
        return $this->belongsTo(Competency::class, 'competency_id');
    }

    /**
     * Official source supporting this topic, if any.
     *
     * @return BelongsTo<OfficialSource, $this>
     */
    public function officialSource(): BelongsTo
    {
        return $this->belongsTo(OfficialSource::class, 'official_source_id');
    }

    /**
     * Parent topic in the hierarchy, if this is a subtopic.
     *
     * @return BelongsTo<Topic, $this>
     */
    public function parent(): BelongsTo
    {
        return $this->belongsTo(self::class, 'parent_id');
    }

    /**
     * Child subtopics directly under this topic.
     *
     * @return HasMany<Topic, $this>
     */
    public function children(): HasMany
    {
        return $this->hasMany(self::class, 'parent_id');
    }

    /**
     * Preparation profiles that include this topic in their syllabus.
     *
     * @return BelongsToMany<PreparationProfile, $this>
     */
    public function preparationProfiles(): BelongsToMany
    {
        return $this->belongsToMany(
            PreparationProfile::class,
            'profile_topics',
            'topic_id',
            'preparation_profile_id',
        )->withPivot('display_order')->withTimestamps();
    }

    /**
     * Study contents belonging to this topic.
     *
     * @return HasMany<\App\Modules\Contents\Models\Content, $this>
     */
    public function contents(): HasMany
    {
        return $this->hasMany(\App\Modules\Contents\Models\Content::class, 'topic_id');
    }

    /**
     * Questions classified under this topic.
     *
     * @return HasMany<\App\Modules\Questions\Models\Question, $this>
     */
    public function questions(): HasMany
    {
        return $this->hasMany(\App\Modules\Questions\Models\Question::class, 'topic_id');
    }
}
