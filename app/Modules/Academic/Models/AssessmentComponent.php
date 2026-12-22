<?php

namespace App\Modules\Academic\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;

#[Fillable([
    'selection_process_id',
    'assessment_test_id',
    'code',
    'name',
    'scope_type',
    'display_order',
    'is_active',
])]
class AssessmentComponent extends Model
{
    use SoftDeletes;

    protected $table = 'assessment_components';

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'display_order' => 'integer',
            'is_active' => 'boolean',
        ];
    }

    /**
     * Selection process to which this assessment component belongs.
     *
     * @return BelongsTo<SelectionProcess, $this>
     */
    public function selectionProcess(): BelongsTo
    {
        return $this->belongsTo(SelectionProcess::class, 'selection_process_id');
    }

    /**
     * Assessment test to which this component belongs.
     *
     * @return BelongsTo<AssessmentTest, $this>
     */
    public function assessmentTest(): BelongsTo
    {
        return $this->belongsTo(AssessmentTest::class, 'assessment_test_id');
    }

    /**
     * Teaching position component configurations referencing this component.
     *
     * @return HasMany<TeachingPositionComponent, $this>
     */
    public function teachingPositionComponents(): HasMany
    {
        return $this->hasMany(TeachingPositionComponent::class, 'assessment_component_id');
    }
}
