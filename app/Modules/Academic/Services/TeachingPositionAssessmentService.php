<?php

namespace App\Modules\Academic\Services;

use App\Modules\Academic\Models\AssessmentComponent;
use App\Modules\Academic\Models\AssessmentTest;
use App\Modules\Academic\Models\TeachingPosition;
use App\Modules\Academic\Models\TeachingPositionComponent;
use App\Modules\Academic\Models\TeachingPositionTest;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class TeachingPositionAssessmentService
{
    public function __construct(
        private readonly OfficialSourceScopeService $officialSourceScopeService,
    ) {}

    /**
     * Configure an assessment test for a specific teaching position.
     *
     * @param  array{
     *     official_source_id?: int|null,
     *     nature: string,
     *     weight_percentage?: float|int|string|null,
     *     minimum_passing_score?: float|int|string|null,
     *     is_required?: bool,
     *     display_order?: int,
     *     is_active?: bool
     * }  $data
     *
     * @throws ValidationException
     */
    public function configurePositionTest(
        TeachingPosition $position,
        AssessmentTest $test,
        array $data,
    ): TeachingPositionTest {
        return DB::transaction(function () use ($position, $test, $data): TeachingPositionTest {
            $lockedPosition = TeachingPosition::query()
                ->whereKey($position->id)
                ->lockForUpdate()
                ->first();

            if ($lockedPosition === null || ! $lockedPosition->is_active) {
                throw ValidationException::withMessages([
                    'teaching_position_id' => ['El empleo docente no existe o no se encuentra activo.'],
                ]);
            }

            $freshTest = AssessmentTest::query()
                ->whereKey($test->id)
                ->first();

            if ($freshTest === null || ! $freshTest->is_active) {
                throw ValidationException::withMessages([
                    'assessment_test_id' => ['La prueba no existe o no se encuentra activa.'],
                ]);
            }

            if ($freshTest->selection_process_id !== $lockedPosition->selection_process_id) {
                throw ValidationException::withMessages([
                    'assessment_test_id' => ['La prueba no pertenece a la convocatoria del empleo docente.'],
                ]);
            }

            $officialSourceId = isset($data['official_source_id']) ? (int) $data['official_source_id'] : null;

            if ($officialSourceId !== null) {
                $this->officialSourceScopeService->assertSourceApplicableToContext(
                    $officialSourceId,
                    $lockedPosition->selection_process_id,
                    $lockedPosition->id,
                );
            }

            $isActive = (bool) ($data['is_active'] ?? true);
            $weightPercentage = $this->normalizeNullableDecimal($data['weight_percentage'] ?? null);

            if ($isActive && $weightPercentage !== null) {
                $this->assertPositionTestWeightWithinLimit(
                    $lockedPosition->id,
                    $weightPercentage,
                );
            }

            return TeachingPositionTest::query()->create([
                'selection_process_id' => $lockedPosition->selection_process_id,
                'teaching_position_id' => $lockedPosition->id,
                'assessment_test_id' => $freshTest->id,
                'official_source_id' => $officialSourceId,
                'nature' => $data['nature'],
                'weight_percentage' => $weightPercentage,
                'minimum_passing_score' => $this->normalizeNullableDecimal($data['minimum_passing_score'] ?? null),
                'is_required' => (bool) ($data['is_required'] ?? true),
                'display_order' => (int) ($data['display_order'] ?? 0),
                'is_active' => $isActive,
            ]);
        });
    }

    /**
     * Update an existing teaching position test configuration.
     *
     * @param  array{
     *     official_source_id?: int|null,
     *     nature?: string,
     *     weight_percentage?: float|int|string|null,
     *     minimum_passing_score?: float|int|string|null,
     *     is_required?: bool,
     *     display_order?: int,
     *     is_active?: bool
     * }  $data
     *
     * @throws ValidationException
     */
    public function updatePositionTest(
        TeachingPositionTest $positionTest,
        array $data,
    ): TeachingPositionTest {
        return DB::transaction(function () use ($positionTest, $data): TeachingPositionTest {
            $lockedPosition = TeachingPosition::query()
                ->whereKey($positionTest->teaching_position_id)
                ->lockForUpdate()
                ->first();

            if ($lockedPosition === null || ! $lockedPosition->is_active) {
                throw ValidationException::withMessages([
                    'teaching_position_id' => ['El empleo docente no existe o no se encuentra activo.'],
                ]);
            }

            /** @var TeachingPositionTest $lockedPositionTest */
            $lockedPositionTest = TeachingPositionTest::query()
                ->whereKey($positionTest->id)
                ->lockForUpdate()
                ->firstOrFail();

            $freshTest = AssessmentTest::query()
                ->whereKey($lockedPositionTest->assessment_test_id)
                ->first();

            if ($freshTest === null || ! $freshTest->is_active) {
                throw ValidationException::withMessages([
                    'assessment_test_id' => ['La prueba asociada no existe o no se encuentra activa.'],
                ]);
            }

            if (array_key_exists('official_source_id', $data)) {
                $officialSourceId = $data['official_source_id'] !== null ? (int) $data['official_source_id'] : null;

                if ($officialSourceId !== null) {
                    $this->officialSourceScopeService->assertSourceApplicableToContext(
                        $officialSourceId,
                        $lockedPosition->selection_process_id,
                        $lockedPosition->id,
                    );
                }

                $lockedPositionTest->official_source_id = $officialSourceId;
            }

            $nextIsActive = array_key_exists('is_active', $data)
                ? (bool) $data['is_active']
                : (bool) $lockedPositionTest->is_active;

            $nextWeight = array_key_exists('weight_percentage', $data)
                ? $this->normalizeNullableDecimal($data['weight_percentage'])
                : $this->normalizeNullableDecimal($lockedPositionTest->weight_percentage);

            if ($nextIsActive && $nextWeight !== null) {
                $this->assertPositionTestWeightWithinLimit(
                    $lockedPosition->id,
                    $nextWeight,
                    $lockedPositionTest->id,
                );
            }

            if (array_key_exists('nature', $data)) {
                $lockedPositionTest->nature = $data['nature'];
            }

            if (array_key_exists('weight_percentage', $data)) {
                $lockedPositionTest->weight_percentage = $nextWeight;
            }

            if (array_key_exists('minimum_passing_score', $data)) {
                $lockedPositionTest->minimum_passing_score = $this->normalizeNullableDecimal($data['minimum_passing_score']);
            }

            if (array_key_exists('is_required', $data)) {
                $lockedPositionTest->is_required = (bool) $data['is_required'];
            }

            if (array_key_exists('display_order', $data)) {
                $lockedPositionTest->display_order = (int) $data['display_order'];
            }

            $lockedPositionTest->is_active = $nextIsActive;
            $lockedPositionTest->save();

            return $lockedPositionTest->refresh();
        });
    }

    /**
     * Configure an assessment component for an existing teaching position test.
     *
     * @param  array{
     *     official_source_id?: int|null,
     *     weight_percentage?: float|int|string|null,
     *     minimum_passing_score?: float|int|string|null,
     *     display_order?: int,
     *     is_active?: bool
     * }  $data
     *
     * @throws ValidationException
     */
    public function configurePositionComponent(
        TeachingPositionTest $positionTest,
        AssessmentComponent $component,
        array $data,
    ): TeachingPositionComponent {
        return DB::transaction(function () use ($positionTest, $component, $data): TeachingPositionComponent {
            $lockedPositionTest = TeachingPositionTest::query()
                ->whereKey($positionTest->id)
                ->lockForUpdate()
                ->first();

            if ($lockedPositionTest === null || ! $lockedPositionTest->is_active) {
                throw ValidationException::withMessages([
                    'teaching_position_test_id' => ['La configuración de prueba del empleo no existe o no se encuentra activa.'],
                ]);
            }

            $activePositionExists = TeachingPosition::query()
                ->whereKey($lockedPositionTest->teaching_position_id)
                ->where('is_active', true)
                ->exists();

            if (! $activePositionExists) {
                throw ValidationException::withMessages([
                    'teaching_position_id' => ['El empleo docente asociado no existe o no se encuentra activo.'],
                ]);
            }

            $freshComponent = AssessmentComponent::query()
                ->whereKey($component->id)
                ->first();

            if ($freshComponent === null || ! $freshComponent->is_active) {
                throw ValidationException::withMessages([
                    'assessment_component_id' => ['El componente no existe o no se encuentra activo.'],
                ]);
            }

            if (
                $freshComponent->assessment_test_id !== $lockedPositionTest->assessment_test_id
                || $freshComponent->selection_process_id !== $lockedPositionTest->selection_process_id
            ) {
                throw ValidationException::withMessages([
                    'assessment_component_id' => ['El componente no pertenece a la prueba configurada para este empleo.'],
                ]);
            }

            $officialSourceId = isset($data['official_source_id']) ? (int) $data['official_source_id'] : null;

            if ($officialSourceId !== null) {
                $this->officialSourceScopeService->assertSourceApplicableToContext(
                    $officialSourceId,
                    $lockedPositionTest->selection_process_id,
                    $lockedPositionTest->teaching_position_id,
                );
            }

            $isActive = (bool) ($data['is_active'] ?? true);
            $weightPercentage = $this->normalizeNullableDecimal($data['weight_percentage'] ?? null);

            if ($isActive && $weightPercentage !== null) {
                $this->assertPositionComponentWeightWithinLimit(
                    $lockedPositionTest->id,
                    $weightPercentage,
                );
            }

            return TeachingPositionComponent::query()->create([
                'teaching_position_test_id' => $lockedPositionTest->id,
                'assessment_test_id' => $lockedPositionTest->assessment_test_id,
                'assessment_component_id' => $freshComponent->id,
                'official_source_id' => $officialSourceId,
                'weight_percentage' => $weightPercentage,
                'minimum_passing_score' => $this->normalizeNullableDecimal($data['minimum_passing_score'] ?? null),
                'display_order' => (int) ($data['display_order'] ?? 0),
                'is_active' => $isActive,
            ]);
        });
    }

    /**
     * Update an existing teaching position component configuration.
     *
     * @param  array{
     *     official_source_id?: int|null,
     *     weight_percentage?: float|int|string|null,
     *     minimum_passing_score?: float|int|string|null,
     *     display_order?: int,
     *     is_active?: bool
     * }  $data
     *
     * @throws ValidationException
     */
    public function updatePositionComponent(
        TeachingPositionComponent $positionComponent,
        array $data,
    ): TeachingPositionComponent {
        return DB::transaction(function () use ($positionComponent, $data): TeachingPositionComponent {
            $lockedPositionTest = TeachingPositionTest::query()
                ->whereKey($positionComponent->teaching_position_test_id)
                ->lockForUpdate()
                ->first();

            if ($lockedPositionTest === null || ! $lockedPositionTest->is_active) {
                throw ValidationException::withMessages([
                    'teaching_position_test_id' => ['La configuración de prueba del empleo no existe o no se encuentra activa.'],
                ]);
            }

            /** @var TeachingPositionComponent $lockedComponentConfig */
            $lockedComponentConfig = TeachingPositionComponent::query()
                ->whereKey($positionComponent->id)
                ->lockForUpdate()
                ->firstOrFail();

            $freshComponent = AssessmentComponent::query()
                ->whereKey($lockedComponentConfig->assessment_component_id)
                ->first();

            if ($freshComponent === null || ! $freshComponent->is_active) {
                throw ValidationException::withMessages([
                    'assessment_component_id' => ['El componente asociado no existe o no se encuentra activo.'],
                ]);
            }

            if (array_key_exists('official_source_id', $data)) {
                $officialSourceId = $data['official_source_id'] !== null ? (int) $data['official_source_id'] : null;

                if ($officialSourceId !== null) {
                    $this->officialSourceScopeService->assertSourceApplicableToContext(
                        $officialSourceId,
                        $lockedPositionTest->selection_process_id,
                        $lockedPositionTest->teaching_position_id,
                    );
                }

                $lockedComponentConfig->official_source_id = $officialSourceId;
            }

            $nextIsActive = array_key_exists('is_active', $data)
                ? (bool) $data['is_active']
                : (bool) $lockedComponentConfig->is_active;

            $nextWeight = array_key_exists('weight_percentage', $data)
                ? $this->normalizeNullableDecimal($data['weight_percentage'])
                : $this->normalizeNullableDecimal($lockedComponentConfig->weight_percentage);

            if ($nextIsActive && $nextWeight !== null) {
                $this->assertPositionComponentWeightWithinLimit(
                    $lockedPositionTest->id,
                    $nextWeight,
                    $lockedComponentConfig->id,
                );
            }

            if (array_key_exists('weight_percentage', $data)) {
                $lockedComponentConfig->weight_percentage = $nextWeight;
            }

            if (array_key_exists('minimum_passing_score', $data)) {
                $lockedComponentConfig->minimum_passing_score = $this->normalizeNullableDecimal($data['minimum_passing_score']);
            }

            if (array_key_exists('display_order', $data)) {
                $lockedComponentConfig->display_order = (int) $data['display_order'];
            }

            $lockedComponentConfig->is_active = $nextIsActive;
            $lockedComponentConfig->save();

            return $lockedComponentConfig->refresh();
        });
    }

    /**
     * Assert that active test weights for a teaching position do not exceed 100%.
     *
     * @throws ValidationException
     */
    private function assertPositionTestWeightWithinLimit(
        int $teachingPositionId,
        float $incomingWeight,
        ?int $excludeId = null,
    ): void {
        $query = TeachingPositionTest::query()
            ->where('teaching_position_id', $teachingPositionId)
            ->where('is_active', true)
            ->whereNotNull('weight_percentage');

        if ($excludeId !== null) {
            $query->whereKeyNot($excludeId);
        }

        $currentTotalHundredths = $this->toHundredths((float) $query->sum('weight_percentage'));
        $incomingHundredths = $this->toHundredths($incomingWeight);

        if ($currentTotalHundredths + $incomingHundredths > 10000) {
            throw ValidationException::withMessages([
                'weight_percentage' => ['La suma de ponderaciones activas de las pruebas del empleo no puede superar el 100 %.'],
            ]);
        }
    }

    /**
     * Assert that active component weights for a teaching position test do not exceed 100%.
     *
     * @throws ValidationException
     */
    private function assertPositionComponentWeightWithinLimit(
        int $teachingPositionTestId,
        float $incomingWeight,
        ?int $excludeId = null,
    ): void {
        $query = TeachingPositionComponent::query()
            ->where('teaching_position_test_id', $teachingPositionTestId)
            ->where('is_active', true)
            ->whereNotNull('weight_percentage');

        if ($excludeId !== null) {
            $query->whereKeyNot($excludeId);
        }

        $currentTotalHundredths = $this->toHundredths((float) $query->sum('weight_percentage'));
        $incomingHundredths = $this->toHundredths($incomingWeight);

        if ($currentTotalHundredths + $incomingHundredths > 10000) {
            throw ValidationException::withMessages([
                'weight_percentage' => ['La suma de ponderaciones activas de los componentes de la prueba no puede superar el 100 %.'],
            ]);
        }
    }

    /**
     * Normalize a nullable numeric value to float or null.
     */
    private function normalizeNullableDecimal(mixed $value): ?float
    {
        if ($value === null || $value === '') {
            return null;
        }

        return (float) $value;
    }

    /**
     * Convert a decimal percentage to integer hundredths to avoid floating-point drift.
     */
    private function toHundredths(float $value): int
    {
        return (int) round($value * 100);
    }
}
