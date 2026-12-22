<?php

namespace App\Modules\Academic\Services;

use App\Modules\Academic\Models\AssessmentComponent;
use App\Modules\Academic\Models\AssessmentTest;
use App\Modules\Academic\Models\OfficialSource;
use App\Modules\Academic\Models\OfficialSourceScope;
use App\Modules\Academic\Models\SelectionProcess;
use App\Modules\Academic\Models\TeachingPosition;
use App\Modules\Academic\Models\TeachingPositionComponent;
use App\Modules\Academic\Models\TeachingPositionTest;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class AcademicCatalogService
{
    /**
     * Paginate selection processes with optional filters.
     *
     * @param  array{status?: string|null, is_active?: bool|null, year?: int|null, per_page?: int}  $filters
     * @return LengthAwarePaginator<int, SelectionProcess>
     */
    public function listSelectionProcesses(array $filters = []): LengthAwarePaginator
    {
        $query = SelectionProcess::query()->orderByDesc('year')->orderBy('code');

        if (isset($filters['status']) && $filters['status'] !== '') {
            $query->where('status', $filters['status']);
        }

        if (array_key_exists('is_active', $filters) && $filters['is_active'] !== null) {
            $query->where('is_active', (bool) $filters['is_active']);
        }

        if (isset($filters['year'])) {
            $query->where('year', (int) $filters['year']);
        }

        return $query->paginate($this->resolvePerPage($filters['per_page'] ?? null));
    }

    /**
     * Create a new selection process.
     *
     * @param  array<string, mixed>  $data
     */
    public function createSelectionProcess(array $data): SelectionProcess
    {
        return DB::transaction(static fn (): SelectionProcess => SelectionProcess::query()->create([
            'code' => $data['code'],
            'name' => $data['name'],
            'issuing_entity' => $data['issuing_entity'],
            'year' => (int) $data['year'],
            'description' => $data['description'] ?? null,
            'schedule_summary' => $data['schedule_summary'] ?? null,
            'status' => $data['status'],
            'is_active' => (bool) ($data['is_active'] ?? true),
        ]));
    }

    /**
     * Update an existing selection process.
     *
     * @param  array<string, mixed>  $data
     */
    public function updateSelectionProcess(SelectionProcess $selectionProcess, array $data): SelectionProcess
    {
        return DB::transaction(static function () use ($selectionProcess, $data): SelectionProcess {
            $selectionProcess->fill($data);
            $selectionProcess->save();

            return $selectionProcess->refresh();
        });
    }

    /**
     * Paginate teaching positions with optional filters.
     *
     * @param  array{selection_process_id?: int|null, knowledge_area?: string|null, is_active?: bool|null, per_page?: int}  $filters
     * @return LengthAwarePaginator<int, TeachingPosition>
     */
    public function listTeachingPositions(array $filters = []): LengthAwarePaginator
    {
        $query = TeachingPosition::query()
            ->with('selectionProcess')
            ->orderBy('selection_process_id')
            ->orderBy('opec_code');

        if (isset($filters['selection_process_id'])) {
            $query->where('selection_process_id', (int) $filters['selection_process_id']);
        }

        if (isset($filters['knowledge_area']) && $filters['knowledge_area'] !== '') {
            $query->where('knowledge_area', $filters['knowledge_area']);
        }

        if (array_key_exists('is_active', $filters) && $filters['is_active'] !== null) {
            $query->where('is_active', (bool) $filters['is_active']);
        }

        return $query->paginate($this->resolvePerPage($filters['per_page'] ?? null));
    }

    /**
     * Create a new teaching position.
     *
     * @param  array<string, mixed>  $data
     */
    public function createTeachingPosition(array $data): TeachingPosition
    {
        return DB::transaction(static fn (): TeachingPosition => TeachingPosition::query()->create([
            'selection_process_id' => (int) $data['selection_process_id'],
            'opec_code' => $data['opec_code'],
            'title' => $data['title'],
            'education_level' => $data['education_level'],
            'knowledge_area' => $data['knowledge_area'],
            'education_requirements' => $data['education_requirements'] ?? null,
            'experience_requirements' => $data['experience_requirements'] ?? null,
            'functions_summary' => $data['functions_summary'] ?? null,
            'is_active' => (bool) ($data['is_active'] ?? true),
        ])->load('selectionProcess'));
    }

    /**
     * Update an existing teaching position.
     *
     * @param  array<string, mixed>  $data
     */
    public function updateTeachingPosition(TeachingPosition $teachingPosition, array $data): TeachingPosition
    {
        return DB::transaction(static function () use ($teachingPosition, $data): TeachingPosition {
            $teachingPosition->fill($data);
            $teachingPosition->save();

            return $teachingPosition->refresh()->load('selectionProcess');
        });
    }

    /**
     * Paginate official sources with optional filters.
     *
     * @param  array{document_type?: string|null, document_year?: int|null, per_page?: int}  $filters
     * @return LengthAwarePaginator<int, OfficialSource>
     */
    public function listOfficialSources(array $filters = []): LengthAwarePaginator
    {
        $query = OfficialSource::query()->orderByDesc('document_year')->orderBy('title');

        if (isset($filters['document_type']) && $filters['document_type'] !== '') {
            $query->where('document_type', $filters['document_type']);
        }

        if (isset($filters['document_year'])) {
            $query->where('document_year', (int) $filters['document_year']);
        }

        return $query->paginate($this->resolvePerPage($filters['per_page'] ?? null));
    }

    /**
     * Create a new official source.
     *
     * @param  array<string, mixed>  $data
     */
    public function createOfficialSource(array $data): OfficialSource
    {
        return DB::transaction(static fn (): OfficialSource => OfficialSource::query()->create([
            'title' => $data['title'],
            'document_type' => $data['document_type'],
            'issuing_entity' => $data['issuing_entity'],
            'document_number' => $data['document_number'] ?? null,
            'document_year' => isset($data['document_year']) ? (int) $data['document_year'] : null,
            'reference_url' => $data['reference_url'] ?? null,
            'published_at' => $data['published_at'] ?? null,
            'version_label' => $data['version_label'],
        ]));
    }

    /**
     * Update an existing official source.
     *
     * @param  array<string, mixed>  $data
     */
    public function updateOfficialSource(OfficialSource $officialSource, array $data): OfficialSource
    {
        return DB::transaction(static function () use ($officialSource, $data): OfficialSource {
            $officialSource->fill($data);
            $officialSource->save();

            return $officialSource->refresh();
        });
    }

    /**
     * Paginate official source scopes with optional context filters.
     *
     * @param  array{
     *     selection_process_id?: int|null,
     *     teaching_position_id?: int|null,
     *     official_source_id?: int|null,
     *     status?: string|null,
     *     per_page?: int
     * }  $filters
     * @return LengthAwarePaginator<int, OfficialSourceScope>
     */
    public function listOfficialSourceScopes(array $filters = []): LengthAwarePaginator
    {
        $query = OfficialSourceScope::query()
            ->with(['officialSource', 'selectionProcess', 'teachingPosition', 'supersededBySource'])
            ->orderByDesc('effective_from')
            ->orderByDesc('id');

        if (isset($filters['selection_process_id'])) {
            $query->where('selection_process_id', (int) $filters['selection_process_id']);
        }

        if (isset($filters['teaching_position_id'])) {
            $query->where('teaching_position_id', (int) $filters['teaching_position_id']);
        }

        if (isset($filters['official_source_id'])) {
            $query->where('official_source_id', (int) $filters['official_source_id']);
        }

        if (isset($filters['status']) && $filters['status'] !== '') {
            $query->where('status', $filters['status']);
        }

        return $query->paginate($this->resolvePerPage($filters['per_page'] ?? null));
    }

    /**
     * Paginate assessment tests with optional filters.
     *
     * @param  array{selection_process_id?: int|null, is_active?: bool|null, per_page?: int}  $filters
     * @return LengthAwarePaginator<int, AssessmentTest>
     */
    public function listAssessmentTests(array $filters = []): LengthAwarePaginator
    {
        $query = AssessmentTest::query()
            ->with('selectionProcess')
            ->orderBy('selection_process_id')
            ->orderBy('display_order')
            ->orderBy('code');

        if (isset($filters['selection_process_id'])) {
            $query->where('selection_process_id', (int) $filters['selection_process_id']);
        }

        if (array_key_exists('is_active', $filters) && $filters['is_active'] !== null) {
            $query->where('is_active', (bool) $filters['is_active']);
        }

        return $query->paginate($this->resolvePerPage($filters['per_page'] ?? null));
    }

    /**
     * Create a new assessment test.
     *
     * @param  array<string, mixed>  $data
     */
    public function createAssessmentTest(array $data): AssessmentTest
    {
        return DB::transaction(static fn (): AssessmentTest => AssessmentTest::query()->create([
            'selection_process_id' => (int) $data['selection_process_id'],
            'code' => $data['code'],
            'name' => $data['name'],
            'description' => $data['description'] ?? null,
            'display_order' => (int) ($data['display_order'] ?? 0),
            'is_active' => (bool) ($data['is_active'] ?? true),
        ])->load('selectionProcess'));
    }

    /**
     * Update an existing assessment test.
     *
     * @param  array<string, mixed>  $data
     */
    public function updateAssessmentTest(AssessmentTest $assessmentTest, array $data): AssessmentTest
    {
        return DB::transaction(static function () use ($assessmentTest, $data): AssessmentTest {
            $assessmentTest->fill($data);
            $assessmentTest->save();

            return $assessmentTest->refresh()->load('selectionProcess');
        });
    }

    /**
     * Paginate assessment components with optional filters.
     *
     * @param  array{
     *     assessment_test_id?: int|null,
     *     selection_process_id?: int|null,
     *     scope_type?: string|null,
     *     is_active?: bool|null,
     *     per_page?: int
     * }  $filters
     * @return LengthAwarePaginator<int, AssessmentComponent>
     */
    public function listAssessmentComponents(array $filters = []): LengthAwarePaginator
    {
        $query = AssessmentComponent::query()
            ->with(['assessmentTest', 'selectionProcess'])
            ->orderBy('assessment_test_id')
            ->orderBy('display_order')
            ->orderBy('code');

        if (isset($filters['assessment_test_id'])) {
            $query->where('assessment_test_id', (int) $filters['assessment_test_id']);
        }

        if (isset($filters['selection_process_id'])) {
            $query->where('selection_process_id', (int) $filters['selection_process_id']);
        }

        if (isset($filters['scope_type']) && $filters['scope_type'] !== '') {
            $query->where('scope_type', $filters['scope_type']);
        }

        if (array_key_exists('is_active', $filters) && $filters['is_active'] !== null) {
            $query->where('is_active', (bool) $filters['is_active']);
        }

        return $query->paginate($this->resolvePerPage($filters['per_page'] ?? null));
    }

    /**
     * Create a new assessment component aligned with its parent test's selection process.
     *
     * @param  array<string, mixed>  $data
     */
    public function createAssessmentComponent(array $data): AssessmentComponent
    {
        return DB::transaction(static function () use ($data): AssessmentComponent {
            /** @var AssessmentTest $assessmentTest */
            $assessmentTest = AssessmentTest::query()->findOrFail((int) $data['assessment_test_id']);

            return AssessmentComponent::query()->create([
                'selection_process_id' => $assessmentTest->selection_process_id,
                'assessment_test_id' => $assessmentTest->id,
                'code' => $data['code'],
                'name' => $data['name'],
                'scope_type' => $data['scope_type'],
                'display_order' => (int) ($data['display_order'] ?? 0),
                'is_active' => (bool) ($data['is_active'] ?? true),
            ])->load(['assessmentTest', 'selectionProcess']);
        });
    }

    /**
     * Update an existing assessment component.
     *
     * @param  array<string, mixed>  $data
     *
     * @throws ValidationException
     */
    public function updateAssessmentComponent(
        AssessmentComponent $assessmentComponent,
        array $data,
    ): AssessmentComponent {
        return DB::transaction(static function () use ($assessmentComponent, $data): AssessmentComponent {
            /** @var AssessmentComponent $lockedComponent */
            $lockedComponent = AssessmentComponent::query()
                ->whereKey($assessmentComponent->id)
                ->lockForUpdate()
                ->firstOrFail();

            if (
                array_key_exists('assessment_test_id', $data)
                && (int) $data['assessment_test_id'] !== $lockedComponent->assessment_test_id
            ) {
                $hasPositionConfigurations = TeachingPositionComponent::withTrashed()
                    ->where('assessment_component_id', $lockedComponent->id)
                    ->exists();

                if ($hasPositionConfigurations) {
                    throw ValidationException::withMessages([
                        'assessment_test_id' => ['No se puede cambiar la prueba de un componente que tiene configuraciones asociadas en empleos docentes.'],
                    ]);
                }

                /** @var AssessmentTest $targetTest */
                $targetTest = AssessmentTest::query()->findOrFail((int) $data['assessment_test_id']);
                $data['selection_process_id'] = $targetTest->selection_process_id;
            }

            $lockedComponent->fill($data);
            $lockedComponent->save();

            return $lockedComponent->refresh()->load(['assessmentTest', 'selectionProcess']);
        });
    }

    /**
     * Paginate configured tests for a specific teaching position.
     *
     * @param  array{is_active?: bool|null, per_page?: int}  $filters
     * @return LengthAwarePaginator<int, TeachingPositionTest>
     */
    public function listTeachingPositionTests(
        TeachingPosition $teachingPosition,
        array $filters = [],
    ): LengthAwarePaginator {
        $query = TeachingPositionTest::query()
            ->where('teaching_position_id', $teachingPosition->id)
            ->with(['assessmentTest', 'officialSource'])
            ->orderBy('display_order')
            ->orderBy('id');

        if (array_key_exists('is_active', $filters) && $filters['is_active'] !== null) {
            $query->where('is_active', (bool) $filters['is_active']);
        }

        return $query->paginate($this->resolvePerPage($filters['per_page'] ?? null));
    }

    /**
     * Paginate configured components for a specific teaching position test.
     *
     * @param  array{is_active?: bool|null, per_page?: int}  $filters
     * @return LengthAwarePaginator<int, TeachingPositionComponent>
     */
    public function listTeachingPositionComponents(
        TeachingPositionTest $teachingPositionTest,
        array $filters = [],
    ): LengthAwarePaginator {
        $query = TeachingPositionComponent::query()
            ->where('teaching_position_test_id', $teachingPositionTest->id)
            ->with(['assessmentComponent', 'officialSource'])
            ->orderBy('display_order')
            ->orderBy('id');

        if (array_key_exists('is_active', $filters) && $filters['is_active'] !== null) {
            $query->where('is_active', (bool) $filters['is_active']);
        }

        return $query->paginate($this->resolvePerPage($filters['per_page'] ?? null));
    }

    /**
     * Resolve a bounded pagination size.
     */
    private function resolvePerPage(mixed $perPage): int
    {
        $size = is_numeric($perPage) ? (int) $perPage : 15;

        return max(1, min(100, $size));
    }
}
