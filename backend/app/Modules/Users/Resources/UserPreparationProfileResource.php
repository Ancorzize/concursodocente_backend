<?php

namespace App\Modules\Users\Resources;

use App\Modules\Academic\Resources\PreparationProfileResource;
use App\Modules\Users\Models\UserPreparationProfile;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin UserPreparationProfile
 */
class UserPreparationProfileResource extends JsonResource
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
            'is_active_context' => (bool) $this->is_active_context,
            'status' => $this->status,
            'profile' => PreparationProfileResource::make($this->whenLoaded('preparationProfile')),
            'created_at' => $this->created_at?->toISOString(),
            'updated_at' => $this->updated_at?->toISOString(),
        ];
    }
}
