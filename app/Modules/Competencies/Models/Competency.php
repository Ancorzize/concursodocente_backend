<?php

namespace App\Modules\Competencies\Models;

use App\Modules\Academic\Models\OfficialSource;
use App\Modules\Academic\Models\PreparationProfile;
use App\Modules\Topics\Models\Topic;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;

#[Fillable([
    'code',
    'name',
    'description',
    'scope_type',
    'official_source_id',
    'is_active',
])]
class Competency extends Model
{
    use SoftDeletes;

    protected $table = 'competencies';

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
     * Official source supporting this competency, if any.
     *
     * @return BelongsTo<OfficialSource, $this>
     */
    public function officialSource(): BelongsTo
    {
        return $this->belongsTo(OfficialSource::class, 'official_source_id');
    }

    /**
     * Topics belonging to this competency.
     *
     * @return HasMany<Topic, $this>
     */
    public function topics(): HasMany
    {
        return $this->hasMany(Topic::class, 'competency_id');
    }

    /**
     * Preparation profiles associated with this competency.
     *
     * @return BelongsToMany<PreparationProfile, $this>
     */
    public function preparationProfiles(): BelongsToMany
    {
        return $this->belongsToMany(
            PreparationProfile::class,
            'profile_competencies',
            'competency_id',
            'preparation_profile_id',
        )->withTimestamps();
    }

    /**
     * Questions classified under this competency.
     *
     * @return HasMany<\App\Modules\Questions\Models\Question, $this>
     */
    public function questions(): HasMany
    {
        return $this->hasMany(\App\Modules\Questions\Models\Question::class, 'competency_id');
    }
}
