<?php

namespace App\Modules\Academic\Resources;

use App\Modules\Academic\Models\OfficialSource;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin OfficialSource
 */
class OfficialSourceResource extends JsonResource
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
            'title' => $this->title,
            'document_type' => $this->document_type,
            'issuing_entity' => $this->issuing_entity,
            'document_number' => $this->document_number,
            'document_year' => $this->document_year,
            'reference_url' => $this->reference_url,
            'published_at' => $this->published_at?->toDateString(),
            'version_label' => $this->version_label,
            'created_at' => $this->created_at?->toISOString(),
            'updated_at' => $this->updated_at?->toISOString(),
        ];
    }
}
