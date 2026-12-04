<?php

namespace App\Modules\Questions\Resources;

use App\Modules\Academic\Resources\AssessmentComponentResource;
use App\Modules\Academic\Resources\PreparationProfileResource;
use App\Modules\Questions\Models\QuestionPreparationProfile;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin QuestionPreparationProfile
 */
class QuestionPreparationProfileResource extends JsonResource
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
            'preparation_profile_id' => $this->preparation_profile_id,
            'assessment_component_id' => $this->assessment_component_id,
            'preparation_profile' => PreparationProfileResource::make($this->whenLoaded('preparationProfile')),
            'assessment_component' => AssessmentComponentResource::make($this->whenLoaded('assessmentComponent')),
        ];
    }
}
