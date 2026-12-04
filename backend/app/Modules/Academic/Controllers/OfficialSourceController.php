<?php

namespace App\Modules\Academic\Controllers;

use App\Http\Controllers\Controller;
use App\Modules\Academic\Models\OfficialSource;
use App\Modules\Academic\Requests\StoreOfficialSourceRequest;
use App\Modules\Academic\Requests\UpdateOfficialSourceRequest;
use App\Modules\Academic\Resources\OfficialSourceResource;
use App\Modules\Academic\Services\AcademicCatalogService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class OfficialSourceController extends Controller
{
    public function __construct(
        private readonly AcademicCatalogService $catalogService,
    ) {}

    /**
     * List official sources.
     */
    public function index(Request $request): JsonResponse
    {
        $paginator = $this->catalogService->listOfficialSources([
            'document_type' => $request->query('document_type'),
            'document_year' => $request->query('document_year'),
            'per_page' => $request->query('per_page'),
        ]);

        return response()->json([
            'status' => 'success',
            'message' => 'Fuentes oficiales consultadas correctamente.',
            'data' => OfficialSourceResource::collection($paginator->items())->resolve($request),
            'meta' => [
                'current_page' => $paginator->currentPage(),
                'per_page' => $paginator->perPage(),
                'total' => $paginator->total(),
                'last_page' => $paginator->lastPage(),
            ],
        ], 200);
    }

    /**
     * Create a new official source.
     */
    public function store(StoreOfficialSourceRequest $request): JsonResponse
    {
        $source = $this->catalogService->createOfficialSource($request->validated());

        return response()->json([
            'status' => 'success',
            'message' => 'Fuente oficial creada correctamente.',
            'data' => OfficialSourceResource::make($source)->resolve($request),
        ], 201);
    }

    /**
     * Display a specific official source.
     */
    public function show(Request $request, OfficialSource $officialSource): JsonResponse
    {
        return response()->json([
            'status' => 'success',
            'message' => 'Fuente oficial consultada correctamente.',
            'data' => OfficialSourceResource::make($officialSource)->resolve($request),
        ], 200);
    }

    /**
     * Update an existing official source.
     */
    public function update(
        UpdateOfficialSourceRequest $request,
        OfficialSource $officialSource,
    ): JsonResponse {
        $updated = $this->catalogService->updateOfficialSource(
            $officialSource,
            $request->validated(),
        );

        return response()->json([
            'status' => 'success',
            'message' => 'Fuente oficial actualizada correctamente.',
            'data' => OfficialSourceResource::make($updated)->resolve($request),
        ], 200);
    }
}
