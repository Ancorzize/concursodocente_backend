<?php

namespace App\Modules\Academic\Controllers;

use App\Http\Controllers\Controller;
use App\Modules\Academic\Models\PreparationProfile;
use App\Modules\Academic\Requests\StorePreparationProfileRequest;
use App\Modules\Academic\Requests\SyncProfileCompetenciesRequest;
use App\Modules\Academic\Requests\SyncProfileComponentsRequest;
use App\Modules\Academic\Requests\SyncProfilePositionsRequest;
use App\Modules\Academic\Requests\SyncProfileTopicsRequest;
use App\Modules\Academic\Requests\UpdatePreparationProfileRequest;
use App\Modules\Academic\Resources\PreparationProfileResource;
use App\Modules\Academic\Services\PreparationProfileService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class PreparationProfileController extends Controller
{
    public function __construct(
        private readonly PreparationProfileService $profileService,
    ) {}

    /**
     * List preparation profiles.
     */
    public function index(Request $request): JsonResponse
    {
        $paginator = $this->profileService->listProfiles([
            'knowledge_area' => $request->query('knowledge_area'),
            'education_level' => $request->query('education_level'),
            'is_active' => $request->has('is_active') ? $request->boolean('is_active') : null,
            'per_page' => $request->query('per_page'),
        ]);

        return response()->json([
            'status' => 'success',
            'message' => 'Perfiles de preparación consultados correctamente.',
            'data' => PreparationProfileResource::collection($paginator->items())->resolve($request),
            'meta' => [
                'current_page' => $paginator->currentPage(),
                'per_page' => $paginator->perPage(),
                'total' => $paginator->total(),
                'last_page' => $paginator->lastPage(),
            ],
        ], 200);
    }

    /**
     * Create a new preparation profile.
     */
    public function store(StorePreparationProfileRequest $request): JsonResponse
    {
        $profile = $this->profileService->createProfile($request->validated());

        return $this->profileResponse($request, $profile, 'Perfil de preparación creado correctamente.', 201);
    }

    /**
     * Display a specific preparation profile with its curricular structure.
     */
    public function show(Request $request, PreparationProfile $preparationProfile): JsonResponse
    {
        return $this->profileResponse($request, $preparationProfile, 'Perfil de preparación consultado correctamente.');
    }

    /**
     * Update an existing preparation profile.
     */
    public function update(
        UpdatePreparationProfileRequest $request,
        PreparationProfile $preparationProfile,
    ): JsonResponse {
        $updated = $this->profileService->updateProfile($preparationProfile, $request->validated());

        return $this->profileResponse($request, $updated, 'Perfil de preparación actualizado correctamente.');
    }

    /**
     * Synchronize teaching positions linked to the profile.
     */
    public function syncPositions(
        SyncProfilePositionsRequest $request,
        PreparationProfile $preparationProfile,
    ): JsonResponse {
        $this->profileService->syncPositions(
            $preparationProfile,
            $request->validated('teaching_position_ids'),
        );

        return $this->profileResponse($request, $preparationProfile->refresh(), 'Empleos del perfil sincronizados correctamente.');
    }

    /**
     * Synchronize assessment components linked to the profile.
     */
    public function syncComponents(
        SyncProfileComponentsRequest $request,
        PreparationProfile $preparationProfile,
    ): JsonResponse {
        $this->profileService->syncComponents(
            $preparationProfile,
            $request->validated('assessment_component_ids'),
        );

        return $this->profileResponse($request, $preparationProfile->refresh(), 'Componentes del perfil sincronizados correctamente.');
    }

    /**
     * Synchronize competencies linked to the profile.
     */
    public function syncCompetencies(
        SyncProfileCompetenciesRequest $request,
        PreparationProfile $preparationProfile,
    ): JsonResponse {
        $this->profileService->syncCompetencies(
            $preparationProfile,
            $request->validated('competency_ids'),
        );

        return $this->profileResponse($request, $preparationProfile->refresh(), 'Competencias del perfil sincronizadas correctamente.');
    }

    /**
     * Synchronize topics and display order of the profile syllabus.
     */
    public function syncTopics(
        SyncProfileTopicsRequest $request,
        PreparationProfile $preparationProfile,
    ): JsonResponse {
        $this->profileService->syncTopics(
            $preparationProfile,
            $request->validated('topic_assignments'),
        );

        return $this->profileResponse($request, $preparationProfile->refresh(), 'Temario del perfil sincronizado correctamente.');
    }

    /**
     * Build a standard JSON response with the full profile detail.
     */
    private function profileResponse(
        Request $request,
        PreparationProfile $profile,
        string $message,
        int $status = 200,
    ): JsonResponse {
        $detailed = $this->profileService->loadProfileDetail($profile);

        return response()->json([
            'status' => 'success',
            'message' => $message,
            'data' => PreparationProfileResource::make($detailed)->resolve($request),
        ], $status);
    }
}
