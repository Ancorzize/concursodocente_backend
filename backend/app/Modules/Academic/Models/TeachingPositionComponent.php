<?php

namespace App\Modules\Academic\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\SoftDeletes;

#[Fillable([
    'teaching_position_test_id',
    'assessment_test_id',
    'assessment_component_id',
    'official_source_id',
    'weight_percentage',
    'minimum_passing_score',
    'display_order',
    'is_active',
])]
class TeachingPositionComponent extends Model
{
    use SoftDeletes;

    protected $table = 'teaching_position_components';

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
            'display_order' => 'integer',
            'is_active' => 'boolean',
        ];
    }

    /**
     * Teaching position test to which this component configuration belongs.
     *
     * @return BelongsTo<TeachingPositionTest, $this>
     */
    public function teachingPositionTest(): BelongsTo
    {
        return $this->belongsTo(TeachingPositionTest::class, 'teaching_position_test_id');
    }

    /**
     * Assessment test associated with this component configuration.
     *
     * @return BelongsTo<AssessmentTest, $this>
     */
    public function assessmentTest(): BelongsTo
    {
        return $this->belongsTo(AssessmentTest::class, 'assessment_test_id');
    }

    /**
     * Assessment component configured for the teaching position test.
     *
     * @return BelongsTo<AssessmentComponent, $this>
     */
    public function assessmentComponent(): BelongsTo
    {
        return $this->belongsTo(AssessmentComponent::class, 'assessment_component_id');
    }

    /**
     * Official source supporting this component configuration, if any.
     *
     * @return BelongsTo<OfficialSource, $this>
     */
    public function officialSource(): BelongsTo
    {
        return $this->belongsTo(OfficialSource::class, 'official_source_id');
    }
}
