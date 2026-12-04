<?php

namespace App\Modules\Academic\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

#[Fillable([
    'title',
    'document_type',
    'issuing_entity',
    'document_number',
    'document_year',
    'reference_url',
    'published_at',
    'version_label',
])]
class OfficialSource extends Model
{
    protected $table = 'official_sources';

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'document_year' => 'integer',
            'published_at' => 'date',
        ];
    }

    /**
     * Scopes where this official source applies.
     *
     * @return HasMany<OfficialSourceScope, $this>
     */
    public function scopes(): HasMany
    {
        return $this->hasMany(OfficialSourceScope::class, 'official_source_id');
    }

    /**
     * Scopes where this official source supersedes an earlier document.
     *
     * @return HasMany<OfficialSourceScope, $this>
     */
    public function supersededScopes(): HasMany
    {
        return $this->hasMany(OfficialSourceScope::class, 'superseded_by_source_id');
    }
}
