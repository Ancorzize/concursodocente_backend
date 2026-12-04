<?php

namespace App\Modules\Evaluations\Resources;

use App\Modules\Evaluations\Models\Evaluation;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin Evaluation
 */
class EvaluationResource extends JsonResource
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
            'attempt_id' => $this->attempt_id,
            'attempt_type' => $this->attempt_type,
            'evaluation_mode' => $this->evaluation_mode,
            'total_questions' => (int) $this->total_questions,
            'correct_answers' => (int) $this->correct_answers,
            'incorrect_answers' => (int) $this->incorrect_answers,
            'unanswered_count' => (int) $this->unanswered_count,
            'score' => (float) $this->score,
            'percentage' => (float) $this->percentage,
            'passed' => $this->passed,
            'rules_snapshot' => $this->rules_snapshot,
            'evaluated_at' => $this->evaluated_at?->toISOString(),
            'breakdowns' => EvaluationBreakdownResource::collection($this->whenLoaded('breakdowns')),
        ];
    }
}
