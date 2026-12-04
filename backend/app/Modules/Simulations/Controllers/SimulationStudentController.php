<?php

namespace App\Modules\Simulations\Controllers;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Modules\Evaluations\Resources\EvaluationResource;
use App\Modules\Simulations\Requests\SaveAnswerRequest;
use App\Modules\Simulations\Requests\StartSimulationRequest;
use App\Modules\Simulations\Resources\AttemptQuestionResource;
use App\Modules\Simulations\Resources\AttemptResource;
use App\Modules\Simulations\Resources\SimulationResource;
use App\Modules\Simulations\Services\SimulationService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class SimulationStudentController extends Controller
{
    public function __construct(
        private readonly SimulationService $simulationService,
    ) {}

    /**
     * List active simulations available for student's active preparation profile.
     */
    public function available(Request $request): JsonResponse
    {
        /** @var User $user */
        $user = $request->user();

        $paginator = $this->simulationService->listAvailableForStudent(
            $user,
            (int) ($request->query('per_page') ?? 15)
        );

        return response()->json([
            'status' => 'success',
            'message' => 'Simulacros disponibles consultados correctamente.',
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
     * Get detail of a specific available simulation.
     */
    public function simulationDetail(Request $request, int $simulation): JsonResponse
    {
        /** @var User $user */
        $user = $request->user();

        $detail = $this->simulationService->getSimulationDetailForStudent($user, $simulation);

        return response()->json([
            'status' => 'success',
            'message' => 'Detalle del simulacro consultado correctamente.',
            'data' => SimulationResource::make($detail)->resolve($request),
        ], 200);
    }

    /**
     * List student's simulation attempts.
     */
    public function indexAttempts(Request $request): JsonResponse
    {
        /** @var User $user */
        $user = $request->user();

        $paginator = $this->simulationService->listStudentAttempts($user, [
            'status' => $request->query('status'),
            'per_page' => $request->query('per_page'),
        ]);

        return response()->json([
            'status' => 'success',
            'message' => 'Historial de simulacros consultado correctamente.',
            'data' => AttemptResource::collection($paginator->items())->resolve($request),
            'meta' => [
                'current_page' => $paginator->currentPage(),
                'per_page' => $paginator->perPage(),
                'total' => $paginator->total(),
                'last_page' => $paginator->lastPage(),
            ],
        ], 200);
    }

    /**
     * Start a new simulation attempt.
     */
    public function start(StartSimulationRequest $request): JsonResponse
    {
        /** @var User $user */
        $user = $request->user();

        $attempt = $this->simulationService->startSimulation(
            $user,
            (int) $request->validated('simulation_id')
        );

        return response()->json([
            'status' => 'success',
            'message' => 'Simulacro formal iniciado correctamente.',
            'data' => AttemptResource::make($attempt)->resolve($request),
        ], 201);
    }

    /**
     * Get detail of a specific simulation attempt.
     */
    public function showAttempt(Request $request, int $attempt): JsonResponse
    {
        /** @var User $user */
        $user = $request->user();

        $attemptModel = $this->simulationService->getAttempt($user, $attempt);

        return response()->json([
            'status' => 'success',
            'message' => 'Intento de simulacro consultado correctamente.',
            'data' => AttemptResource::make($attemptModel)->resolve($request),
        ], 200);
    }

    /**
     * List questions in an attempt.
     */
    public function questions(Request $request, int $attempt): JsonResponse
    {
        /** @var User $user */
        $user = $request->user();

        $answers = $this->simulationService->getAttemptAnswers($user, $attempt);

        return response()->json([
            'status' => 'success',
            'message' => 'Preguntas del simulacro consultadas correctamente.',
            'data' => AttemptQuestionResource::collection($answers)->resolve($request),
        ], 200);
    }

    /**
     * Get a specific question inside an attempt.
     */
    public function question(Request $request, int $attempt, int $question): JsonResponse
    {
        /** @var User $user */
        $user = $request->user();

        $answer = $this->simulationService->getAttemptAnswer($user, $attempt, $question);

        return response()->json([
            'status' => 'success',
            'message' => 'Pregunta del simulacro consultada correctamente.',
            'data' => AttemptQuestionResource::make($answer)->resolve($request),
        ], 200);
    }

    /**
     * Save an answer, enforcing time expiration.
     */
    public function saveAnswer(SaveAnswerRequest $request, int $attempt): JsonResponse
    {
        /** @var User $user */
        $user = $request->user();

        $answer = $this->simulationService->saveAnswer(
            $user,
            $attempt,
            (int) $request->validated('question_id'),
            (int) $request->validated('selected_option_id'),
        );

        return response()->json([
            'status' => 'success',
            'message' => 'Respuesta registrada correctamente.',
            'data' => AttemptQuestionResource::make($answer)->resolve($request),
        ], 200);
    }

    /**
     * Get simulation progress metrics and time remaining.
     */
    public function progress(Request $request, int $attempt): JsonResponse
    {
        /** @var User $user */
        $user = $request->user();

        $progress = $this->simulationService->getProgress($user, $attempt);

        return response()->json([
            'status' => 'success',
            'message' => 'Progreso del simulacro consultado correctamente.',
            'data' => $progress,
        ], 200);
    }

    /**
     * Finish simulation attempt and generate formal evaluation.
     */
    public function finish(Request $request, int $attempt): JsonResponse
    {
        /** @var User $user */
        $user = $request->user();

        $evaluation = $this->simulationService->finishSimulation($user, $attempt);

        return response()->json([
            'status' => 'success',
            'message' => 'Simulacro finalizado correctamente.',
            'data' => EvaluationResource::make($evaluation)->resolve($request),
        ], 200);
    }

    /**
     * Get evaluation of a completed simulation.
     */
    public function evaluation(Request $request, int $attempt): JsonResponse
    {
        /** @var User $user */
        $user = $request->user();

        $evaluation = $this->simulationService->getEvaluation($user, $attempt);

        return response()->json([
            'status' => 'success',
            'message' => 'Evaluación del simulacro consultada correctamente.',
            'data' => EvaluationResource::make($evaluation)->resolve($request),
        ], 200);
    }
}
