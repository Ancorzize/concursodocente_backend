<?php

namespace App\Modules\Academic\Resources;

use App\Modules\Academic\Models\TeachingPosition;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin TeachingPosition
 */
class TeachingPositionResource extends JsonResource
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
            'opec_code' => $this->opec_code,
            'title' => $this->title,
            'education_level' => $this->education_level,
            'knowledge_area' => $this->knowledge_area,
            'education_requirements' => $this->education_requirements,
            'experience_requirements' => $this->experience_requirements,
            'functions_summary' => $this->functions_summary,
            'is_active' => (bool) $this->is_active,
            'selection_process' => SelectionProcessResource::make($this->whenLoaded('selectionProcess')),
            'created_at' => $this->created_at?->toISOString(),
            'updated_at' => $this->updated_at?->toISOString(),
        ];
    }
}
