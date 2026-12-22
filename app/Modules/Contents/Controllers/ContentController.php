<?php

namespace App\Modules\Contents\Controllers;

use App\Http\Controllers\Controller;
use App\Modules\Contents\Models\Content;
use App\Modules\Contents\Requests\StoreContentRequest;
use App\Modules\Contents\Requests\UpdateContentRequest;
use App\Modules\Contents\Resources\ContentResource;
use App\Modules\Contents\Services\ContentService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ContentController extends Controller
{
    public function __construct(
        private readonly ContentService $contentService,
    ) {}

    /**
     * List contents with pagination and filters.
     */
    public function index(Request $request): JsonResponse
    {
        $paginator = $this->contentService->list([
            'topic_id' => $request->query('topic_id'),
            'preparation_profile_id' => $request->query('preparation_profile_id'),
            'content_type' => $request->query('content_type'),
            'scope_type' => $request->query('scope_type'),
            'is_published' => $request->has('is_published') ? $request->boolean('is_published') : null,
            'search' => $request->query('search'),
            'per_page' => $request->query('per_page'),
        ]);

        return response()->json([
            'status' => 'success',
            'message' => 'Contenidos consultados correctamente.',
            'data' => ContentResource::collection($paginator->items())->resolve($request),
            'meta' => [
                'current_page' => $paginator->currentPage(),
                'per_page' => $paginator->perPage(),
                'total' => $paginator->total(),
                'last_page' => $paginator->lastPage(),
            ],
        ], 200);
    }

    /**
     * Create a new content.
     */
    public function store(StoreContentRequest $request): JsonResponse
    {
        $content = $this->contentService->create($request->validated());

        return response()->json([
            'status' => 'success',
            'message' => 'Contenido creado correctamente.',
            'data' => ContentResource::make($content)->resolve($request),
        ], 201);
    }

    /**
     * Display a specific content.
     */
    public function show(Request $request, Content $content): JsonResponse
    {
        $content->load(['topic', 'officialSource', 'preparationProfiles', 'attachments']);

        return response()->json([
            'status' => 'success',
            'message' => 'Contenido consultado correctamente.',
            'data' => ContentResource::make($content)->resolve($request),
        ], 200);
    }

    /**
     * Update an existing content.
     */
    public function update(UpdateContentRequest $request, Content $content): JsonResponse
    {
        $updated = $this->contentService->update($content, $request->validated());

        return response()->json([
            'status' => 'success',
            'message' => 'Contenido actualizado correctamente.',
            'data' => ContentResource::make($updated)->resolve($request),
        ], 200);
    }

    /**
     * Deactivate (unpublish) a content.
     */
    public function deactivate(Request $request, Content $content): JsonResponse
    {
        $updated = $this->contentService->setPublished($content, false);

        return response()->json([
            'status' => 'success',
            'message' => 'Contenido desactivado (despublicado) correctamente.',
            'data' => ContentResource::make($updated)->resolve($request),
        ], 200);
    }

    /**
     * Publish a content.
     */
    public function publish(Request $request, Content $content): JsonResponse
    {
        $updated = $this->contentService->setPublished($content, true);

        return response()->json([
            'status' => 'success',
            'message' => 'Contenido publicado correctamente.',
            'data' => ContentResource::make($updated)->resolve($request),
        ], 200);
    }

    /**
     * Delete (soft delete) a content.
     */
    public function destroy(Request $request, Content $content): JsonResponse
    {
        $this->contentService->delete($content);

        return response()->json([
            'status' => 'success',
            'message' => 'Contenido eliminado correctamente.',
        ], 200);
    }
}
