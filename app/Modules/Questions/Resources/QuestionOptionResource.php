<?php

namespace App\Modules\Questions\Resources;

use App\Modules\Questions\Models\QuestionOption;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin QuestionOption
 */
class QuestionOptionResource extends JsonResource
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
            'question_id' => $this->question_id,
            'label' => $this->label,
            'option_text' => $this->option_text,
            'is_correct' => (bool) $this->is_correct,
            'display_order' => (int) $this->display_order,
            'is_active' => (bool) $this->is_active,
        ];
    }
}
