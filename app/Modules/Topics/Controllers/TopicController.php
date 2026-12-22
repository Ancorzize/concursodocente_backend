<?php

namespace App\Modules\Topics\Controllers;

use App\Http\Controllers\Controller;
use App\Modules\Topics\Models\Topic;
use App\Modules\Topics\Requests\MoveTopicRequest;
use App\Modules\Topics\Requests\StoreTopicRequest;
use App\Modules\Topics\Requests\UpdateTopicRequest;
use App\Modules\Topics\Resources\TopicResource;
use App\Modules\Topics\Services\TopicService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class TopicController extends Controller
{
    public function __construct(
        private readonly TopicService $topicService,
    ) {}

    /**
     * List topics with optional hierarchy filters.
     */
    public function index(Request $request): JsonResponse
    {
        $paginator = $this->topicService->list([
            'competency_id' => $request->query('competency_id'),
            'parent_id' => $request->query('parent_id'),
            'roots_only' => $request->boolean('roots_only'),
            'depth' => $request->query('depth'),
            'is_active' => $request->has('is_active') ? $request->boolean('is_active') : null,
            'per_page' => $request->query('per_page'),
        ]);

        return response()->json([
            'status' => 'success',
            'message' => 'Temas consultados correctamente.',
            'data' => TopicResource::collection($paginator->items())->resolve($request),
            'meta' => [
                'current_page' => $paginator->currentPage(),
                'per_page' => $paginator->perPage(),
                'total' => $paginator->total(),
                'last_page' => $paginator->lastPage(),
            ],
        ], 200);
    }

    /**
     * Create a new topic or subtopic.
     */
    public function store(StoreTopicRequest $request): JsonResponse
    {
        $topic = $this->topicService->create($request->validated());
        $topic->load(['competency', 'parent']);

        return response()->json([
            'status' => 'success',
            'message' => 'Tema creado correctamente.',
            'data' => TopicResource::make($topic)->resolve($request),
        ], 201);
    }

    /**
     * Display a specific topic with its parent and direct children.
     */
    public function show(Request $request, Topic $topic): JsonResponse
    {
        $topic->load([
            'competency',
            'parent',
            'officialSource',
            'children' => static function ($query): void {
                $query->orderBy('display_order')->orderBy('code');
            },
        ]);

        return response()->json([
            'status' => 'success',
            'message' => 'Tema consultado correctamente.',
            'data' => TopicResource::make($topic)->resolve($request),
        ], 200);
    }

    /**
     * Update an existing topic.
     */
    public function update(UpdateTopicRequest $request, Topic $topic): JsonResponse
    {
        $updated = $this->topicService->update($topic, $request->validated());
        $updated->load(['competency', 'parent']);

        return response()->json([
            'status' => 'success',
            'message' => 'Tema actualizado correctamente.',
            'data' => TopicResource::make($updated)->resolve($request),
        ], 200);
    }

    /**
     * Move a topic subtree within its competency hierarchy.
     */
    public function move(MoveTopicRequest $request, Topic $topic): JsonResponse
    {
        $validated = $request->validated();

        $moved = $this->topicService->move(
            $topic,
            $validated['parent_id'] !== null ? (int) $validated['parent_id'] : null,
            isset($validated['display_order']) ? (int) $validated['display_order'] : null,
        );
        $moved->load(['competency', 'parent']);

        return response()->json([
            'status' => 'success',
            'message' => 'Tema movido correctamente.',
            'data' => TopicResource::make($moved)->resolve($request),
        ], 200);
    }

    /**
     * Deactivate a topic.
     */
    public function deactivate(Request $request, Topic $topic): JsonResponse
    {
        $deactivated = $this->topicService->deactivate($topic);
        $deactivated->load(['competency', 'parent']);

        return response()->json([
            'status' => 'success',
            'message' => 'Tema desactivado correctamente.',
            'data' => TopicResource::make($deactivated)->resolve($request),
        ], 200);
    }
}
