<?php

namespace App\Modules\Questions\Resources;

use App\Modules\Academic\Resources\OfficialSourceResource;
use App\Modules\Questions\Models\QuestionSource;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin QuestionSource
 */
class QuestionSourceResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'question_id' => $this->question_id,
            'official_source_id' => $this->official_source_id,
            'source_version_snapshot' => $this->source_version_snapshot,
            'reference_excerpt' => $this->reference_excerpt,
            'official_source' => OfficialSourceResource::make($this->whenLoaded('officialSource')),
        ];
    }
}
