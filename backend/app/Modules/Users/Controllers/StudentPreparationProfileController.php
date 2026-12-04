<?php

namespace App\Modules\Users\Controllers;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Modules\Academic\Models\PreparationProfile;
use App\Modules\Users\Models\UserPreparationProfile;
use App\Modules\Users\Requests\EnrollPreparationProfileRequest;
use App\Modules\Users\Resources\StudentPreparationProfileResource;
use App\Modules\Users\Resources\UserPreparationProfileResource;
use App\Modules\Users\Services\UserPreparationProfileService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class StudentPreparationProfileController extends Controller
{
    public function __construct(
        private readonly UserPreparationProfileService $enrollmentService,
    ) {}

    /**
     * List preparation profiles available and enrolled for the authenticated student.
     */
    public function index(Request $request): JsonResponse
    {
        /** @var User $user */
        $user = $request->user();

        $enrollments = UserPreparationProfile::query()
            ->where('user_id', $user->id)
            ->get()
            ->keyBy('preparation_profile_id');

        $query = PreparationProfile::query()
            ->where('is_active', true)
            ->orderBy('name');

        if ($request->boolean('enrolled_only')) {
            $enrolledIds = $enrollments->keys()->all();
            $query->whereIn('id', $enrolledIds);
        }

        $profiles = $query->get();

        $activeProfileId = null;

        $items = $profiles->map(function (PreparationProfile $profile) use ($enrollments, &$activeProfileId, $request): array {
            $enrollment = $enrollments->get($profile->id);
            if ($enrollment !== null && $enrollment->is_active_context) {
                $activeProfileId = $profile->id;
            }

            return (new StudentPreparationProfileResource($profile, $enrollment))->resolve($request);
        });

        return response()->json([
            'status' => 'success',
            'message' => 'Perfiles de preparación consultados correctamente.',
            'data' => $items,
            'meta' => [
                'total_available' => $profiles->count(),
                'total_enrolled' => $enrollments->where('status', 'active')->count(),
                'active_profile_id' => $activeProfileId,
            ],
        ], 200);
    }

    /**
     * Enroll in a preparation profile (idempotent, reactivates archived enrollment).
     */
    public function enroll(EnrollPreparationProfileRequest $request): JsonResponse
    {
        /** @var User $user */
        $user = $request->user();

        $profileId = (int) $request->validated('preparation_profile_id');
        $profile = PreparationProfile::query()->findOrFail($profileId);

        $setAsActive = $request->boolean('set_as_active', false);

        $enrollment = $this->enrollmentService->enroll($user, $profile, $setAsActive);
        $enrollment->load('preparationProfile');

        $isNew = $enrollment->wasRecentlyCreated;

        return response()->json([
            'status' => 'success',
            'message' => $setAsActive
                ? 'Inscripción realizada y perfil activado correctamente.'
                : 'Inscripción realizada correctamente.',
            'data' => UserPreparationProfileResource::make($enrollment)->resolve($request),
        ], $isNew ? 201 : 200);
    }

    /**
     * Switch the active preparation profile context.
     */
    public function setActive(Request $request, PreparationProfile $profile): JsonResponse
    {
        /** @var User $user */
        $user = $request->user();

        $enrollment = $this->enrollmentService->setActiveContext($user, $profile->id);
        $enrollment->load('preparationProfile');

        return response()->json([
            'status' => 'success',
            'message' => 'Perfil de preparación seleccionado como activo.',
            'data' => UserPreparationProfileResource::make($enrollment)->resolve($request),
        ], 200);
    }

    /**
     * Archive an enrollment for the authenticated student.
     */
    public function archive(Request $request, PreparationProfile $profile): JsonResponse
    {
        /** @var User $user */
        $user = $request->user();

        $enrollment = $this->enrollmentService->archive($user, $profile->id);
        $enrollment->load('preparationProfile');

        return response()->json([
            'status' => 'success',
            'message' => 'Inscripción archivada correctamente.',
            'data' => UserPreparationProfileResource::make($enrollment)->resolve($request),
        ], 200);
    }
}
