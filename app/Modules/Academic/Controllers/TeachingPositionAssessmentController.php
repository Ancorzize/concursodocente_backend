<?php

namespace App\Modules\Academic\Controllers;

use App\Http\Controllers\Controller;
use App\Modules\Academic\Models\AssessmentComponent;
use App\Modules\Academic\Models\AssessmentTest;
use App\Modules\Academic\Models\TeachingPosition;
use App\Modules\Academic\Models\TeachingPositionComponent;
use App\Modules\Academic\Models\TeachingPositionTest;
use App\Modules\Academic\Requests\ConfigureTeachingPositionComponentRequest;
use App\Modules\Academic\Requests\ConfigureTeachingPositionTestRequest;
use App\Modules\Academic\Requests\UpdateTeachingPositionComponentRequest;
use App\Modules\Academic\Requests\UpdateTeachingPositionTestRequest;
use App\Modules\Academic\Resources\TeachingPositionComponentResource;
use App\Modules\Academic\Resources\TeachingPositionTestResource;
use App\Modules\Academic\Services\AcademicCatalogService;
use App\Modules\Academic\Services\TeachingPositionAssessmentService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class TeachingPositionAssessmentController extends Controller
{
    public function __construct(
        private readonly AcademicCatalogService $catalogService,
        private readonly TeachingPositionAssessmentService $assessmentService,
    ) {}

    /**
     * List configured tests for a teaching position.
     */
    public function indexTests(Request $request, TeachingPosition $teachingPosition): JsonResponse
    {
        $paginator = $this->catalogService->listTeachingPositionTests($teachingPosition, [
            'is_active' => $request->has('is_active') ? $request->boolean('is_active') : null,
            'per_page' => $request->query('per_page'),
        ]);

        return response()->json([
            'status' => 'success',
            'message' => 'Pruebas del empleo consultadas correctamente.',
            'data' => TeachingPositionTestResource::collection($paginator->items())->resolve($request),
            'meta' => [
                'current_page' => $paginator->currentPage(),
                'per_page' => $paginator->perPage(),
                'total' => $paginator->total(),
                'last_page' => $paginator->lastPage(),
            ],
        ], 200);
    }

    /**
     * Configure an assessment test for a teaching position.
     */
    public function storeTest(
        ConfigureTeachingPositionTestRequest $request,
        TeachingPosition $teachingPosition,
    ): JsonResponse {
        $validated = $request->validated();
        $assessmentTest = AssessmentTest::query()->findOrFail($validated['assessment_test_id']);

        $configured = $this->assessmentService->configurePositionTest(
            $teachingPosition,
            $assessmentTest,
            $validated,
        );
        $configured->load(['assessmentTest', 'officialSource']);

        return response()->json([
            'status' => 'success',
            'message' => 'Prueba configurada para el empleo correctamente.',
            'data' => TeachingPositionTestResource::make($configured)->resolve($request),
        ], 201);
    }

    /**
     * Update an existing teaching position test configuration.
     */
    public function updateTest(
        UpdateTeachingPositionTestRequest $request,
        TeachingPositionTest $teachingPositionTest,
    ): JsonResponse {
        $updated = $this->assessmentService->updatePositionTest(
            $teachingPositionTest,
            $request->validated(),
        );
        $updated->load(['assessmentTest', 'officialSource']);

        return response()->json([
            'status' => 'success',
            'message' => 'Configuración de prueba del empleo actualizada correctamente.',
            'data' => TeachingPositionTestResource::make($updated)->resolve($request),
        ], 200);
    }

    /**
     * List configured components for a teaching position test.
     */
    public function indexComponents(
        Request $request,
        TeachingPositionTest $teachingPositionTest,
    ): JsonResponse {
        $paginator = $this->catalogService->listTeachingPositionComponents($teachingPositionTest, [
            'is_active' => $request->has('is_active') ? $request->boolean('is_active') : null,
            'per_page' => $request->query('per_page'),
        ]);

        return response()->json([
            'status' => 'success',
            'message' => 'Componentes de la prueba del empleo consultados correctamente.',
            'data' => TeachingPositionComponentResource::collection($paginator->items())->resolve($request),
            'meta' => [
                'current_page' => $paginator->currentPage(),
                'per_page' => $paginator->perPage(),
                'total' => $paginator->total(),
                'last_page' => $paginator->lastPage(),
            ],
        ], 200);
    }

    /**
     * Configure an assessment component for a teaching position test.
     */
    public function storeComponent(
        ConfigureTeachingPositionComponentRequest $request,
        TeachingPositionTest $teachingPositionTest,
    ): JsonResponse {
        $validated = $request->validated();
        $component = AssessmentComponent::query()->findOrFail($validated['assessment_component_id']);

        $configured = $this->assessmentService->configurePositionComponent(
            $teachingPositionTest,
            $component,
            $validated,
        );
        $configured->load(['assessmentComponent', 'officialSource']);

        return response()->json([
            'status' => 'success',
            'message' => 'Componente configurado para la prueba del empleo correctamente.',
            'data' => TeachingPositionComponentResource::make($configured)->resolve($request),
        ], 201);
    }

    /**
     * Update an existing teaching position component configuration.
     */
    public function updateComponent(
        UpdateTeachingPositionComponentRequest $request,
        TeachingPositionComponent $teachingPositionComponent,
    ): JsonResponse {
        $updated = $this->assessmentService->updatePositionComponent(
            $teachingPositionComponent,
            $request->validated(),
        );
        $updated->load(['assessmentComponent', 'officialSource']);

        return response()->json([
            'status' => 'success',
            'message' => 'Configuración de componente actualizada correctamente.',
            'data' => TeachingPositionComponentResource::make($updated)->resolve($request),
        ], 200);
    }
}
