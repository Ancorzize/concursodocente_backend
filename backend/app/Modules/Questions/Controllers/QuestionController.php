<?php

namespace App\Modules\Questions\Controllers;

use App\Http\Controllers\Controller;
use App\Modules\Questions\Models\Question;
use App\Modules\Questions\Requests\StoreQuestionRequest;
use App\Modules\Questions\Requests\UpdateQuestionRequest;
use App\Modules\Questions\Resources\QuestionResource;
use App\Modules\Questions\Services\QuestionService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class QuestionController extends Controller
{
    public function __construct(
        private readonly QuestionService $questionService,
    ) {}

    /**
     * List questions with pagination and filters.
     */
    public function index(Request $request): JsonResponse
    {
        $paginator = $this->questionService->list([
            'competency_id' => $request->query('competency_id'),
            'topic_id' => $request->query('topic_id'),
            'preparation_profile_id' => $request->query('preparation_profile_id'),
            'selection_process_id' => $request->query('selection_process_id'),
            'scope_type' => $request->query('scope_type'),
            'difficulty' => $request->query('difficulty'),
            'is_active' => $request->has('is_active') ? $request->boolean('is_active') : null,
            'search' => $request->query('search'),
            'per_page' => $request->query('per_page'),
        ]);

        return response()->json([
            'status' => 'success',
            'message' => 'Preguntas consultadas correctamente.',
            'data' => QuestionResource::collection($paginator->items())->resolve($request),
            'meta' => [
                'current_page' => $paginator->currentPage(),
                'per_page' => $paginator->perPage(),
                'total' => $paginator->total(),
                'last_page' => $paginator->lastPage(),
            ],
        ], 200);
    }

    /**
     * Create a new question.
     */
    public function store(StoreQuestionRequest $request): JsonResponse
    {
        $question = $this->questionService->create($request->validated());

        return response()->json([
            'status' => 'success',
            'message' => 'Pregunta creada correctamente.',
            'data' => QuestionResource::make($question)->resolve($request),
        ], 201);
    }

    /**
     * Display a specific question with all its relationships and traceability.
     */
    public function show(Request $request, Question $question): JsonResponse
    {
        $detail = $this->questionService->getQuestionDetail($question);

        return response()->json([
            'status' => 'success',
            'message' => 'Pregunta consultada correctamente.',
            'data' => QuestionResource::make($detail)->resolve($request),
        ], 200);
    }

    /**
     * Update an existing question, versioning if substantive content changes.
     */
    public function update(UpdateQuestionRequest $request, Question $question): JsonResponse
    {
        $updated = $this->questionService->update($question, $request->validated());

        return response()->json([
            'status' => 'success',
            'message' => 'Pregunta actualizada correctamente.',
            'data' => QuestionResource::make($updated)->resolve($request),
        ], 200);
    }

    /**
     * Deactivate a question.
     */
    public function deactivate(Request $request, Question $question): JsonResponse
    {
        $updated = $this->questionService->setActive($question, false);

        return response()->json([
            'status' => 'success',
            'message' => 'Pregunta desactivada correctamente.',
            'data' => QuestionResource::make($updated)->resolve($request),
        ], 200);
    }

    /**
     * Activate a question.
     */
    public function activate(Request $request, Question $question): JsonResponse
    {
        $updated = $this->questionService->setActive($question, true);

        return response()->json([
            'status' => 'success',
            'message' => 'Pregunta activada correctamente.',
            'data' => QuestionResource::make($updated)->resolve($request),
        ], 200);
    }

    /**
     * Soft delete a question and its options.
     */
    public function destroy(Request $request, Question $question): JsonResponse
    {
        $this->questionService->delete($question);

        return response()->json([
            'status' => 'success',
            'message' => 'Pregunta eliminada correctamente.',
        ], 200);
    }
}
