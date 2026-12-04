<?php

namespace App\Modules\Questions\Resources;

use App\Modules\Competencies\Resources\CompetencyResource;
use App\Modules\Questions\Models\Question;
use App\Modules\Topics\Resources\TopicResource;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin Question
 */
class QuestionResource extends JsonResource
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
            'competency_id' => $this->competency_id,
            'topic_id' => $this->topic_id,
            'scope_type' => $this->scope_type,
            'statement' => $this->statement,
            'explanation' => $this->explanation,
            'difficulty' => $this->difficulty,
            'version' => (int) $this->version,
            'is_active' => (bool) $this->is_active,
            'competency' => CompetencyResource::make($this->whenLoaded('competency')),
            'topic' => TopicResource::make($this->whenLoaded('topic')),
            'options' => QuestionOptionResource::collection($this->whenLoaded('options')),
            'preparation_profiles' => QuestionPreparationProfileResource::collection($this->whenLoaded('questionPreparationProfiles')),
            'contexts' => QuestionContextResource::collection($this->whenLoaded('contexts')),
            'sources' => QuestionSourceResource::collection($this->whenLoaded('questionSources')),
            'created_at' => $this->created_at?->toISOString(),
            'updated_at' => $this->updated_at?->toISOString(),
        ];
    }
}
