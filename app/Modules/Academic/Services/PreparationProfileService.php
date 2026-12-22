<?php

namespace App\Modules\Academic\Services;

use App\Modules\Academic\Models\AssessmentComponent;
use App\Modules\Academic\Models\PreparationProfile;
use App\Modules\Academic\Models\TeachingPosition;
use App\Modules\Competencies\Models\Competency;
use App\Modules\Topics\Models\Topic;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class PreparationProfileService
{
    /**
     * Paginate preparation profiles with optional filters.
     *
     * @param  array{knowledge_area?: string|null, education_level?: string|null, is_active?: bool|null, per_page?: mixed}  $filters
     * @return LengthAwarePaginator<int, PreparationProfile>
     */
    public function listProfiles(array $filters = []): LengthAwarePaginator
    {
        $query = PreparationProfile::query()->orderBy('code');

        if (isset($filters['knowledge_area']) && $filters['knowledge_area'] !== '') {
            $query->where('knowledge_area', $filters['knowledge_area']);
        }

        if (isset($filters['education_level']) && $filters['education_level'] !== '') {
            $query->where('education_level', $filters['education_level']);
        }

        if (array_key_exists('is_active', $filters) && $filters['is_active'] !== null) {
            $query->where('is_active', (bool) $filters['is_active']);
        }

        $perPage = is_numeric($filters['per_page'] ?? null) ? (int) $filters['per_page'] : 15;

        return $query->paginate(max(1, min(100, $perPage)));
    }

    /**
     * Load the full curricular structure of a preparation profile.
     */
    public function loadProfileDetail(PreparationProfile $profile): PreparationProfile
    {
        return $profile->load([
            'teachingPositions',
            'assessmentComponents',
            'competencies',
            'topics' => static function ($query): void {
                $query->orderBy('profile_topics.display_order')->orderBy('topics.id');
            },
        ]);
    }

    /**
     * Create a new preparation profile.
     *
     * @param  array{
     *     code: string,
     *     name: string,
     *     knowledge_area: string,
     *     education_level: string,
     *     description?: string|null,
     *     is_active?: bool
     * }  $data
     */
    public function createProfile(array $data): PreparationProfile
    {
        return DB::transaction(function () use ($data): PreparationProfile {
            return PreparationProfile::query()->create([
                'code' => $data['code'],
                'name' => $data['name'],
                'knowledge_area' => $data['knowledge_area'],
                'education_level' => $data['education_level'],
                'description' => $data['description'] ?? null,
                'is_active' => (bool) ($data['is_active'] ?? true),
            ]);
        });
    }

    /**
     * Update an existing preparation profile.
     *
     * @param  array{
     *     code?: string,
     *     name?: string,
     *     knowledge_area?: string,
     *     education_level?: string,
     *     description?: string|null,
     *     is_active?: bool
     * }  $data
     */
    public function updateProfile(PreparationProfile $profile, array $data): PreparationProfile
    {
        return DB::transaction(function () use ($profile, $data): PreparationProfile {
            /** @var PreparationProfile $lockedProfile */
            $lockedProfile = PreparationProfile::query()
                ->whereKey($profile->id)
                ->lockForUpdate()
                ->firstOrFail();

            if (array_key_exists('code', $data)) {
                $lockedProfile->code = $data['code'];
            }

            if (array_key_exists('name', $data)) {
                $lockedProfile->name = $data['name'];
            }

            if (array_key_exists('knowledge_area', $data)) {
                $lockedProfile->knowledge_area = $data['knowledge_area'];
            }

            if (array_key_exists('education_level', $data)) {
                $lockedProfile->education_level = $data['education_level'];
            }

            if (array_key_exists('description', $data)) {
                $lockedProfile->description = $data['description'];
            }

            if (array_key_exists('is_active', $data)) {
                $lockedProfile->is_active = (bool) $data['is_active'];
            }

            $lockedProfile->save();

            return $lockedProfile->refresh();
        });
    }

    /**
     * Synchronize the teaching positions linked to a preparation profile.
     *
     * @param  array<int, int|string>  $teachingPositionIds
     *
     * @throws ValidationException
     */
    public function syncPositions(PreparationProfile $profile, array $teachingPositionIds): void
    {
        DB::transaction(function () use ($profile, $teachingPositionIds): void {
            /** @var PreparationProfile $lockedProfile */
            $lockedProfile = PreparationProfile::query()
                ->whereKey($profile->id)
                ->lockForUpdate()
                ->firstOrFail();

            $normalizedIds = $this->normalizeIds($teachingPositionIds);

            if ($normalizedIds !== []) {
                $validIds = TeachingPosition::query()
                    ->whereIn('id', $normalizedIds)
                    ->where('is_active', true)
                    ->pluck('id')
                    ->map(static fn (mixed $id): int => (int) $id)
                    ->all();

                if (count($validIds) !== count($normalizedIds)) {
                    throw ValidationException::withMessages([
                        'teaching_position_ids' => ['Uno o más empleos docentes no existen o no se encuentran activos.'],
                    ]);
                }
            }

            $lockedProfile->teachingPositions()->sync($normalizedIds);
        });
    }

    /**
     * Synchronize the assessment components linked to a preparation profile.
     *
     * @param  array<int, int|string>  $assessmentComponentIds
     *
     * @throws ValidationException
     */
    public function syncComponents(PreparationProfile $profile, array $assessmentComponentIds): void
    {
        DB::transaction(function () use ($profile, $assessmentComponentIds): void {
            /** @var PreparationProfile $lockedProfile */
            $lockedProfile = PreparationProfile::query()
                ->whereKey($profile->id)
                ->lockForUpdate()
                ->firstOrFail();

            $normalizedIds = $this->normalizeIds($assessmentComponentIds);

            if ($normalizedIds !== []) {
                $validIds = AssessmentComponent::query()
                    ->whereIn('id', $normalizedIds)
                    ->where('is_active', true)
                    ->whereHas('assessmentTest', static function ($query): void {
                        $query->where('is_active', true);
                    })
                    ->pluck('id')
                    ->map(static fn (mixed $id): int => (int) $id)
                    ->all();

                if (count($validIds) !== count($normalizedIds)) {
                    throw ValidationException::withMessages([
                        'assessment_component_ids' => ['Uno o más componentes de evaluación no existen, no están activos o pertenecen a una prueba inactiva.'],
                    ]);
                }
            }

            $lockedProfile->assessmentComponents()->sync($normalizedIds);
        });
    }

    /**
     * Synchronize the competencies linked to a preparation profile while preserving topic coherence.
     *
     * @param  array<int, int|string>  $competencyIds
     *
     * @throws ValidationException
     */
    public function syncCompetencies(PreparationProfile $profile, array $competencyIds): void
    {
        DB::transaction(function () use ($profile, $competencyIds): void {
            /** @var PreparationProfile $lockedProfile */
            $lockedProfile = PreparationProfile::query()
                ->whereKey($profile->id)
                ->lockForUpdate()
                ->firstOrFail();

            $normalizedIds = $this->normalizeIds($competencyIds);

            if ($normalizedIds !== []) {
                $validIds = Competency::query()
                    ->whereIn('id', $normalizedIds)
                    ->where('is_active', true)
                    ->pluck('id')
                    ->map(static fn (mixed $id): int => (int) $id)
                    ->all();

                if (count($validIds) !== count($normalizedIds)) {
                    throw ValidationException::withMessages([
                        'competency_ids' => ['Una o más competencias no existen o no se encuentran activas.'],
                    ]);
                }
            }

            $currentCompetencyIds = $lockedProfile->competencies()
                ->pluck('competencies.id')
                ->map(static fn (mixed $id): int => (int) $id)
                ->all();

            $removedCompetencyIds = array_values(array_diff($currentCompetencyIds, $normalizedIds));

            if ($removedCompetencyIds !== []) {
                $hasLinkedTopics = $lockedProfile->topics()
                    ->whereIn('topics.competency_id', $removedCompetencyIds)
                    ->exists();

                if ($hasLinkedTopics) {
                    throw ValidationException::withMessages([
                        'competency_ids' => ['No se pueden retirar competencias que todavía tienen temas asociados en el perfil de preparación.'],
                    ]);
                }
            }

            $lockedProfile->competencies()->sync($normalizedIds);
        });
    }

    /**
     * Synchronize the topics and display orders included in a preparation profile syllabus.
     *
     * @param  array<int, array{topic_id: int|string, display_order?: int|string|null}>  $topicAssignments
     *
     * @throws ValidationException
     */
    public function syncTopics(PreparationProfile $profile, array $topicAssignments): void
    {
        DB::transaction(function () use ($profile, $topicAssignments): void {
            /** @var PreparationProfile $lockedProfile */
            $lockedProfile = PreparationProfile::query()
                ->whereKey($profile->id)
                ->lockForUpdate()
                ->firstOrFail();

            $syncPayload = [];

            foreach ($topicAssignments as $index => $assignment) {
                if (! is_array($assignment) || ! isset($assignment['topic_id']) || $assignment['topic_id'] === '') {
                    throw ValidationException::withMessages([
                        "topic_assignments.{$index}.topic_id" => ['Cada asignación debe incluir un identificador de tema válido.'],
                    ]);
                }

                $topicId = (int) $assignment['topic_id'];

                if (array_key_exists($topicId, $syncPayload)) {
                    throw ValidationException::withMessages([
                        'topic_assignments' => ['No se pueden enviar temas duplicados en la misma sincronización.'],
                    ]);
                }

                $syncPayload[$topicId] = [
                    'display_order' => isset($assignment['display_order']) && $assignment['display_order'] !== ''
                        ? (int) $assignment['display_order']
                        : 0,
                ];
            }

            $topicIds = array_keys($syncPayload);

            if ($topicIds !== []) {
                $topics = Topic::query()
                    ->whereIn('id', $topicIds)
                    ->where('is_active', true)
                    ->get(['id', 'competency_id']);

                if ($topics->count() !== count($topicIds)) {
                    throw ValidationException::withMessages([
                        'topic_assignments' => ['Uno o más temas no existen o no se encuentran activos.'],
                    ]);
                }

                $linkedCompetencyIds = $lockedProfile->competencies()
                    ->pluck('competencies.id')
                    ->map(static fn (mixed $id): int => (int) $id)
                    ->all();

                foreach ($topics as $topic) {
                    if (! in_array((int) $topic->competency_id, $linkedCompetencyIds, true)) {
                        throw ValidationException::withMessages([
                            'topic_assignments' => ['No se pueden asociar temas cuya competencia no está vinculada al perfil de preparación.'],
                        ]);
                    }
                }
            }

            $lockedProfile->topics()->sync($syncPayload);
        });
    }

    /**
     * Normalize and deduplicate a list of integer identifiers.
     *
     * @param  array<int, int|string>  $ids
     * @return array<int, int>
     */
    private function normalizeIds(array $ids): array
    {
        return array_values(array_unique(array_map(
            static fn (int|string $id): int => (int) $id,
            $ids,
        )));
    }
}
