<?php

namespace App\Modules\Reports\Controllers;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Modules\Reports\Requests\StudentReportHistoryRequest;
use App\Modules\Reports\Services\ReportsService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class StudentReportController extends Controller
{
    public function __construct(
        private readonly ReportsService $reportsService,
    ) {}

    /**
     * Get individual academic overview report for the student's active profile.
     */
    public function overview(Request $request): JsonResponse
    {
        /** @var User $user */
        $user = $request->user();

        $data = $this->reportsService->getStudentOverview($user);

        return response()->json([
            'status' => 'success',
            'message' => 'Resumen académico individual obtenido correctamente.',
            'data' => $data,
        ]);
    }

    /**
     * Get performance report grouped by competencies and topics for the student's active profile.
     */
    public function performance(Request $request): JsonResponse
    {
        /** @var User $user */
        $user = $request->user();

        $data = $this->reportsService->getStudentPerformance($user);

        return response()->json([
            'status' => 'success',
            'message' => 'Rendimiento por competencias y temas obtenido correctamente.',
            'data' => $data,
        ]);
    }

    /**
     * Get historical evolution and comparison between evaluations for the student's active profile.
     */
    public function history(StudentReportHistoryRequest $request): JsonResponse
    {
        /** @var User $user */
        $user = $request->user();

        $result = $this->reportsService->getStudentHistory($user, $request->validated());
        $paginator = $result['paginator'];

        return response()->json([
            'status' => 'success',
            'message' => 'Historial de evaluaciones obtenido correctamente.',
            'data' => [
                'active_profile' => $result['active_profile'],
                'comparison_summary' => $result['comparison_summary'],
                'history' => $paginator->items(),
            ],
            'meta' => [
                'current_page' => $paginator->currentPage(),
                'per_page' => $paginator->perPage(),
                'total' => $paginator->total(),
                'last_page' => $paginator->lastPage(),
            ],
        ]);
    }
}
