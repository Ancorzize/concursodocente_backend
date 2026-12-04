<?php

namespace App\Modules\Competencies\Resources;

use App\Modules\Academic\Resources\OfficialSourceResource;
use App\Modules\Competencies\Models\Competency;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin Competency
 */
class CompetencyResource extends JsonResource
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
            'description' => $this->description,
            'scope_type' => $this->scope_type,
            'official_source_id' => $this->official_source_id,
            'is_active' => (bool) $this->is_active,
            'official_source' => OfficialSourceResource::make($this->whenLoaded('officialSource')),
            'created_at' => $this->created_at?->toISOString(),
            'updated_at' => $this->updated_at?->toISOString(),
        ];
    }
}
