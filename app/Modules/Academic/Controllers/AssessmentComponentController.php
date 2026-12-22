<?php

namespace App\Modules\Academic\Controllers;

use App\Http\Controllers\Controller;
use App\Modules\Academic\Models\AssessmentComponent;
use App\Modules\Academic\Requests\StoreAssessmentComponentRequest;
use App\Modules\Academic\Requests\UpdateAssessmentComponentRequest;
use App\Modules\Academic\Resources\AssessmentComponentResource;
use App\Modules\Academic\Services\AcademicCatalogService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AssessmentComponentController extends Controller
{
    public function __construct(
        private readonly AcademicCatalogService $catalogService,
    ) {}

    /**
     * List assessment components filtered by assessment test or selection process.
     */
    public function index(Request $request): JsonResponse
    {
        $paginator = $this->catalogService->listAssessmentComponents([
            'assessment_test_id' => $request->query('assessment_test_id'),
            'selection_process_id' => $request->query('selection_process_id'),
            'scope_type' => $request->query('scope_type'),
            'is_active' => $request->has('is_active') ? $request->boolean('is_active') : null,
            'per_page' => $request->query('per_page'),
        ]);

        return response()->json([
            'status' => 'success',
            'message' => 'Componentes consultados correctamente.',
            'data' => AssessmentComponentResource::collection($paginator->items())->resolve($request),
            'meta' => [
                'current_page' => $paginator->currentPage(),
                'per_page' => $paginator->perPage(),
                'total' => $paginator->total(),
                'last_page' => $paginator->lastPage(),
            ],
        ], 200);
    }

    /**
     * Create a new assessment component.
     */
    public function store(StoreAssessmentComponentRequest $request): JsonResponse
    {
        $component = $this->catalogService->createAssessmentComponent($request->validated());

        return response()->json([
            'status' => 'success',
            'message' => 'Componente creado correctamente.',
            'data' => AssessmentComponentResource::make($component)->resolve($request),
        ], 201);
    }

    /**
     * Display a specific assessment component.
     */
    public function show(Request $request, AssessmentComponent $assessmentComponent): JsonResponse
    {
        $assessmentComponent->load(['assessmentTest', 'selectionProcess']);

        return response()->json([
            'status' => 'success',
            'message' => 'Componente consultado correctamente.',
            'data' => AssessmentComponentResource::make($assessmentComponent)->resolve($request),
        ], 200);
    }

    /**
     * Update an existing assessment component.
     */
    public function update(
        UpdateAssessmentComponentRequest $request,
        AssessmentComponent $assessmentComponent,
    ): JsonResponse {
        $updated = $this->catalogService->updateAssessmentComponent(
            $assessmentComponent,
            $request->validated(),
        );

        return response()->json([
            'status' => 'success',
            'message' => 'Componente actualizado correctamente.',
            'data' => AssessmentComponentResource::make($updated)->resolve($request),
        ], 200);
    }
}
