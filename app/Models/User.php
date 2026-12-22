<?php

namespace App\Models;

// use Illuminate\Contracts\Auth\MustVerifyEmail;
use App\Modules\Academic\Models\PreparationProfile;
use App\Modules\Roles\Models\Role;
use App\Modules\Users\Models\UserPreparationProfile;
use Database\Factories\UserFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Hidden;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;

#[Fillable(['name', 'email', 'password', 'is_active'])]
#[Hidden(['password', 'remember_token'])]
class User extends Authenticatable
{
    /** @use HasFactory<UserFactory> */
    use HasFactory, Notifiable;

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
            'is_active' => 'boolean',
        ];
    }

    /**
     * Roles assigned to this user.
     *
     * @return BelongsToMany<Role, $this>
     */
    public function roles(): BelongsToMany
    {
        return $this->belongsToMany(Role::class, 'user_roles')->withTimestamps();
    }

    /**
     * Preparation profile subscriptions for this user.
     *
     * @return HasMany<UserPreparationProfile, $this>
     */
    public function userPreparationProfiles(): HasMany
    {
        return $this->hasMany(UserPreparationProfile::class, 'user_id');
    }

    /**
     * Preparation profiles in which this user is enrolled.
     *
     * @return BelongsToMany<PreparationProfile, $this>
     */
    public function preparationProfiles(): BelongsToMany
    {
        return $this->belongsToMany(
            PreparationProfile::class,
            'user_preparation_profiles',
            'user_id',
            'preparation_profile_id',
        )->withPivot(['id', 'is_active_context', 'status'])->withTimestamps();
    }

    /**
     * Practice and simulation attempts executed by this user.
     *
     * @return HasMany<\App\Modules\Simulations\Models\Attempt, $this>
     */
    public function attempts(): HasMany
    {
        return $this->hasMany(\App\Modules\Simulations\Models\Attempt::class, 'user_id');
    }

    /**
     * Evaluations received by this user.
     *
     * @return HasMany<\App\Modules\Evaluations\Models\Evaluation, $this>
     */
    public function evaluations(): HasMany
    {
        return $this->hasMany(\App\Modules\Evaluations\Models\Evaluation::class, 'user_id');
    }
}
