<?php

namespace App\Modules\Academic\Resources;

use App\Modules\Academic\Models\OfficialSourceScope;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin OfficialSourceScope
 */
class OfficialSourceScopeResource extends JsonResource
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
            'official_source_id' => $this->official_source_id,
            'selection_process_id' => $this->selection_process_id,
            'teaching_position_id' => $this->teaching_position_id,
            'status' => $this->status,
            'effective_from' => $this->effective_from?->toDateString(),
            'effective_until' => $this->effective_until?->toDateString(),
            'superseded_by_source_id' => $this->superseded_by_source_id,
            'notes' => $this->notes,
            'official_source' => OfficialSourceResource::make($this->whenLoaded('officialSource')),
            'selection_process' => SelectionProcessResource::make($this->whenLoaded('selectionProcess')),
            'teaching_position' => TeachingPositionResource::make($this->whenLoaded('teachingPosition')),
            'superseded_by_source' => OfficialSourceResource::make($this->whenLoaded('supersededBySource')),
            'created_at' => $this->created_at?->toISOString(),
            'updated_at' => $this->updated_at?->toISOString(),
        ];
    }
}
