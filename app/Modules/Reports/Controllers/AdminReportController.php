<?php

namespace App\Modules\Reports\Controllers;

use App\Http\Controllers\Controller;
use App\Modules\Reports\Requests\AdminActivityReportRequest;
use App\Modules\Reports\Requests\AdminReportFilterRequest;
use App\Modules\Reports\Requests\AdminStudentReportRequest;
use App\Modules\Reports\Services\ReportsService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AdminReportController extends Controller
{
    public function __construct(
        private readonly ReportsService $reportsService,
    ) {}

    /**
     * Get consolidated platform overview report for administrators.
     */
    public function overview(Request $request): JsonResponse
    {
        $data = $this->reportsService->getAdminOverview();

        return response()->json([
            'status' => 'success',
            'message' => 'Resumen general de la plataforma obtenido correctamente.',
            'data' => $data,
        ]);
    }

    /**
     * Get consolidated report by preparation profile.
     */
    public function profiles(AdminReportFilterRequest $request): JsonResponse
    {
        $data = $this->reportsService->getAdminProfilesReport($request->validated());

        return response()->json([
            'status' => 'success',
            'message' => 'Reporte consolidado por perfil de preparación obtenido correctamente.',
            'data' => $data,
        ]);
    }

    /**
     * Get consolidated competencies report for administrators.
     */
    public function competencies(AdminReportFilterRequest $request): JsonResponse
    {
        $data = $this->reportsService->getAdminCompetenciesReport($request->validated());

        return response()->json([
            'status' => 'success',
            'message' => 'Reporte consolidado de competencias obtenido correctamente.',
            'data' => $data,
        ]);
    }

    /**
     * Get consolidated topics report for administrators.
     */
    public function topics(AdminReportFilterRequest $request): JsonResponse
    {
        $data = $this->reportsService->getAdminTopicsReport($request->validated());

        return response()->json([
            'status' => 'success',
            'message' => 'Reporte consolidado de temas obtenido correctamente.',
            'data' => $data,
        ]);
    }

    /**
     * Get paginated student activity report for administrators.
     */
    public function students(AdminStudentReportRequest $request): JsonResponse
    {
        $paginator = $this->reportsService->getAdminStudentsReport($request->validated());

        return response()->json([
            'status' => 'success',
            'message' => 'Reporte de actividad por estudiante obtenido correctamente.',
            'data' => $paginator->items(),
            'meta' => [
                'current_page' => $paginator->currentPage(),
                'per_page' => $paginator->perPage(),
                'total' => $paginator->total(),
                'last_page' => $paginator->lastPage(),
            ],
        ]);
    }

    /**
     * Get recent academic activity timeline and trends for administrators.
     */
    public function activity(AdminActivityReportRequest $request): JsonResponse
    {
        $result = $this->reportsService->getAdminActivityReport($request->validated());
        $paginator = $result['paginator'];

        return response()->json([
            'status' => 'success',
            'message' => 'Línea de actividad académica reciente obtenida correctamente.',
            'data' => [
                'recent_trend_14_days' => $result['recent_trend_14_days'],
                'timeline' => $paginator->items(),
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
