<?php

namespace App\Modules\Academic\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;

#[Fillable([
    'code',
    'name',
    'issuing_entity',
    'year',
    'description',
    'schedule_summary',
    'status',
    'is_active',
])]
class SelectionProcess extends Model
{
    use SoftDeletes;

    protected $table = 'selection_processes';

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'year' => 'integer',
            'is_active' => 'boolean',
        ];
    }

    /**
     * Teaching positions belonging to this selection process.
     *
     * @return HasMany<TeachingPosition, $this>
     */
    public function teachingPositions(): HasMany
    {
        return $this->hasMany(TeachingPosition::class, 'selection_process_id');
    }

    /**
     * Official source scopes applicable to this selection process.
     *
     * @return HasMany<OfficialSourceScope, $this>
     */
    public function officialSourceScopes(): HasMany
    {
        return $this->hasMany(OfficialSourceScope::class, 'selection_process_id');
    }
}
