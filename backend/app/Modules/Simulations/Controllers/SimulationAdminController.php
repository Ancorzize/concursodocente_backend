<?php

namespace App\Modules\Simulations\Controllers;

use App\Http\Controllers\Controller;
use App\Modules\Simulations\Models\Simulation;
use App\Modules\Simulations\Requests\StoreSimulationRequest;
use App\Modules\Simulations\Requests\UpdateSimulationRequest;
use App\Modules\Simulations\Resources\SimulationResource;
use App\Modules\Simulations\Services\SimulationService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class SimulationAdminController extends Controller
{
    public function __construct(
        private readonly SimulationService $simulationService,
    ) {}

    /**
     * List simulations with admin filters and pagination.
     */
    public function index(Request $request): JsonResponse
    {
        $paginator = $this->simulationService->listAdmin([
            'selection_process_id' => $request->query('selection_process_id'),
            'preparation_profile_id' => $request->query('preparation_profile_id'),
            'teaching_position_id' => $request->query('teaching_position_id'),
            'is_active' => $request->has('is_active') ? $request->boolean('is_active') : null,
            'search' => $request->query('search'),
            'per_page' => $request->query('per_page'),
        ]);

        return response()->json([
            'status' => 'success',
            'message' => 'Simulacros consultados correctamente.',
            'data' => SimulationResource::collection($paginator->items())->resolve($request),
            'meta' => [
                'current_page' => $paginator->currentPage(),
                'per_page' => $paginator->perPage(),
                'total' => $paginator->total(),
                'last_page' => $paginator->lastPage(),
            ],
        ], 200);
    }

    /**
     * Create a new formal simulation configuration.
     */
    public function store(StoreSimulationRequest $request): JsonResponse
    {
        $simulation = $this->simulationService->create($request->validated());

        return response()->json([
            'status' => 'success',
            'message' => 'Configuración de simulacro creada correctamente.',
            'data' => SimulationResource::make($simulation)->resolve($request),
        ], 201);
    }

    /**
     * Display a specific simulation configuration.
     */
    public function show(Request $request, Simulation $simulation): JsonResponse
    {
        $detail = $this->simulationService->getAdminDetail($simulation);

        return response()->json([
            'status' => 'success',
            'message' => 'Simulacro consultado correctamente.',
            'data' => SimulationResource::make($detail)->resolve($request),
        ], 200);
    }

    /**
     * Update an existing simulation configuration.
     */
    public function update(UpdateSimulationRequest $request, Simulation $simulation): JsonResponse
    {
        $updated = $this->simulationService->update($simulation, $request->validated());

        return response()->json([
            'status' => 'success',
            'message' => 'Configuración de simulacro actualizada correctamente.',
            'data' => SimulationResource::make($updated)->resolve($request),
        ], 200);
    }

    /**
     * Activate a simulation.
     */
    public function activate(Request $request, Simulation $simulation): JsonResponse
    {
        $updated = $this->simulationService->setActive($simulation, true);

        return response()->json([
            'status' => 'success',
            'message' => 'Simulacro activado correctamente.',
            'data' => SimulationResource::make($updated)->resolve($request),
        ], 200);
    }

    /**
     * Deactivate a simulation.
     */
    public function deactivate(Request $request, Simulation $simulation): JsonResponse
    {
        $updated = $this->simulationService->setActive($simulation, false);

        return response()->json([
            'status' => 'success',
            'message' => 'Simulacro desactivado correctamente.',
            'data' => SimulationResource::make($updated)->resolve($request),
        ], 200);
    }

    /**
     * Soft delete a simulation.
     */
    public function destroy(Request $request, Simulation $simulation): JsonResponse
    {
        $this->simulationService->delete($simulation);

        return response()->json([
            'status' => 'success',
            'message' => 'Configuración de simulacro eliminada correctamente.',
        ], 200);
    }
}
