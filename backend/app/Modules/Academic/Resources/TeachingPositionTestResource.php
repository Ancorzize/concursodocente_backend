<?php

namespace App\Modules\Academic\Resources;

use App\Modules\Academic\Models\TeachingPositionTest;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin TeachingPositionTest
 */
class TeachingPositionTestResource extends JsonResource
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
            'assessment_test_id' => $this->assessment_test_id,
            'official_source_id' => $this->official_source_id,
            'nature' => $this->nature,
            'weight_percentage' => $this->weight_percentage,
            'minimum_passing_score' => $this->minimum_passing_score,
            'is_required' => (bool) $this->is_required,
            'display_order' => $this->display_order,
            'is_active' => (bool) $this->is_active,
            'assessment_test' => AssessmentTestResource::make($this->whenLoaded('assessmentTest')),
            'official_source' => OfficialSourceResource::make($this->whenLoaded('officialSource')),
            'created_at' => $this->created_at?->toISOString(),
            'updated_at' => $this->updated_at?->toISOString(),
        ];
    }
}
