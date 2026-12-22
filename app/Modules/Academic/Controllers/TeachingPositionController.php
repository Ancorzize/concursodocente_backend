<?php

namespace App\Modules\Academic\Controllers;

use App\Http\Controllers\Controller;
use App\Modules\Academic\Models\TeachingPosition;
use App\Modules\Academic\Requests\StoreTeachingPositionRequest;
use App\Modules\Academic\Requests\UpdateTeachingPositionRequest;
use App\Modules\Academic\Resources\TeachingPositionResource;
use App\Modules\Academic\Services\AcademicCatalogService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class TeachingPositionController extends Controller
{
    public function __construct(
        private readonly AcademicCatalogService $catalogService,
    ) {}

    /**
     * List teaching positions.
     */
    public function index(Request $request): JsonResponse
    {
        $paginator = $this->catalogService->listTeachingPositions([
            'selection_process_id' => $request->query('selection_process_id'),
            'knowledge_area' => $request->query('knowledge_area'),
            'is_active' => $request->has('is_active') ? $request->boolean('is_active') : null,
            'per_page' => $request->query('per_page'),
        ]);

        return response()->json([
            'status' => 'success',
            'message' => 'Empleos docentes consultados correctamente.',
            'data' => TeachingPositionResource::collection($paginator->items())->resolve($request),
            'meta' => [
                'current_page' => $paginator->currentPage(),
                'per_page' => $paginator->perPage(),
                'total' => $paginator->total(),
                'last_page' => $paginator->lastPage(),
            ],
        ], 200);
    }

    /**
     * Create a new teaching position.
     */
    public function store(StoreTeachingPositionRequest $request): JsonResponse
    {
        $position = $this->catalogService->createTeachingPosition($request->validated());

        return response()->json([
            'status' => 'success',
            'message' => 'Empleo docente creado correctamente.',
            'data' => TeachingPositionResource::make($position)->resolve($request),
        ], 201);
    }

    /**
     * Display a specific teaching position.
     */
    public function show(Request $request, TeachingPosition $teachingPosition): JsonResponse
    {
        $teachingPosition->load('selectionProcess');

        return response()->json([
            'status' => 'success',
            'message' => 'Empleo docente consultado correctamente.',
            'data' => TeachingPositionResource::make($teachingPosition)->resolve($request),
        ], 200);
    }

    /**
     * Update an existing teaching position.
     */
    public function update(
        UpdateTeachingPositionRequest $request,
        TeachingPosition $teachingPosition,
    ): JsonResponse {
        $updated = $this->catalogService->updateTeachingPosition(
            $teachingPosition,
            $request->validated(),
        );

        return response()->json([
            'status' => 'success',
            'message' => 'Empleo docente actualizado correctamente.',
            'data' => TeachingPositionResource::make($updated)->resolve($request),
        ], 200);
    }
}
