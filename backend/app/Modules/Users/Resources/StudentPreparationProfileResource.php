<?php

namespace App\Modules\Users\Resources;

use App\Modules\Academic\Models\PreparationProfile;
use App\Modules\Users\Models\UserPreparationProfile;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin PreparationProfile
 */
class StudentPreparationProfileResource extends JsonResource
{
    public function __construct(
        PreparationProfile $resource,
        private readonly ?UserPreparationProfile $enrollment = null,
    ) {
        parent::__construct($resource);
    }

    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        $enrollment = $this->enrollment;

        return [
            'id' => $this->id,
            'code' => $this->code,
            'name' => $this->name,
            'knowledge_area' => $this->knowledge_area,
            'education_level' => $this->education_level,
            'description' => $this->description,
            'is_active' => (bool) $this->is_active,
            'is_enrolled' => $enrollment !== null,
            'is_active_context' => $enrollment ? (bool) $enrollment->is_active_context : false,
            'enrollment_status' => $enrollment?->status,
            'enrollment' => $enrollment ? [
                'id' => $enrollment->id,
                'status' => $enrollment->status,
                'is_active_context' => (bool) $enrollment->is_active_context,
                'created_at' => $enrollment->created_at?->toISOString(),
                'updated_at' => $enrollment->updated_at?->toISOString(),
            ] : null,
        ];
    }
}
