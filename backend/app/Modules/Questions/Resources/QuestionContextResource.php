<?php

namespace App\Modules\Questions\Resources;

use App\Modules\Academic\Resources\AssessmentComponentResource;
use App\Modules\Academic\Resources\SelectionProcessResource;
use App\Modules\Academic\Resources\TeachingPositionResource;
use App\Modules\Questions\Models\QuestionContext;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin QuestionContext
 */
class QuestionContextResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'selection_process_id' => $this->selection_process_id,
            'teaching_position_id' => $this->teaching_position_id,
            'assessment_component_id' => $this->assessment_component_id,
            'is_active' => (bool) $this->is_active,
            'selection_process' => SelectionProcessResource::make($this->whenLoaded('selectionProcess')),
            'teaching_position' => TeachingPositionResource::make($this->whenLoaded('teachingPosition')),
            'assessment_component' => AssessmentComponentResource::make($this->whenLoaded('assessmentComponent')),
        ];
    }
}
