<?php

namespace App\Modules\Simulations\Models;

use App\Modules\Questions\Models\Question;
use App\Modules\Questions\Models\QuestionOption;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

#[Fillable([
    'attempt_id',
    'question_id',
    'selected_option_id',
    'question_version',
    'is_correct',
    'answered_at',
    'question_snapshot',
    'selected_option_snapshot',
])]
class AttemptAnswer extends Model
{
    protected $table = 'attempt_answers';

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'question_version' => 'integer',
            'is_correct' => 'boolean',
            'answered_at' => 'datetime',
            'question_snapshot' => 'array',
            'selected_option_snapshot' => 'array',
        ];
    }

    /**
     * Attempt to which this answer belongs.
     *
     * @return BelongsTo<Attempt, $this>
     */
    public function attempt(): BelongsTo
    {
        return $this->belongsTo(Attempt::class, 'attempt_id');
    }

    /**
     * Original question in the bank.
     *
     * @return BelongsTo<Question, $this>
     */
    public function question(): BelongsTo
    {
        return $this->belongsTo(Question::class, 'question_id');
    }

    /**
     * Selected option in the bank, if answered.
     *
     * @return BelongsTo<QuestionOption, $this>
     */
    public function selectedOption(): BelongsTo
    {
        return $this->belongsTo(QuestionOption::class, 'selected_option_id');
    }
}
