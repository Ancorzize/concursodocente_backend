<?php

namespace App\Modules\Academic\Resources;

use App\Modules\Academic\Models\SelectionProcess;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin SelectionProcess
 */
class SelectionProcessResource extends JsonResource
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
            'issuing_entity' => $this->issuing_entity,
            'year' => $this->year,
            'description' => $this->description,
            'schedule_summary' => $this->schedule_summary,
            'status' => $this->status,
            'is_active' => (bool) $this->is_active,
            'created_at' => $this->created_at?->toISOString(),
            'updated_at' => $this->updated_at?->toISOString(),
        ];
    }
}
