<?php

namespace App\Modules\Contents\Models;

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
    'topic_id',
    'title',
    'slug',
    'content_type',
    'scope_type',
    'body_markdown',
    'official_source_id',
    'is_published',
    'display_order',
])]
class Content extends Model
{
    use SoftDeletes;

    protected $table = 'contents';

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'is_published' => 'boolean',
            'display_order' => 'integer',
        ];
    }

    /**
     * Topic to which this content belongs.
     *
     * @return BelongsTo<Topic, $this>
     */
    public function topic(): BelongsTo
    {
        return $this->belongsTo(Topic::class, 'topic_id');
    }

    /**
     * Official source supporting this content, if any.
     *
     * @return BelongsTo<OfficialSource, $this>
     */
    public function officialSource(): BelongsTo
    {
        return $this->belongsTo(OfficialSource::class, 'official_source_id');
    }

    /**
     * Preparation profiles that include this content.
     *
     * @return BelongsToMany<PreparationProfile, $this>
     */
    public function preparationProfiles(): BelongsToMany
    {
        return $this->belongsToMany(
            PreparationProfile::class,
            'content_preparation_profiles',
            'content_id',
            'preparation_profile_id',
        )->withPivot('display_order')->withTimestamps();
    }

    /**
     * Private attachments for this content.
     *
     * @return HasMany<ContentAttachment, $this>
     */
    public function attachments(): HasMany
    {
        return $this->hasMany(ContentAttachment::class, 'content_id');
    }
}
