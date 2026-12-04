<?php

namespace App\Modules\Topics\Resources;

use App\Modules\Academic\Resources\OfficialSourceResource;
use App\Modules\Competencies\Resources\CompetencyResource;
use App\Modules\Topics\Models\Topic;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin Topic
 */
class TopicResource extends JsonResource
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
            'parent_id' => $this->parent_id,
            'depth' => $this->depth,
            'code' => $this->code,
            'name' => $this->name,
            'description' => $this->description,
            'display_order' => $this->display_order,
            'official_source_id' => $this->official_source_id,
            'is_active' => (bool) $this->is_active,
            'profile_display_order' => $this->whenPivotLoaded('profile_topics', fn (): int => (int) $this->pivot->display_order),
            'competency' => CompetencyResource::make($this->whenLoaded('competency')),
            'parent' => self::make($this->whenLoaded('parent')),
            'children' => self::collection($this->whenLoaded('children')),
            'official_source' => OfficialSourceResource::make($this->whenLoaded('officialSource')),
            'created_at' => $this->created_at?->toISOString(),
            'updated_at' => $this->updated_at?->toISOString(),
        ];
    }
}
