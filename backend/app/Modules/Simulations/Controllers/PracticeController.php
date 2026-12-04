<?php

namespace App\Modules\Simulations\Controllers;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Modules\Evaluations\Resources\EvaluationResource;
use App\Modules\Simulations\Requests\SaveAnswerRequest;
use App\Modules\Simulations\Requests\StartPracticeRequest;
use App\Modules\Simulations\Resources\AttemptQuestionResource;
use App\Modules\Simulations\Resources\AttemptResource;
use App\Modules\Simulations\Services\PracticeService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class PracticeController extends Controller
{
    public function __construct(
        private readonly PracticeService $practiceService,
    ) {}

    /**
     * List practice attempts for the student.
     */
    public function index(Request $request): JsonResponse
    {
        /** @var User $user */
        $user = $request->user();

        $paginator = $this->practiceService->listAttempts($user, [
            'status' => $request->query('status'),
            'per_page' => $request->query('per_page'),
        ]);

        return response()->json([
            'status' => 'success',
            'message' => 'Historial de prácticas consultado correctamente.',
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
     * Start a new practice attempt.
     */
    public function store(StartPracticeRequest $request): JsonResponse
    {
        /** @var User $user */
        $user = $request->user();

        $attempt = $this->practiceService->startPractice($user, $request->validated());

        return response()->json([
            'status' => 'success',
            'message' => 'Práctica iniciada correctamente.',
            'data' => AttemptResource::make($attempt)->resolve($request),
        ], 201);
    }

    /**
     * Get detail of a specific practice attempt.
     */
    public function show(Request $request, int $attempt): JsonResponse
    {
        /** @var User $user */
        $user = $request->user();

        $attemptModel = $this->practiceService->getAttempt($user, $attempt);

        return response()->json([
            'status' => 'success',
            'message' => 'Intento de práctica consultado correctamente.',
            'data' => AttemptResource::make($attemptModel)->resolve($request),
        ], 200);
    }

    /**
     * List all questions in an attempt.
     */
    public function questions(Request $request, int $attempt): JsonResponse
    {
        /** @var User $user */
        $user = $request->user();

        $answers = $this->practiceService->getAttemptAnswers($user, $attempt);

        return response()->json([
            'status' => 'success',
            'message' => 'Preguntas de la práctica consultadas correctamente.',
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

        $answer = $this->practiceService->getAttemptAnswer($user, $attempt, $question);

        return response()->json([
            'status' => 'success',
            'message' => 'Pregunta consultada correctamente.',
            'data' => AttemptQuestionResource::make($answer)->resolve($request),
        ], 200);
    }

    /**
     * Save or update an answer for an in-progress attempt.
     */
    public function saveAnswer(SaveAnswerRequest $request, int $attempt): JsonResponse
    {
        /** @var User $user */
        $user = $request->user();

        $answer = $this->practiceService->saveAnswer(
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
     * Get attempt progress metrics.
     */
    public function progress(Request $request, int $attempt): JsonResponse
    {
        /** @var User $user */
        $user = $request->user();

        $progress = $this->practiceService->getProgress($user, $attempt);

        return response()->json([
            'status' => 'success',
            'message' => 'Progreso del intento consultado correctamente.',
            'data' => $progress,
        ], 200);
    }

    /**
     * Finish practice attempt and generate evaluation summary.
     */
    public function finish(Request $request, int $attempt): JsonResponse
    {
        /** @var User $user */
        $user = $request->user();

        $evaluation = $this->practiceService->finishPractice($user, $attempt);

        return response()->json([
            'status' => 'success',
            'message' => 'Práctica finalizada correctamente.',
            'data' => EvaluationResource::make($evaluation)->resolve($request),
        ], 200);
    }

    /**
     * Get evaluation of a finished attempt.
     */
    public function evaluation(Request $request, int $attempt): JsonResponse
    {
        /** @var User $user */
        $user = $request->user();

        $evaluation = $this->practiceService->getEvaluation($user, $attempt);

        return response()->json([
            'status' => 'success',
            'message' => 'Evaluación de práctica consultada correctamente.',
            'data' => EvaluationResource::make($evaluation)->resolve($request),
        ], 200);
    }
}
