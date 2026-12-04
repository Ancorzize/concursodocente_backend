<?php

namespace App\Modules\Users\Services;

use App\Models\User;
use App\Modules\Academic\Models\PreparationProfile;
use App\Modules\Users\Models\UserPreparationProfile;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class UserPreparationProfileService
{
    /**
     * Enroll a user in a preparation profile, reactivating an archived enrollment if it already exists.
     *
     * @throws ValidationException
     */
    public function enroll(
        User $user,
        PreparationProfile $profile,
        bool $setAsActive = false,
    ): UserPreparationProfile {
        return DB::transaction(function () use ($user, $profile, $setAsActive): UserPreparationProfile {
            /** @var User $lockedUser */
            $lockedUser = User::query()
                ->whereKey($user->id)
                ->lockForUpdate()
                ->firstOrFail();

            $freshProfile = PreparationProfile::query()
                ->whereKey($profile->id)
                ->first();

            if ($freshProfile === null || ! $freshProfile->is_active) {
                throw ValidationException::withMessages([
                    'preparation_profile_id' => ['El perfil de preparación no existe o no se encuentra activo.'],
                ]);
            }

            $existing = UserPreparationProfile::query()
                ->where('user_id', $lockedUser->id)
                ->where('preparation_profile_id', $freshProfile->id)
                ->lockForUpdate()
                ->first();

            if ($setAsActive) {
                $this->clearActiveContextForUser($lockedUser->id, $existing?->id);
            }

            if ($existing !== null) {
                $existing->status = 'active';

                if ($setAsActive) {
                    $existing->is_active_context = true;
                }

                $existing->save();

                return $existing->refresh();
            }

            return UserPreparationProfile::query()->create([
                'user_id' => $lockedUser->id,
                'preparation_profile_id' => $freshProfile->id,
                'is_active_context' => $setAsActive,
                'status' => 'active',
            ]);
        });
    }

    /**
     * Switch the active preparation profile context for a user.
     *
     * @throws ValidationException
     */
    public function setActiveContext(User $user, int $preparationProfileId): UserPreparationProfile
    {
        return DB::transaction(function () use ($user, $preparationProfileId): UserPreparationProfile {
            /** @var User $lockedUser */
            $lockedUser = User::query()
                ->whereKey($user->id)
                ->lockForUpdate()
                ->firstOrFail();

            $profile = PreparationProfile::query()
                ->whereKey($preparationProfileId)
                ->first();

            if ($profile === null || ! $profile->is_active) {
                throw ValidationException::withMessages([
                    'preparation_profile_id' => ['El perfil de preparación no existe o no se encuentra activo.'],
                ]);
            }

            $enrollment = UserPreparationProfile::query()
                ->where('user_id', $lockedUser->id)
                ->where('preparation_profile_id', $preparationProfileId)
                ->lockForUpdate()
                ->first();

            if ($enrollment === null) {
                throw ValidationException::withMessages([
                    'preparation_profile_id' => ['El usuario no se encuentra inscrito en el perfil de preparación indicado.'],
                ]);
            }

            if ($enrollment->status !== 'active') {
                throw ValidationException::withMessages([
                    'status' => ['No se puede activar una inscripción archivada; debe reactivarse previamente mediante inscripción.'],
                ]);
            }

            if ($enrollment->is_active_context) {
                return $enrollment;
            }

            $this->clearActiveContextForUser($lockedUser->id, $enrollment->id);

            $enrollment->is_active_context = true;
            $enrollment->save();

            return $enrollment->refresh();
        });
    }

    /**
     * Archive a user's preparation profile enrollment while preserving all historical activity.
     *
     * @throws ValidationException
     */
    public function archive(User $user, int $preparationProfileId): UserPreparationProfile
    {
        return DB::transaction(function () use ($user, $preparationProfileId): UserPreparationProfile {
            /** @var User $lockedUser */
            $lockedUser = User::query()
                ->whereKey($user->id)
                ->lockForUpdate()
                ->firstOrFail();

            $enrollment = UserPreparationProfile::query()
                ->where('user_id', $lockedUser->id)
                ->where('preparation_profile_id', $preparationProfileId)
                ->lockForUpdate()
                ->first();

            if ($enrollment === null) {
                throw ValidationException::withMessages([
                    'preparation_profile_id' => ['No existe una inscripción para el usuario en el perfil de preparación indicado.'],
                ]);
            }

            $enrollment->is_active_context = false;
            $enrollment->status = 'archived';
            $enrollment->save();

            return $enrollment->refresh();
        });
    }

    /**
     * Deactivate any currently active profile context for the given user.
     */
    private function clearActiveContextForUser(int $userId, ?int $ignoreEnrollmentId = null): void
    {
        $query = UserPreparationProfile::query()
            ->where('user_id', $userId)
            ->where('is_active_context', true);

        if ($ignoreEnrollmentId !== null) {
            $query->whereKeyNot($ignoreEnrollmentId);
        }

        $query->update([
            'is_active_context' => false,
            'updated_at' => now(),
        ]);
    }
}
