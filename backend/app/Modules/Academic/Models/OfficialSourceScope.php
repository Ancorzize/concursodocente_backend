<?php

namespace App\Modules\Academic\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

#[Fillable([
    'official_source_id',
    'selection_process_id',
    'teaching_position_id',
    'status',
    'effective_from',
    'effective_until',
    'superseded_by_source_id',
    'notes',
])]
class OfficialSourceScope extends Model
{
    protected $table = 'official_source_scopes';

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'effective_from' => 'date',
            'effective_until' => 'date',
        ];
    }

    /**
     * Official source governed by this scope.
     *
     * @return BelongsTo<OfficialSource, $this>
     */
    public function officialSource(): BelongsTo
    {
        return $this->belongsTo(OfficialSource::class, 'official_source_id');
    }

    /**
     * Selection process to which this scope applies.
     *
     * @return BelongsTo<SelectionProcess, $this>
     */
    public function selectionProcess(): BelongsTo
    {
        return $this->belongsTo(SelectionProcess::class, 'selection_process_id');
    }

    /**
     * Teaching position to which this scope applies, if specific.
     *
     * @return BelongsTo<TeachingPosition, $this>
     */
    public function teachingPosition(): BelongsTo
    {
        return $this->belongsTo(TeachingPosition::class, 'teaching_position_id');
    }

    /**
     * Official source that superseded this scope, if applicable.
     *
     * @return BelongsTo<OfficialSource, $this>
     */
    public function supersededBySource(): BelongsTo
    {
        return $this->belongsTo(OfficialSource::class, 'superseded_by_source_id');
    }
}
