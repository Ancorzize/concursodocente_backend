<?php

namespace App\Modules\Academic\Controllers;

use App\Http\Controllers\Controller;
use App\Modules\Academic\Models\SelectionProcess;
use App\Modules\Academic\Requests\StoreSelectionProcessRequest;
use App\Modules\Academic\Requests\UpdateSelectionProcessRequest;
use App\Modules\Academic\Resources\SelectionProcessResource;
use App\Modules\Academic\Services\AcademicCatalogService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class SelectionProcessController extends Controller
{
    public function __construct(
        private readonly AcademicCatalogService $catalogService,
    ) {}

    /**
     * List selection processes.
     */
    public function index(Request $request): JsonResponse
    {
        $paginator = $this->catalogService->listSelectionProcesses([
            'status' => $request->query('status'),
            'is_active' => $request->has('is_active') ? $request->boolean('is_active') : null,
            'year' => $request->query('year'),
            'per_page' => $request->query('per_page'),
        ]);

        return response()->json([
            'status' => 'success',
            'message' => 'Convocatorias consultadas correctamente.',
            'data' => SelectionProcessResource::collection($paginator->items())->resolve($request),
            'meta' => [
                'current_page' => $paginator->currentPage(),
                'per_page' => $paginator->perPage(),
                'total' => $paginator->total(),
                'last_page' => $paginator->lastPage(),
            ],
        ], 200);
    }

    /**
     * Create a new selection process.
     */
    public function store(StoreSelectionProcessRequest $request): JsonResponse
    {
        $selectionProcess = $this->catalogService->createSelectionProcess($request->validated());

        return response()->json([
            'status' => 'success',
            'message' => 'Convocatoria creada correctamente.',
            'data' => SelectionProcessResource::make($selectionProcess)->resolve($request),
        ], 201);
    }

    /**
     * Display a specific selection process.
     */
    public function show(Request $request, SelectionProcess $selectionProcess): JsonResponse
    {
        return response()->json([
            'status' => 'success',
            'message' => 'Convocatoria consultada correctamente.',
            'data' => SelectionProcessResource::make($selectionProcess)->resolve($request),
        ], 200);
    }

    /**
     * Update an existing selection process.
     */
    public function update(
        UpdateSelectionProcessRequest $request,
        SelectionProcess $selectionProcess,
    ): JsonResponse {
        $updated = $this->catalogService->updateSelectionProcess(
            $selectionProcess,
            $request->validated(),
        );

        return response()->json([
            'status' => 'success',
            'message' => 'Convocatoria actualizada correctamente.',
            'data' => SelectionProcessResource::make($updated)->resolve($request),
        ], 200);
    }
}
