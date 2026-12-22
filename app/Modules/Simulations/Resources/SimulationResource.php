<?php

namespace App\Modules\Simulations\Resources;

use App\Modules\Academic\Resources\AssessmentTestResource;
use App\Modules\Academic\Resources\PreparationProfileResource;
use App\Modules\Academic\Resources\SelectionProcessResource;
use App\Modules\Academic\Resources\TeachingPositionResource;
use App\Modules\Simulations\Models\Simulation;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin Simulation
 */
class SimulationResource extends JsonResource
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
            'preparation_profile_id' => $this->preparation_profile_id,
            'assessment_test_id' => $this->assessment_test_id,
            'title' => $this->title,
            'description' => $this->description,
            'time_limit_minutes' => $this->time_limit_minutes,
            'total_questions' => (int) $this->total_questions,
            'rules_config' => $this->rules_config,
            'is_active' => (bool) $this->is_active,
            'selection_process' => SelectionProcessResource::make($this->whenLoaded('selectionProcess')),
            'teaching_position' => TeachingPositionResource::make($this->whenLoaded('teachingPosition')),
            'preparation_profile' => PreparationProfileResource::make($this->whenLoaded('preparationProfile')),
            'assessment_test' => AssessmentTestResource::make($this->whenLoaded('assessmentTest')),
            'created_at' => $this->created_at?->toISOString(),
            'updated_at' => $this->updated_at?->toISOString(),
        ];
    }
}
