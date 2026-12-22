<?php

namespace App\Modules\Questions\Models;

use App\Modules\Academic\Models\AssessmentComponent;
use App\Modules\Academic\Models\SelectionProcess;
use App\Modules\Academic\Models\TeachingPosition;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

#[Fillable([
    'question_id',
    'selection_process_id',
    'teaching_position_id',
    'assessment_component_id',
    'is_active',
])]
class QuestionContext extends Model
{
    protected $table = 'question_contexts';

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
     * Question associated with this formal context.
     *
     * @return BelongsTo<Question, $this>
     */
    public function question(): BelongsTo
    {
        return $this->belongsTo(Question::class, 'question_id');
    }

    /**
     * Selection process (convocatoria) for this context.
     *
     * @return BelongsTo<SelectionProcess, $this>
     */
    public function selectionProcess(): BelongsTo
    {
        return $this->belongsTo(SelectionProcess::class, 'selection_process_id');
    }

    /**
     * Teaching position (OPEC) for this context, if specific.
     *
     * @return BelongsTo<TeachingPosition, $this>
     */
    public function teachingPosition(): BelongsTo
    {
        return $this->belongsTo(TeachingPosition::class, 'teaching_position_id');
    }

    /**
     * Assessment component for this context, if specific.
     *
     * @return BelongsTo<AssessmentComponent, $this>
     */
    public function assessmentComponent(): BelongsTo
    {
        return $this->belongsTo(AssessmentComponent::class, 'assessment_component_id');
    }
}
