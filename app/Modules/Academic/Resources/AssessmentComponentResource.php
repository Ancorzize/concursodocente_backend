<?php

namespace App\Modules\Academic\Resources;

use App\Modules\Academic\Models\AssessmentComponent;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin AssessmentComponent
 */
class AssessmentComponentResource extends JsonResource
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
            'assessment_test_id' => $this->assessment_test_id,
            'code' => $this->code,
            'name' => $this->name,
            'scope_type' => $this->scope_type,
            'display_order' => $this->display_order,
            'is_active' => (bool) $this->is_active,
            'assessment_test' => AssessmentTestResource::make($this->whenLoaded('assessmentTest')),
            'selection_process' => SelectionProcessResource::make($this->whenLoaded('selectionProcess')),
            'created_at' => $this->created_at?->toISOString(),
            'updated_at' => $this->updated_at?->toISOString(),
        ];
    }
}
