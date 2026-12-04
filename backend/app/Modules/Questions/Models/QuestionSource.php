<?php

namespace App\Modules\Questions\Models;

use App\Modules\Academic\Models\OfficialSource;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

#[Fillable([
    'question_id',
    'official_source_id',
    'source_version_snapshot',
    'reference_excerpt',
])]
class QuestionSource extends Model
{
    protected $table = 'question_sources';

    /**
     * Question cited by this source.
     *
     * @return BelongsTo<Question, $this>
     */
    public function question(): BelongsTo
    {
        return $this->belongsTo(Question::class, 'question_id');
    }

    /**
     * Official source documenting this question.
     *
     * @return BelongsTo<OfficialSource, $this>
     */
    public function officialSource(): BelongsTo
    {
        return $this->belongsTo(OfficialSource::class, 'official_source_id');
    }
}
