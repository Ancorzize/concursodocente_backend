<?php

namespace App\Modules\Academic\Resources;

use App\Modules\Academic\Models\TeachingPositionComponent;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin TeachingPositionComponent
 */
class TeachingPositionComponentResource extends JsonResource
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
            'teaching_position_test_id' => $this->teaching_position_test_id,
            'assessment_test_id' => $this->assessment_test_id,
            'assessment_component_id' => $this->assessment_component_id,
            'official_source_id' => $this->official_source_id,
            'weight_percentage' => $this->weight_percentage,
            'minimum_passing_score' => $this->minimum_passing_score,
            'display_order' => $this->display_order,
            'is_active' => (bool) $this->is_active,
            'assessment_component' => AssessmentComponentResource::make($this->whenLoaded('assessmentComponent')),
            'official_source' => OfficialSourceResource::make($this->whenLoaded('officialSource')),
            'created_at' => $this->created_at?->toISOString(),
            'updated_at' => $this->updated_at?->toISOString(),
        ];
    }
}
