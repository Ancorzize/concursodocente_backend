<?php

namespace App\Modules\Users\Models;

use App\Models\User;
use App\Modules\Academic\Models\PreparationProfile;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

#[Fillable([
    'user_id',
    'preparation_profile_id',
    'is_active_context',
    'status',
])]
class UserPreparationProfile extends Model
{
    protected $table = 'user_preparation_profiles';

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'is_active_context' => 'boolean',
        ];
    }

    /**
     * User enrolled in this preparation profile.
     *
     * @return BelongsTo<User, $this>
     */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class, 'user_id');
    }

    /**
     * Preparation profile to which the user is subscribed.
     *
     * @return BelongsTo<PreparationProfile, $this>
     */
    public function preparationProfile(): BelongsTo
    {
        return $this->belongsTo(PreparationProfile::class, 'preparation_profile_id');
    }
}
