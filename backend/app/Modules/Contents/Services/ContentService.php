<?php

namespace App\Modules\Contents\Services;

use App\Models\User;
use App\Modules\Academic\Models\PreparationProfile;
use App\Modules\Contents\Models\Content;
use App\Modules\Topics\Models\Topic;
use App\Modules\Users\Models\UserPreparationProfile;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\ModelNotFoundException;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class ContentService
{
    /**
     * Paginate contents with optional admin filters.
     *
     * @param  array{
     *     topic_id?: int|string|null,
     *     preparation_profile_id?: int|string|null,
     *     content_type?: string|null,
     *     scope_type?: string|null,
     *     is_published?: bool|null,
     *     search?: string|null,
     *     per_page?: mixed
     * }  $filters
     * @return LengthAwarePaginator<int, Content>
     */
    public function list(array $filters = []): LengthAwarePaginator
    {
        $query = Content::query()
            ->with(['topic', 'officialSource', 'preparationProfiles'])
            ->orderBy('topic_id')
            ->orderBy('display_order')
            ->orderBy('id');

        if (! empty($filters['topic_id'])) {
            $query->where('topic_id', (int) $filters['topic_id']);
        }

        if (! empty($filters['preparation_profile_id'])) {
            $profileId = (int) $filters['preparation_profile_id'];
            $query->whereHas('preparationProfiles', function ($q) use ($profileId): void {
                $q->where('preparation_profiles.id', $profileId);
            });
        }

        if (! empty($filters['content_type'])) {
            $query->where('content_type', $filters['content_type']);
        }

        if (! empty($filters['scope_type'])) {
            $query->where('scope_type', $filters['scope_type']);
        }

        if (array_key_exists('is_published', $filters) && $filters['is_published'] !== null) {
            $query->where('is_published', (bool) $filters['is_published']);
        }

        if (! empty($filters['search'])) {
            $search = (string) $filters['search'];
            $query->where(function ($q) use ($search): void {
                $q->where('title', 'like', "%{$search}%")
                    ->orWhere('body_markdown', 'like', "%{$search}%");
            });
        }

        $perPage = is_numeric($filters['per_page'] ?? null) ? (int) $filters['per_page'] : 15;

        return $query->paginate(max(1, min(100, $perPage)));
    }

    /**
     * List published contents available for the authenticated student's active preparation profile.
     *
     * @param  array{
     *     topic_id?: int|string|null,
     *     content_type?: string|null,
     *     search?: string|null,
     *     per_page?: mixed
     * }  $filters
     * @return array{paginator: LengthAwarePaginator<int, Content>, active_profile: PreparationProfile}
     *
     * @throws ValidationException
     */
    public function listForStudent(User $user, array $filters = []): array
    {
        $activeProfile = $this->resolveActiveProfileForUser($user);

        $query = Content::query()
            ->where('is_published', true)
            ->whereHas('preparationProfiles', function ($q) use ($activeProfile): void {
                $q->where('preparation_profiles.id', $activeProfile->id);
            })
            ->with(['topic', 'officialSource', 'attachments'])
            ->orderBy('display_order')
            ->orderBy('id');

        if (! empty($filters['topic_id'])) {
            $query->where('topic_id', (int) $filters['topic_id']);
        }

        if (! empty($filters['content_type'])) {
            $query->where('content_type', $filters['content_type']);
        }

        if (! empty($filters['search'])) {
            $search = (string) $filters['search'];
            $query->where(function ($q) use ($search): void {
                $q->where('title', 'like', "%{$search}%")
                    ->orWhere('body_markdown', 'like', "%{$search}%");
            });
        }

        $perPage = is_numeric($filters['per_page'] ?? null) ? (int) $filters['per_page'] : 15;
        $paginator = $query->paginate(max(1, min(100, $perPage)));

        return [
            'paginator' => $paginator,
            'active_profile' => $activeProfile,
        ];
    }

    /**
     * Retrieve a specific content for the student, verifying it belongs to their active preparation profile.
     *
     * @throws ValidationException|ModelNotFoundException
     */
    public function getForStudent(User $user, int $contentId): Content
    {
        $activeProfile = $this->resolveActiveProfileForUser($user);

        /** @var Content|null $content */
        $content = Content::query()
            ->whereKey($contentId)
            ->where('is_published', true)
            ->with(['topic', 'officialSource', 'attachments'])
            ->first();

        if ($content === null) {
            throw (new ModelNotFoundException)->setModel(Content::class, [$contentId]);
        }

        $isLinked = $content->preparationProfiles()
            ->where('preparation_profiles.id', $activeProfile->id)
            ->exists();

        if (! $isLinked) {
            throw ValidationException::withMessages([
                'content_id' => ['El contenido solicitado no pertenece a tu perfil de preparación activo.'],
            ]);
        }

        return $content;
    }

    /**
     * Create a new content with profile associations.
     *
     * @param  array{
     *     topic_id: int|string,
     *     title: string,
     *     slug?: string|null,
     *     content_type: string,
     *     scope_type: string,
     *     body_markdown: string,
     *     official_source_id?: int|string|null,
     *     is_published?: bool,
     *     display_order?: int,
     *     preparation_profile_ids?: array<int, int>
     * }  $data
     *
     * @throws ValidationException
     */
    public function create(array $data): Content
    {
        return DB::transaction(function () use ($data): Content {
            $topicId = (int) $data['topic_id'];
            $topic = Topic::query()->whereKey($topicId)->where('is_active', true)->first();

            if ($topic === null) {
                throw ValidationException::withMessages([
                    'topic_id' => ['El tema indicado no existe o se encuentra inactivo.'],
                ]);
            }

            $slug = ! empty($data['slug']) ? Str::slug($data['slug']) : Str::slug($data['title']);
            $this->assertSlugUniqueForTopic($topicId, $slug);

            $profileIds = array_map('intval', $data['preparation_profile_ids'] ?? []);

            if ($data['scope_type'] === 'specific' && empty($profileIds)) {
                throw ValidationException::withMessages([
                    'preparation_profile_ids' => ['Un contenido de alcance específico debe asociarse al menos a un perfil de preparación.'],
                ]);
            }

            if (! empty($profileIds)) {
                $this->assertTopicBelongsToProfiles($topicId, $profileIds);
            }

            $content = Content::query()->create([
                'topic_id' => $topicId,
                'title' => $data['title'],
                'slug' => $slug,
                'content_type' => $data['content_type'],
                'scope_type' => $data['scope_type'],
                'body_markdown' => $data['body_markdown'],
                'official_source_id' => ! empty($data['official_source_id']) ? (int) $data['official_source_id'] : null,
                'is_published' => (bool) ($data['is_published'] ?? false),
                'display_order' => (int) ($data['display_order'] ?? 0),
            ]);

            if (! empty($profileIds)) {
                $syncData = [];
                foreach ($profileIds as $order => $pid) {
                    $syncData[$pid] = ['display_order' => $order];
                }
                $content->preparationProfiles()->sync($syncData);
            }

            return $content->load(['topic', 'officialSource', 'preparationProfiles']);
        });
    }

    /**
     * Update an existing content and its profile associations.
     *
     * @param  array{
     *     topic_id?: int|string,
     *     title?: string,
     *     slug?: string|null,
     *     content_type?: string,
     *     scope_type?: string,
     *     body_markdown?: string,
     *     official_source_id?: int|string|null,
     *     is_published?: bool,
     *     display_order?: int,
     *     preparation_profile_ids?: array<int, int>
     * }  $data
     *
     * @throws ValidationException
     */
    public function update(Content $content, array $data): Content
    {
        return DB::transaction(function () use ($content, $data): Content {
            /** @var Content $lockedContent */
            $lockedContent = Content::query()
                ->whereKey($content->id)
                ->lockForUpdate()
                ->firstOrFail();

            $effectiveTopicId = array_key_exists('topic_id', $data)
                ? (int) $data['topic_id']
                : $lockedContent->topic_id;

            if (array_key_exists('topic_id', $data) && $effectiveTopicId !== $lockedContent->topic_id) {
                $topic = Topic::query()->whereKey($effectiveTopicId)->where('is_active', true)->first();
                if ($topic === null) {
                    throw ValidationException::withMessages([
                        'topic_id' => ['El tema indicado no existe o se encuentra inactivo.'],
                    ]);
                }
                $lockedContent->topic_id = $effectiveTopicId;
            }

            if (array_key_exists('title', $data)) {
                $lockedContent->title = $data['title'];
            }

            if (array_key_exists('slug', $data) || array_key_exists('title', $data) || array_key_exists('topic_id', $data)) {
                $slug = ! empty($data['slug'])
                    ? Str::slug($data['slug'])
                    : (array_key_exists('title', $data) ? Str::slug($data['title']) : $lockedContent->slug);

                $this->assertSlugUniqueForTopic($effectiveTopicId, $slug, $lockedContent->id);
                $lockedContent->slug = $slug;
            }

            if (array_key_exists('content_type', $data)) {
                $lockedContent->content_type = $data['content_type'];
            }

            if (array_key_exists('scope_type', $data)) {
                $lockedContent->scope_type = $data['scope_type'];
            }

            if (array_key_exists('body_markdown', $data)) {
                $lockedContent->body_markdown = $data['body_markdown'];
            }

            if (array_key_exists('official_source_id', $data)) {
                $lockedContent->official_source_id = ! empty($data['official_source_id'])
                    ? (int) $data['official_source_id']
                    : null;
            }

            if (array_key_exists('is_published', $data)) {
                $lockedContent->is_published = (bool) $data['is_published'];
            }

            if (array_key_exists('display_order', $data)) {
                $lockedContent->display_order = (int) $data['display_order'];
            }

            if (array_key_exists('preparation_profile_ids', $data)) {
                $profileIds = array_map('intval', (array) $data['preparation_profile_ids']);

                if ($lockedContent->scope_type === 'specific' && empty($profileIds)) {
                    throw ValidationException::withMessages([
                        'preparation_profile_ids' => ['Un contenido de alcance específico debe asociarse al menos a un perfil de preparación.'],
                    ]);
                }

                if (! empty($profileIds)) {
                    $this->assertTopicBelongsToProfiles($effectiveTopicId, $profileIds);
                }

                $syncData = [];
                foreach ($profileIds as $order => $pid) {
                    $syncData[$pid] = ['display_order' => $order];
                }
                $lockedContent->preparationProfiles()->sync($syncData);
            }

            $lockedContent->save();

            return $lockedContent->refresh()->load(['topic', 'officialSource', 'preparationProfiles']);
        });
    }

    /**
     * Change publication status of a content.
     */
    public function setPublished(Content $content, bool $isPublished): Content
    {
        return DB::transaction(function () use ($content, $isPublished): Content {
            /** @var Content $lockedContent */
            $lockedContent = Content::query()
                ->whereKey($content->id)
                ->lockForUpdate()
                ->firstOrFail();

            $lockedContent->is_published = $isPublished;
            $lockedContent->save();

            return $lockedContent->refresh()->load(['topic', 'officialSource', 'preparationProfiles']);
        });
    }

    /**
     * Soft delete a content.
     */
    public function delete(Content $content): void
    {
        DB::transaction(function () use ($content): void {
            $content->delete();
        });
    }

    /**
     * Ensure the topic is present in profile_topics for all target preparation profiles.
     *
     * @param  array<int, int>  $profileIds
     *
     * @throws ValidationException
     */
    private function assertTopicBelongsToProfiles(int $topicId, array $profileIds): void
    {
        $activeProfilesCount = PreparationProfile::query()
            ->whereIn('id', $profileIds)
            ->where('is_active', true)
            ->count();

        if ($activeProfilesCount !== count($profileIds)) {
            throw ValidationException::withMessages([
                'preparation_profile_ids' => ['Uno o más perfiles de preparación asignados no existen o están inactivos.'],
            ]);
        }

        $linkedProfileIds = DB::table('profile_topics')
            ->where('topic_id', $topicId)
            ->whereIn('preparation_profile_id', $profileIds)
            ->pluck('preparation_profile_id')
            ->map(static fn (mixed $id): int => (int) $id)
            ->all();

        $unlinked = array_diff($profileIds, $linkedProfileIds);

        if (! empty($unlinked)) {
            throw ValidationException::withMessages([
                'preparation_profile_ids' => [
                    'El tema del contenido no está registrado en el temario (profile_topics) de uno o más perfiles asignados.',
                ],
            ]);
        }
    }

    /**
     * Ensure slug uniqueness for the topic.
     *
     * @throws ValidationException
     */
    private function assertSlugUniqueForTopic(int $topicId, string $slug, ?int $ignoreId = null): void
    {
        $query = Content::query()
            ->where('topic_id', $topicId)
            ->where('slug', $slug)
            ->whereNull('deleted_at');

        if ($ignoreId !== null) {
            $query->whereKeyNot($ignoreId);
        }

        if ($query->exists()) {
            throw ValidationException::withMessages([
                'slug' => ['Ya existe un contenido con este slug para el tema seleccionado.'],
            ]);
        }
    }

    /**
     * Resolve the active preparation profile for the authenticated student.
     *
     * @throws ValidationException
     */
    private function resolveActiveProfileForUser(User $user): PreparationProfile
    {
        $enrollment = UserPreparationProfile::query()
            ->where('user_id', $user->id)
            ->where('is_active_context', true)
            ->where('status', 'active')
            ->with('preparationProfile')
            ->first();

        if ($enrollment === null || $enrollment->preparationProfile === null || ! $enrollment->preparationProfile->is_active) {
            throw ValidationException::withMessages([
                'preparation_profile_id' => ['No tienes un perfil de preparación activo seleccionado.'],
            ]);
        }

        return $enrollment->preparationProfile;
    }
}
