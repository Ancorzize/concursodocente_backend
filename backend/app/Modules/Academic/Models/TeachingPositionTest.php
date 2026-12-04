<?php

namespace App\Modules\Academic\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;

#[Fillable([
    'selection_process_id',
    'teaching_position_id',
    'assessment_test_id',
    'official_source_id',
    'nature',
    'weight_percentage',
    'minimum_passing_score',
    'is_required',
    'display_order',
    'is_active',
])]
class TeachingPositionTest extends Model
{
    use SoftDeletes;

    protected $table = 'teaching_position_tests';

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'weight_percentage' => 'decimal:2',
            'minimum_passing_score' => 'decimal:2',
            'is_required' => 'boolean',
            'display_order' => 'integer',
            'is_active' => 'boolean',
        ];
    }

    /**
     * Selection process to which this configuration belongs.
     *
     * @return BelongsTo<SelectionProcess, $this>
     */
    public function selectionProcess(): BelongsTo
    {
        return $this->belongsTo(SelectionProcess::class, 'selection_process_id');
    }

    /**
     * Teaching position to which this test configuration applies.
     *
     * @return BelongsTo<TeachingPosition, $this>
     */
    public function teachingPosition(): BelongsTo
    {
        return $this->belongsTo(TeachingPosition::class, 'teaching_position_id');
    }

    /**
     * Assessment test configured for the teaching position.
     *
     * @return BelongsTo<AssessmentTest, $this>
     */
    public function assessmentTest(): BelongsTo
    {
        return $this->belongsTo(AssessmentTest::class, 'assessment_test_id');
    }

    /**
     * Official source supporting this test configuration, if any.
     *
     * @return BelongsTo<OfficialSource, $this>
     */
    public function officialSource(): BelongsTo
    {
        return $this->belongsTo(OfficialSource::class, 'official_source_id');
    }

    /**
     * Component configurations associated with this teaching position test.
     *
     * @return HasMany<TeachingPositionComponent, $this>
     */
    public function components(): HasMany
    {
        return $this->hasMany(TeachingPositionComponent::class, 'teaching_position_test_id');
    }
}
