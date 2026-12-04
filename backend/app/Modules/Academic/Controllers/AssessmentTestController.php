<?php

namespace App\Modules\Academic\Controllers;

use App\Http\Controllers\Controller;
use App\Modules\Academic\Models\AssessmentTest;
use App\Modules\Academic\Requests\StoreAssessmentTestRequest;
use App\Modules\Academic\Requests\UpdateAssessmentTestRequest;
use App\Modules\Academic\Resources\AssessmentTestResource;
use App\Modules\Academic\Services\AcademicCatalogService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AssessmentTestController extends Controller
{
    public function __construct(
        private readonly AcademicCatalogService $catalogService,
    ) {}

    /**
     * List assessment tests filtered by selection process.
     */
    public function index(Request $request): JsonResponse
    {
        $paginator = $this->catalogService->listAssessmentTests([
            'selection_process_id' => $request->query('selection_process_id'),
            'is_active' => $request->has('is_active') ? $request->boolean('is_active') : null,
            'per_page' => $request->query('per_page'),
        ]);

        return response()->json([
            'status' => 'success',
            'message' => 'Pruebas consultadas correctamente.',
            'data' => AssessmentTestResource::collection($paginator->items())->resolve($request),
            'meta' => [
                'current_page' => $paginator->currentPage(),
                'per_page' => $paginator->perPage(),
                'total' => $paginator->total(),
                'last_page' => $paginator->lastPage(),
            ],
        ], 200);
    }

    /**
     * Create a new assessment test.
     */
    public function store(StoreAssessmentTestRequest $request): JsonResponse
    {
        $assessmentTest = $this->catalogService->createAssessmentTest($request->validated());

        return response()->json([
            'status' => 'success',
            'message' => 'Prueba creada correctamente.',
            'data' => AssessmentTestResource::make($assessmentTest)->resolve($request),
        ], 201);
    }

    /**
     * Display a specific assessment test.
     */
    public function show(Request $request, AssessmentTest $assessmentTest): JsonResponse
    {
        $assessmentTest->load('selectionProcess');

        return response()->json([
            'status' => 'success',
            'message' => 'Prueba consultada correctamente.',
            'data' => AssessmentTestResource::make($assessmentTest)->resolve($request),
        ], 200);
    }

    /**
     * Update an existing assessment test.
     */
    public function update(
        UpdateAssessmentTestRequest $request,
        AssessmentTest $assessmentTest,
    ): JsonResponse {
        $updated = $this->catalogService->updateAssessmentTest(
            $assessmentTest,
            $request->validated(),
        );

        return response()->json([
            'status' => 'success',
            'message' => 'Prueba actualizada correctamente.',
            'data' => AssessmentTestResource::make($updated)->resolve($request),
        ], 200);
    }
}
