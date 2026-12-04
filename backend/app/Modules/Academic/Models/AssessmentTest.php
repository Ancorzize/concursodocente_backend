<?php

namespace App\Modules\Academic\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;

#[Fillable([
    'selection_process_id',
    'code',
    'name',
    'description',
    'display_order',
    'is_active',
])]
class AssessmentTest extends Model
{
    use SoftDeletes;

    protected $table = 'assessment_tests';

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
     * Selection process to which this assessment test belongs.
     *
     * @return BelongsTo<SelectionProcess, $this>
     */
    public function selectionProcess(): BelongsTo
    {
        return $this->belongsTo(SelectionProcess::class, 'selection_process_id');
    }

    /**
     * Components belonging to this assessment test.
     *
     * @return HasMany<AssessmentComponent, $this>
     */
    public function components(): HasMany
    {
        return $this->hasMany(AssessmentComponent::class, 'assessment_test_id');
    }

    /**
     * Teaching position test configurations referencing this test.
     *
     * @return HasMany<TeachingPositionTest, $this>
     */
    public function teachingPositionTests(): HasMany
    {
        return $this->hasMany(TeachingPositionTest::class, 'assessment_test_id');
    }
}
