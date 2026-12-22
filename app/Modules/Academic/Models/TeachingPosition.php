<?php

namespace App\Modules\Academic\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;

#[Fillable([
    'selection_process_id',
    'opec_code',
    'title',
    'education_level',
    'knowledge_area',
    'education_requirements',
    'experience_requirements',
    'functions_summary',
    'is_active',
])]
class TeachingPosition extends Model
{
    use SoftDeletes;

    protected $table = 'teaching_positions';

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'is_active' => 'boolean',
        ];
    }

    /**
     * Selection process to which this teaching position belongs.
     *
     * @return BelongsTo<SelectionProcess, $this>
     */
    public function selectionProcess(): BelongsTo
    {
        return $this->belongsTo(SelectionProcess::class, 'selection_process_id');
    }

    /**
     * Official source scopes specific to this teaching position.
     *
     * @return HasMany<OfficialSourceScope, $this>
     */
    public function officialSourceScopes(): HasMany
    {
        return $this->hasMany(OfficialSourceScope::class, 'teaching_position_id');
    }
}
