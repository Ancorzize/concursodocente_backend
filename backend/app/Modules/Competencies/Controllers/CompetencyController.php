<?php

namespace App\Modules\Competencies\Controllers;

use App\Http\Controllers\Controller;
use App\Modules\Competencies\Models\Competency;
use App\Modules\Competencies\Requests\StoreCompetencyRequest;
use App\Modules\Competencies\Requests\UpdateCompetencyRequest;
use App\Modules\Competencies\Resources\CompetencyResource;
use App\Modules\Competencies\Services\CompetencyService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class CompetencyController extends Controller
{
    public function __construct(
        private readonly CompetencyService $competencyService,
    ) {}

    /**
     * List competencies.
     */
    public function index(Request $request): JsonResponse
    {
        $paginator = $this->competencyService->list([
            'scope_type' => $request->query('scope_type'),
            'is_active' => $request->has('is_active') ? $request->boolean('is_active') : null,
            'per_page' => $request->query('per_page'),
        ]);

        return response()->json([
            'status' => 'success',
            'message' => 'Competencias consultadas correctamente.',
            'data' => CompetencyResource::collection($paginator->items())->resolve($request),
            'meta' => [
                'current_page' => $paginator->currentPage(),
                'per_page' => $paginator->perPage(),
                'total' => $paginator->total(),
                'last_page' => $paginator->lastPage(),
            ],
        ], 200);
    }

    /**
     * Create a new competency.
     */
    public function store(StoreCompetencyRequest $request): JsonResponse
    {
        $competency = $this->competencyService->create($request->validated());
        $competency->load('officialSource');

        return response()->json([
            'status' => 'success',
            'message' => 'Competencia creada correctamente.',
            'data' => CompetencyResource::make($competency)->resolve($request),
        ], 201);
    }

    /**
     * Display a specific competency.
     */
    public function show(Request $request, Competency $competency): JsonResponse
    {
        $competency->load('officialSource');

        return response()->json([
            'status' => 'success',
            'message' => 'Competencia consultada correctamente.',
            'data' => CompetencyResource::make($competency)->resolve($request),
        ], 200);
    }

    /**
     * Update an existing competency.
     */
    public function update(UpdateCompetencyRequest $request, Competency $competency): JsonResponse
    {
        $updated = $this->competencyService->update($competency, $request->validated());
        $updated->load('officialSource');

        return response()->json([
            'status' => 'success',
            'message' => 'Competencia actualizada correctamente.',
            'data' => CompetencyResource::make($updated)->resolve($request),
        ], 200);
    }

    /**
     * Deactivate a competency.
     */
    public function deactivate(Request $request, Competency $competency): JsonResponse
    {
        $deactivated = $this->competencyService->deactivate($competency);
        $deactivated->load('officialSource');

        return response()->json([
            'status' => 'success',
            'message' => 'Competencia desactivada correctamente.',
            'data' => CompetencyResource::make($deactivated)->resolve($request),
        ], 200);
    }
}
