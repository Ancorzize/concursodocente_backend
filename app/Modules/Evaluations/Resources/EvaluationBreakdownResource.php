<?php

namespace App\Modules\Evaluations\Resources;

use App\Modules\Evaluations\Models\EvaluationBreakdown;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin EvaluationBreakdown
 */
class EvaluationBreakdownResource extends JsonResource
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
            'dimension_type' => $this->dimension_type,
            'dimension_id' => $this->dimension_id,
            'dimension_name' => $this->dimension_name_snapshot,
            'total_questions' => (int) $this->total_questions,
            'correct_answers' => (int) $this->correct_answers,
            'percentage' => (float) $this->percentage,
        ];
    }
}
