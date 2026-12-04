<?php

namespace App\Modules\Simulations\Resources;

use App\Modules\Evaluations\Resources\EvaluationResource;
use App\Modules\Simulations\Models\Attempt;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin Attempt
 */
class AttemptResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        $answers = $this->whenLoaded('answers');
        $totalQuestions = $answers ? $answers->count() : null;
        $answeredCount = $answers ? $answers->whereNotNull('selected_option_id')->count() : null;

        $timeRemainingSeconds = null;
        $isExpired = false;

        if ($this->time_limit_seconds !== null && $this->started_at !== null) {
            if ($this->isCompleted()) {
                $timeRemainingSeconds = 0;
                $isExpired = false;
            } else {
                $elapsed = now()->diffInSeconds($this->started_at);
                $remaining = $this->time_limit_seconds - $elapsed;
                $timeRemainingSeconds = max(0, $remaining);
                $isExpired = $remaining <= 0;
            }
        }

        return [
            'id' => $this->id,
            'preparation_profile_id' => $this->preparation_profile_id,
            'attempt_type' => $this->attempt_type,
            'simulation_id' => $this->simulation_id,
            'status' => $this->status,
            'started_at' => $this->started_at?->toISOString(),
            'finished_at' => $this->finished_at?->toISOString(),
            'time_limit_seconds' => $this->time_limit_seconds,
            'time_remaining_seconds' => $timeRemainingSeconds,
            'is_expired' => $isExpired,
            'practice_filters' => $this->practice_filters,
            'total_questions' => $totalQuestions,
            'answered_count' => $answeredCount,
            'simulation' => SimulationResource::make($this->whenLoaded('simulation')),
            'evaluation' => EvaluationResource::make($this->whenLoaded('evaluation')),
            'created_at' => $this->created_at?->toISOString(),
        ];
    }
}
