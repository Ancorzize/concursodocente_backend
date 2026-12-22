<?php

namespace App\Modules\Contents\Models;

use App\Modules\Academic\Models\OfficialSource;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

#[Fillable([
    'content_id',
    'official_source_id',
    'title',
    'file_name',
    'storage_disk',
    'storage_path',
    'mime_type',
    'size_bytes',
    'checksum',
])]
class ContentAttachment extends Model
{
    protected $table = 'content_attachments';

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'size_bytes' => 'integer',
        ];
    }

    /**
     * Content to which this attachment belongs.
     *
     * @return BelongsTo<Content, $this>
     */
    public function content(): BelongsTo
    {
        return $this->belongsTo(Content::class, 'content_id');
    }

    /**
     * Official source referenced by this attachment, if any.
     *
     * @return BelongsTo<OfficialSource, $this>
     */
    public function officialSource(): BelongsTo
    {
        return $this->belongsTo(OfficialSource::class, 'official_source_id');
    }
}
