<?php

namespace App\Modules\Academic\Controllers;

use App\Http\Controllers\Controller;
use App\Modules\Academic\Models\OfficialSource;
use App\Modules\Academic\Models\OfficialSourceScope;
use App\Modules\Academic\Models\SelectionProcess;
use App\Modules\Academic\Models\TeachingPosition;
use App\Modules\Academic\Requests\AssignOfficialSourceScopeRequest;
use App\Modules\Academic\Requests\RevokeOfficialSourceScopeRequest;
use App\Modules\Academic\Requests\SupersedeOfficialSourceScopeRequest;
use App\Modules\Academic\Requests\UpdateOfficialSourceScopeDatesRequest;
use App\Modules\Academic\Resources\OfficialSourceScopeResource;
use App\Modules\Academic\Services\AcademicCatalogService;
use App\Modules\Academic\Services\OfficialSourceScopeService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class OfficialSourceScopeController extends Controller
{
    public function __construct(
        private readonly AcademicCatalogService $catalogService,
        private readonly OfficialSourceScopeService $scopeService,
    ) {}

    /**
     * List official source scopes with optional filters.
     */
    public function index(Request $request): JsonResponse
    {
        $paginator = $this->catalogService->listOfficialSourceScopes([
            'selection_process_id' => $request->query('selection_process_id'),
            'teaching_position_id' => $request->query('teaching_position_id'),
            'official_source_id' => $request->query('official_source_id'),
            'status' => $request->query('status'),
            'per_page' => $request->query('per_page'),
        ]);

        return response()->json([
            'status' => 'success',
            'message' => 'Alcances normativos consultados correctamente.',
            'data' => OfficialSourceScopeResource::collection($paginator->items())->resolve($request),
            'meta' => [
                'current_page' => $paginator->currentPage(),
                'per_page' => $paginator->perPage(),
                'total' => $paginator->total(),
                'last_page' => $paginator->lastPage(),
            ],
        ], 200);
    }

    /**
     * Assign an official source to a selection process and optionally a teaching position.
     */
    public function store(AssignOfficialSourceScopeRequest $request): JsonResponse
    {
        $validated = $request->validated();

        $source = OfficialSource::query()->findOrFail($validated['official_source_id']);
        $process = SelectionProcess::query()->findOrFail($validated['selection_process_id']);
        $position = isset($validated['teaching_position_id'])
            ? TeachingPosition::query()->findOrFail($validated['teaching_position_id'])
            : null;

        $scope = $this->scopeService->assignScope($source, $process, $position, $validated);
        $scope->load(['officialSource', 'selectionProcess', 'teachingPosition', 'supersededBySource']);

        return response()->json([
            'status' => 'success',
            'message' => 'Alcance normativo asignado correctamente.',
            'data' => OfficialSourceScopeResource::make($scope)->resolve($request),
        ], 201);
    }

    /**
     * Update effective dates of an existing official source scope.
     */
    public function updateDates(
        UpdateOfficialSourceScopeDatesRequest $request,
        OfficialSourceScope $scope,
    ): JsonResponse {
        $updated = $this->scopeService->updateScopeDates($scope, $request->validated());
        $updated->load(['officialSource', 'selectionProcess', 'teachingPosition', 'supersededBySource']);

        return response()->json([
            'status' => 'success',
            'message' => 'Vigencia del alcance normativo actualizada correctamente.',
            'data' => OfficialSourceScopeResource::make($updated)->resolve($request),
        ], 200);
    }

    /**
     * Supersede an active official source scope with a new official source.
     */
    public function supersede(
        SupersedeOfficialSourceScopeRequest $request,
        OfficialSourceScope $scope,
    ): JsonResponse {
        $validated = $request->validated();
        $newSource = OfficialSource::query()->findOrFail($validated['new_official_source_id']);

        $createdScope = $this->scopeService->supersedeScope($scope, $newSource, $validated);
        $createdScope->load(['officialSource', 'selectionProcess', 'teachingPosition', 'supersededBySource']);

        return response()->json([
            'status' => 'success',
            'message' => 'Alcance normativo sustituido correctamente.',
            'data' => OfficialSourceScopeResource::make($createdScope)->resolve($request),
        ], 201);
    }

    /**
     * Revoke an active official source scope.
     */
    public function revoke(
        RevokeOfficialSourceScopeRequest $request,
        OfficialSourceScope $scope,
    ): JsonResponse {
        $validated = $request->validated();

        $revoked = $this->scopeService->revokeScope(
            $scope,
            $validated['effective_until'],
            $validated['notes'] ?? null,
        );
        $revoked->load(['officialSource', 'selectionProcess', 'teachingPosition', 'supersededBySource']);

        return response()->json([
            'status' => 'success',
            'message' => 'Alcance normativo revocado correctamente.',
            'data' => OfficialSourceScopeResource::make($revoked)->resolve($request),
        ], 200);
    }
}
