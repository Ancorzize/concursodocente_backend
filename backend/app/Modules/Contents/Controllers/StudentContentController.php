<?php

namespace App\Modules\Contents\Controllers;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Modules\Contents\Resources\ContentResource;
use App\Modules\Contents\Services\ContentService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class StudentContentController extends Controller
{
    public function __construct(
        private readonly ContentService $contentService,
    ) {}

    /**
     * List published contents belonging to the authenticated student's active preparation profile.
     */
    public function index(Request $request): JsonResponse
    {
        /** @var User $user */
        $user = $request->user();

        $result = $this->contentService->listForStudent($user, [
            'topic_id' => $request->query('topic_id'),
            'content_type' => $request->query('content_type'),
            'search' => $request->query('search'),
            'per_page' => $request->query('per_page'),
        ]);

        $paginator = $result['paginator'];
        $activeProfile = $result['active_profile'];

        return response()->json([
            'status' => 'success',
            'message' => 'Contenidos de tu perfil de preparación consultados correctamente.',
            'data' => ContentResource::collection($paginator->items())->resolve($request),
            'meta' => [
                'active_profile' => [
                    'id' => $activeProfile->id,
                    'code' => $activeProfile->code,
                    'name' => $activeProfile->name,
                ],
                'current_page' => $paginator->currentPage(),
                'per_page' => $paginator->perPage(),
                'total' => $paginator->total(),
                'last_page' => $paginator->lastPage(),
            ],
        ], 200);
    }

    /**
     * Display a specific content, verifying it belongs to the authenticated student's active preparation profile.
     */
    public function show(Request $request, int $content): JsonResponse
    {
        /** @var User $user */
        $user = $request->user();

        $contentModel = $this->contentService->getForStudent($user, $content);

        return response()->json([
            'status' => 'success',
            'message' => 'Contenido consultado correctamente.',
            'data' => ContentResource::make($contentModel)->resolve($request),
        ], 200);
    }
}
