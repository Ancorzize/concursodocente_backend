<?php

namespace App\Modules\Academic\Resources;

use App\Modules\Academic\Models\PreparationProfile;
use App\Modules\Competencies\Resources\CompetencyResource;
use App\Modules\Topics\Resources\TopicResource;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin PreparationProfile
 */
class PreparationProfileResource extends JsonResource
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
            'code' => $this->code,
            'name' => $this->name,
            'knowledge_area' => $this->knowledge_area,
            'education_level' => $this->education_level,
            'description' => $this->description,
            'is_active' => (bool) $this->is_active,
            'teaching_positions' => TeachingPositionResource::collection($this->whenLoaded('teachingPositions')),
            'assessment_components' => AssessmentComponentResource::collection($this->whenLoaded('assessmentComponents')),
            'competencies' => CompetencyResource::collection($this->whenLoaded('competencies')),
            'topics' => TopicResource::collection($this->whenLoaded('topics')),
            'created_at' => $this->created_at?->toISOString(),
            'updated_at' => $this->updated_at?->toISOString(),
        ];
    }
}
