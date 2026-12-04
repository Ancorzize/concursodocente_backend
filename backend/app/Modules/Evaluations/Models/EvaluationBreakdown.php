<?php

namespace App\Modules\Evaluations\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

#[Fillable([
    'evaluation_id',
    'dimension_type',
    'dimension_id',
    'dimension_name_snapshot',
    'total_questions',
    'correct_answers',
    'percentage',
    'weight_snapshot',
])]
class EvaluationBreakdown extends Model
{
    protected $table = 'evaluation_breakdowns';

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'dimension_id' => 'integer',
            'total_questions' => 'integer',
            'correct_answers' => 'integer',
            'percentage' => 'decimal:2',
            'weight_snapshot' => 'decimal:2',
        ];
    }

    /**
     * Evaluation to which this breakdown belongs.
     *
     * @return BelongsTo<Evaluation, $this>
     */
    public function evaluation(): BelongsTo
    {
        return $this->belongsTo(Evaluation::class, 'evaluation_id');
    }
}
