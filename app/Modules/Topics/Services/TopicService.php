<?php

namespace App\Modules\Topics\Services;

use App\Modules\Academic\Models\OfficialSource;
use App\Modules\Competencies\Models\Competency;
use App\Modules\Topics\Models\Topic;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class TopicService
{
    private const MAX_DEPTH = 3;

    /**
     * Paginate topics with optional hierarchy filters.
     *
     * @param  array{
     *     competency_id?: mixed,
     *     parent_id?: mixed,
     *     roots_only?: bool,
     *     depth?: mixed,
     *     is_active?: bool|null,
     *     per_page?: mixed
     * }  $filters
     * @return LengthAwarePaginator<int, Topic>
     */
    public function list(array $filters = []): LengthAwarePaginator
    {
        $query = Topic::query()
            ->with('competency')
            ->orderBy('competency_id')
            ->orderBy('depth')
            ->orderBy('display_order')
            ->orderBy('code');

        if (isset($filters['competency_id']) && $filters['competency_id'] !== '') {
            $query->where('competency_id', (int) $filters['competency_id']);
        }

        if (! empty($filters['roots_only'])) {
            $query->whereNull('parent_id');
        } elseif (isset($filters['parent_id']) && $filters['parent_id'] !== '') {
            $query->where('parent_id', (int) $filters['parent_id']);
        }

        if (isset($filters['depth']) && $filters['depth'] !== '') {
            $query->where('depth', (int) $filters['depth']);
        }

        if (array_key_exists('is_active', $filters) && $filters['is_active'] !== null) {
            $query->where('is_active', (bool) $filters['is_active']);
        }

        $perPage = is_numeric($filters['per_page'] ?? null) ? (int) $filters['per_page'] : 15;

        return $query->paginate(max(1, min(100, $perPage)));
    }

    /**
     * Create a new topic or subtopic, computing depth automatically on the server.
     *
     * @param  array{
     *     competency_id: int,
     *     parent_id?: int|null,
     *     code: string,
     *     name: string,
     *     description?: string|null,
     *     display_order?: int,
     *     official_source_id?: int|null,
     *     is_active?: bool
     * }  $data
     *
     * @throws ValidationException
     */
    public function create(array $data): Topic
    {
        return DB::transaction(function () use ($data): Topic {
            $competencyId = (int) $data['competency_id'];
            $competency = Competency::query()
                ->whereKey($competencyId)
                ->lockForUpdate()
                ->first();

            if ($competency === null || ! $competency->is_active) {
                throw ValidationException::withMessages([
                    'competency_id' => ['La competencia indicada no existe o no se encuentra activa.'],
                ]);
            }

            $officialSourceId = isset($data['official_source_id']) && $data['official_source_id'] !== ''
                ? (int) $data['official_source_id']
                : null;

            if ($officialSourceId !== null) {
                $this->assertOfficialSourceExists($officialSourceId);
            }

            $parentId = isset($data['parent_id']) && $data['parent_id'] !== ''
                ? (int) $data['parent_id']
                : null;

            $depth = 1;

            if ($parentId !== null) {
                $parent = Topic::query()
                    ->whereKey($parentId)
                    ->lockForUpdate()
                    ->first();

                if ($parent === null || ! $parent->is_active) {
                    throw ValidationException::withMessages([
                        'parent_id' => ['El tema padre indicado no existe o no se encuentra activo.'],
                    ]);
                }

                if ($parent->competency_id !== $competency->id) {
                    throw ValidationException::withMessages([
                        'parent_id' => ['El tema padre debe pertenecer a la misma competencia.'],
                    ]);
                }

                if ($parent->depth >= self::MAX_DEPTH) {
                    throw ValidationException::withMessages([
                        'parent_id' => ['No se pueden crear subtemas más allá de tres niveles de profundidad.'],
                    ]);
                }

                $depth = $parent->depth + 1;
            }

            return Topic::query()->create([
                'competency_id' => $competency->id,
                'parent_id' => $parentId,
                'depth' => $depth,
                'code' => $data['code'],
                'name' => $data['name'],
                'description' => $data['description'] ?? null,
                'display_order' => (int) ($data['display_order'] ?? 0),
                'official_source_id' => $officialSourceId,
                'is_active' => (bool) ($data['is_active'] ?? true),
            ]);
        });
    }

    /**
     * Update an existing topic while enforcing competency and hierarchy integrity.
     *
     * @param  array{
     *     competency_id?: int,
     *     parent_id?: int|null,
     *     code?: string,
     *     name?: string,
     *     description?: string|null,
     *     display_order?: int,
     *     official_source_id?: int|null,
     *     is_active?: bool
     * }  $data
     *
     * @throws ValidationException
     */
    public function update(Topic $topic, array $data): Topic
    {
        return DB::transaction(function () use ($topic, $data): Topic {
            Competency::query()
                ->whereKey($topic->competency_id)
                ->lockForUpdate()
                ->firstOrFail();

            /** @var Topic $lockedTopic */
            $lockedTopic = Topic::query()
                ->whereKey($topic->id)
                ->lockForUpdate()
                ->firstOrFail();

            if (
                array_key_exists('competency_id', $data)
                && (int) $data['competency_id'] !== $lockedTopic->competency_id
            ) {
                $this->assertCanChangeCompetency($lockedTopic, (int) $data['competency_id']);
                $lockedTopic->competency_id = (int) $data['competency_id'];
            }

            if (array_key_exists('is_active', $data) && ! (bool) $data['is_active'] && $lockedTopic->is_active) {
                $this->assertCanDeactivate($lockedTopic);
            }

            if (array_key_exists('official_source_id', $data)) {
                $officialSourceId = $data['official_source_id'] !== null && $data['official_source_id'] !== ''
                    ? (int) $data['official_source_id']
                    : null;

                if ($officialSourceId !== null) {
                    $this->assertOfficialSourceExists($officialSourceId);
                }

                $lockedTopic->official_source_id = $officialSourceId;
            }

            if (array_key_exists('code', $data)) {
                $lockedTopic->code = $data['code'];
            }

            if (array_key_exists('name', $data)) {
                $lockedTopic->name = $data['name'];
            }

            if (array_key_exists('description', $data)) {
                $lockedTopic->description = $data['description'];
            }

            if (array_key_exists('display_order', $data)) {
                $lockedTopic->display_order = (int) $data['display_order'];
            }

            if (array_key_exists('is_active', $data)) {
                $lockedTopic->is_active = (bool) $data['is_active'];
            }

            $lockedTopic->save();

            if (array_key_exists('parent_id', $data)) {
                $requestedParentId = $data['parent_id'] !== null && $data['parent_id'] !== ''
                    ? (int) $data['parent_id']
                    : null;

                if ($requestedParentId !== $lockedTopic->parent_id) {
                    return $this->moveLockedTopic(
                        $lockedTopic,
                        $requestedParentId,
                        array_key_exists('display_order', $data) ? (int) $data['display_order'] : null,
                    );
                }
            }

            return $lockedTopic->refresh();
        });
    }

    /**
     * Move a topic subtree under a new parent (or to root) within the same competency.
     *
     * @throws ValidationException
     */
    public function move(Topic $topic, ?int $newParentId, ?int $displayOrder = null): Topic
    {
        return DB::transaction(function () use ($topic, $newParentId, $displayOrder): Topic {
            Competency::query()
                ->whereKey($topic->competency_id)
                ->lockForUpdate()
                ->firstOrFail();

            /** @var Topic $lockedTopic */
            $lockedTopic = Topic::query()
                ->whereKey($topic->id)
                ->lockForUpdate()
                ->firstOrFail();

            return $this->moveLockedTopic($lockedTopic, $newParentId, $displayOrder);
        });
    }

    /**
     * Deactivate a topic after verifying it has no active children.
     *
     * @throws ValidationException
     */
    public function deactivate(Topic $topic): Topic
    {
        return DB::transaction(function () use ($topic): Topic {
            Competency::query()
                ->whereKey($topic->competency_id)
                ->lockForUpdate()
                ->firstOrFail();

            /** @var Topic $lockedTopic */
            $lockedTopic = Topic::query()
                ->whereKey($topic->id)
                ->lockForUpdate()
                ->firstOrFail();

            if (! $lockedTopic->is_active) {
                return $lockedTopic;
            }

            $this->assertCanDeactivate($lockedTopic);

            $lockedTopic->is_active = false;
            $lockedTopic->save();

            return $lockedTopic->refresh();
        });
    }

    /**
     * Relocate an already locked topic and recalculate depths for its entire subtree.
     *
     * @throws ValidationException
     */
    private function moveLockedTopic(
        Topic $lockedTopic,
        ?int $newParentId,
        ?int $displayOrder,
    ): Topic {
        if ($newParentId === $lockedTopic->id) {
            throw ValidationException::withMessages([
                'parent_id' => ['Un tema no puede ser padre de sí mismo.'],
            ]);
        }

        $descendants = $this->fetchSubtreeDescendants($lockedTopic->id);
        $descendantIds = array_map(static fn (object $row): int => (int) $row->id, $descendants);

        $maxDescendantDepth = $lockedTopic->depth;

        foreach ($descendants as $row) {
            $rowDepth = (int) $row->depth;

            if ($rowDepth > $maxDescendantDepth) {
                $maxDescendantDepth = $rowDepth;
            }
        }

        $subtreeHeight = $maxDescendantDepth - $lockedTopic->depth;
        $newDepth = 1;

        if ($newParentId !== null) {
            if (in_array($newParentId, $descendantIds, true)) {
                throw ValidationException::withMessages([
                    'parent_id' => ['El movimiento generaría un ciclo jerárquico entre temas.'],
                ]);
            }

            $newParent = Topic::query()
                ->whereKey($newParentId)
                ->lockForUpdate()
                ->first();

            if ($newParent === null || ! $newParent->is_active) {
                throw ValidationException::withMessages([
                    'parent_id' => ['El tema padre indicado no existe o no se encuentra activo.'],
                ]);
            }

            if ($newParent->competency_id !== $lockedTopic->competency_id) {
                throw ValidationException::withMessages([
                    'parent_id' => ['El tema padre debe pertenecer a la misma competencia.'],
                ]);
            }

            $newDepth = $newParent->depth + 1;
        }

        if ($newDepth + $subtreeHeight > self::MAX_DEPTH) {
            throw ValidationException::withMessages([
                'parent_id' => ['El movimiento supera la profundidad máxima permitida de tres niveles.'],
            ]);
        }

        $depthDelta = $newDepth - $lockedTopic->depth;

        $lockedTopic->parent_id = $newParentId;
        $lockedTopic->depth = $newDepth;

        if ($displayOrder !== null) {
            $lockedTopic->display_order = $displayOrder;
        }

        $lockedTopic->save();

        if ($depthDelta !== 0 && $descendantIds !== []) {
            Topic::query()
                ->whereIn('id', $descendantIds)
                ->update([
                    'depth' => DB::raw('depth + ('.(int) $depthDelta.')'),
                    'updated_at' => now(),
                ]);
        }

        return $lockedTopic->refresh();
    }

    /**
     * Retrieve all non-deleted descendants of a topic using a PostgreSQL recursive CTE.
     *
     * @return array<int, object{id: int|string, depth: int|string}>
     */
    private function fetchSubtreeDescendants(int $topicId): array
    {
        $sql = <<<'SQL'
            WITH RECURSIVE subtree (id, depth, visited) AS (
                SELECT id, depth, ARRAY[id]
                FROM topics
                WHERE parent_id = :topic_id
                  AND deleted_at IS NULL
                UNION ALL
                SELECT t.id, t.depth, s.visited || t.id
                FROM topics t
                INNER JOIN subtree s ON t.parent_id = s.id
                WHERE t.deleted_at IS NULL
                  AND NOT (t.id = ANY(s.visited))
            )
            SELECT id, depth
            FROM subtree
            SQL;

        return DB::select($sql, ['topic_id' => $topicId]);
    }

    /**
     * Validate that changing a topic's competency does not break hierarchy or profile assignments.
     *
     * @throws ValidationException
     */
    private function assertCanChangeCompetency(Topic $topic, int $newCompetencyId): void
    {
        if ($topic->parent_id !== null) {
            throw ValidationException::withMessages([
                'competency_id' => ['No se puede cambiar la competencia de un subtema mientras tenga un tema padre asignado.'],
            ]);
        }

        $hasChildren = Topic::query()
            ->where('parent_id', $topic->id)
            ->exists();

        if ($hasChildren) {
            throw ValidationException::withMessages([
                'competency_id' => ['No se puede cambiar la competencia de un tema que tiene subtemas asociados.'],
            ]);
        }

        if ($topic->preparationProfiles()->exists()) {
            throw ValidationException::withMessages([
                'competency_id' => ['No se puede cambiar la competencia de un tema asignado a perfiles de preparación.'],
            ]);
        }

        $targetCompetency = Competency::query()
            ->whereKey($newCompetencyId)
            ->lockForUpdate()
            ->first();

        if ($targetCompetency === null || ! $targetCompetency->is_active) {
            throw ValidationException::withMessages([
                'competency_id' => ['La competencia destino no existe o no se encuentra activa.'],
            ]);
        }
    }

    /**
     * Ensure the topic has no active children before deactivation.
     *
     * @throws ValidationException
     */
    private function assertCanDeactivate(Topic $topic): void
    {
        $hasActiveChildren = Topic::query()
            ->where('parent_id', $topic->id)
            ->where('is_active', true)
            ->exists();

        if ($hasActiveChildren) {
            throw ValidationException::withMessages([
                'is_active' => ['No se puede desactivar un tema que tiene subtemas activos.'],
            ]);
        }
    }

    /**
     * Ensure the referenced official source exists.
     *
     * @throws ValidationException
     */
    private function assertOfficialSourceExists(int $officialSourceId): void
    {
        if (! OfficialSource::query()->whereKey($officialSourceId)->exists()) {
            throw ValidationException::withMessages([
                'official_source_id' => ['La fuente oficial indicada no existe.'],
            ]);
        }
    }
}
