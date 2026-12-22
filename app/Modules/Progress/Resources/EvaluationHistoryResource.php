<?php

namespace App\Modules\Progress\Resources;

use App\Modules\Evaluations\Models\Evaluation;
use App\Modules\Evaluations\Resources\EvaluationBreakdownResource;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin Evaluation
 */
class EvaluationHistoryResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        $attempt = $this->attempt;
        $simulation = $attempt?->simulation;

        $timeSpentSeconds = null;
        if ($attempt && $attempt->started_at && $attempt->finished_at) {
            $timeSpentSeconds = $attempt->finished_at->diffInSeconds($attempt->started_at);
        }

        return [
            'id' => $this->id,
            'attempt_id' => $this->attempt_id,
            'attempt_type' => $this->attempt_type,
            'evaluation_mode' => $this->evaluation_mode,
            'simulation' => $simulation ? [
                'id' => $simulation->id,
                'title' => $simulation->title,
                'time_limit_minutes' => $simulation->time_limit_minutes,
            ] : null,
            'total_questions' => (int) $this->total_questions,
            'correct_answers' => (int) $this->correct_answers,
            'incorrect_answers' => (int) $this->incorrect_answers,
            'unanswered_count' => (int) $this->unanswered_count,
            'score' => (float) $this->score,
            'percentage' => (float) $this->percentage,
            'passed' => $this->passed,
            'started_at' => $attempt?->started_at?->toISOString(),
            'finished_at' => $attempt?->finished_at?->toISOString(),
            'time_spent_seconds' => $timeSpentSeconds,
            'evaluated_at' => $this->evaluated_at?->toISOString(),
            'breakdowns' => EvaluationBreakdownResource::collection($this->whenLoaded('breakdowns')),
        ];
    }
}
