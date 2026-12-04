<?php

namespace App\Modules\Contents\Resources;

use App\Modules\Academic\Resources\OfficialSourceResource;
use App\Modules\Academic\Resources\PreparationProfileResource;
use App\Modules\Contents\Models\Content;
use App\Modules\Topics\Resources\TopicResource;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin Content
 */
class ContentResource extends JsonResource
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
            'topic_id' => $this->topic_id,
            'title' => $this->title,
            'slug' => $this->slug,
            'content_type' => $this->content_type,
            'scope_type' => $this->scope_type,
            'body_markdown' => $this->body_markdown,
            'official_source_id' => $this->official_source_id,
            'is_published' => (bool) $this->is_published,
            'display_order' => (int) $this->display_order,
            'topic' => TopicResource::make($this->whenLoaded('topic')),
            'official_source' => OfficialSourceResource::make($this->whenLoaded('officialSource')),
            'preparation_profiles' => PreparationProfileResource::collection($this->whenLoaded('preparationProfiles')),
            'attachments' => ContentAttachmentResource::collection($this->whenLoaded('attachments')),
            'created_at' => $this->created_at?->toISOString(),
            'updated_at' => $this->updated_at?->toISOString(),
        ];
    }
}
