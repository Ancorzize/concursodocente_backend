<?php

namespace App\Modules\Progress\Controllers;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Modules\Progress\Requests\HistoryFilterRequest;
use App\Modules\Progress\Resources\EvaluationHistoryResource;
use App\Modules\Progress\Services\ProgressService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ProgressController extends Controller
{
    public function __construct(
        private readonly ProgressService $progressService,
    ) {}

    /**
     * Get general academic progress indicators for the active preparation profile.
     */
    public function overview(Request $request): JsonResponse
    {
        /** @var User $user */
        $user = $request->user();

        $overview = $this->progressService->getOverview($user);

        return response()->json([
            'status' => 'success',
            'message' => 'Indicadores generales de progreso obtenidos correctamente.',
            'data' => $overview,
        ]);
    }

    /**
     * Get academic progress grouped by competencies for the active preparation profile.
     */
    public function competencies(Request $request): JsonResponse
    {
        /** @var User $user */
        $user = $request->user();

        $competencies = $this->progressService->getCompetenciesProgress($user);

        return response()->json([
            'status' => 'success',
            'message' => 'Progreso por competencias obtenido correctamente.',
            'data' => $competencies,
        ]);
    }

    /**
     * Get academic progress grouped by topics for the active preparation profile.
     */
    public function topics(Request $request): JsonResponse
    {
        /** @var User $user */
        $user = $request->user();

        $topics = $this->progressService->getTopicsProgress($user);

        return response()->json([
            'status' => 'success',
            'message' => 'Progreso por temas obtenido correctamente.',
            'data' => $topics,
        ]);
    }

    /**
     * Get chronological evolution and evaluation history for the active profile.
     */
    public function history(HistoryFilterRequest $request): JsonResponse
    {
        /** @var User $user */
        $user = $request->user();

        $paginator = $this->progressService->getHistory($user, $request->validated());

        return response()->json([
            'status' => 'success',
            'message' => 'Historial de evaluaciones obtenido correctamente.',
            'data' => EvaluationHistoryResource::collection($paginator->items())->resolve($request),
            'meta' => [
                'current_page' => $paginator->currentPage(),
                'per_page' => $paginator->perPage(),
                'total' => $paginator->total(),
                'last_page' => $paginator->lastPage(),
            ],
        ]);
    }

    /**
     * Get academic recommendations (weaknesses, strengths, unpracticed areas) based on results.
     */
    public function recommendations(Request $request): JsonResponse
    {
        /** @var User $user */
        $user = $request->user();

        $recommendations = $this->progressService->getRecommendations($user);

        return response()->json([
            'status' => 'success',
            'message' => 'Recomendaciones académicas obtenidas correctamente.',
            'data' => $recommendations,
        ]);
    }
}
