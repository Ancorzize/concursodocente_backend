<?php

namespace App\Modules\Simulations\Resources;

use App\Modules\Simulations\Models\AttemptAnswer;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin AttemptAnswer
 */
class AttemptQuestionResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        $snapshot = (array) $this->question_snapshot;
        $attempt = $this->attempt;
        $isCompleted = $attempt && $attempt->isCompleted();

        $rawOptions = (array) ($snapshot['options'] ?? []);
        $options = array_map(static function (array $opt) use ($isCompleted): array {
            $data = [
                'id' => $opt['id'],
                'label' => $opt['label'],
                'option_text' => $opt['option_text'],
            ];

            if ($isCompleted) {
                $data['is_correct'] = (bool) ($opt['is_correct'] ?? false);
            }

            return $data;
        }, $rawOptions);

        $response = [
            'question_id' => $this->question_id,
            'question_version' => (int) $this->question_version,
            'statement' => $snapshot['statement'] ?? '',
            'options' => $options,
            'competency' => $snapshot['competency'] ?? null,
            'topic' => $snapshot['topic'] ?? null,
            'selected_option_id' => $this->selected_option_id,
            'selected_option' => $this->selected_option_snapshot,
            'is_answered' => $this->selected_option_id !== null,
            'answered_at' => $this->answered_at?->toISOString(),
        ];

        if ($isCompleted) {
            $response['is_correct'] = $this->is_correct;
            $response['explanation'] = $snapshot['explanation'] ?? null;
            $response['correct_option_id'] = $snapshot['correct_option_id'] ?? null;
            $response['correct_option_label'] = $snapshot['correct_option_label'] ?? null;
        }

        return $response;
    }
}
