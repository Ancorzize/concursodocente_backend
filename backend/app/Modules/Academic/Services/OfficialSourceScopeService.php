<?php

namespace App\Modules\Academic\Services;

use App\Modules\Academic\Models\OfficialSource;
use App\Modules\Academic\Models\OfficialSourceScope;
use App\Modules\Academic\Models\SelectionProcess;
use App\Modules\Academic\Models\TeachingPosition;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class OfficialSourceScopeService
{
    /**
     * Assign an official source to a selection process and optionally a specific teaching position.
     *
     * @param  array{effective_from: string, effective_until?: string|null, notes?: string|null}  $data
     *
     * @throws ValidationException
     */
    public function assignScope(
        OfficialSource $source,
        SelectionProcess $process,
        ?TeachingPosition $position,
        array $data,
    ): OfficialSourceScope {
        return DB::transaction(function () use ($source, $process, $position, $data): OfficialSourceScope {
            $this->lockScopeTargets($process->id, $position?->id);

            $effectiveFrom = Carbon::parse($data['effective_from'])->toDateString();
            $effectiveUntil = $this->normalizeNullableDate($data['effective_until'] ?? null);

            $this->assertValidDateRange($effectiveFrom, $effectiveUntil);

            $this->assertNoActiveDuplicate(
                $source->id,
                $process->id,
                $position?->id,
            );

            $this->assertNoOverlappingRange(
                $source->id,
                $process->id,
                $position?->id,
                $effectiveFrom,
                $effectiveUntil,
            );

            return OfficialSourceScope::query()->create([
                'official_source_id' => $source->id,
                'selection_process_id' => $process->id,
                'teaching_position_id' => $position?->id,
                'status' => 'active',
                'effective_from' => $effectiveFrom,
                'effective_until' => $effectiveUntil,
                'superseded_by_source_id' => null,
                'notes' => $data['notes'] ?? null,
            ]);
        });
    }

    /**
     * Update the effective date range or notes of an existing official source scope.
     *
     * @param  array{effective_from?: string, effective_until?: string|null, notes?: string|null}  $data
     *
     * @throws ValidationException
     */
    public function updateScopeDates(OfficialSourceScope $scope, array $data): OfficialSourceScope
    {
        return DB::transaction(function () use ($scope, $data): OfficialSourceScope {
            $this->lockScopeTargets($scope->selection_process_id, $scope->teaching_position_id);

            /** @var OfficialSourceScope $lockedScope */
            $lockedScope = OfficialSourceScope::query()
                ->whereKey($scope->id)
                ->lockForUpdate()
                ->firstOrFail();

            $effectiveFrom = array_key_exists('effective_from', $data)
                ? Carbon::parse($data['effective_from'])->toDateString()
                : $lockedScope->effective_from->toDateString();

            $effectiveUntil = array_key_exists('effective_until', $data)
                ? $this->normalizeNullableDate($data['effective_until'])
                : $lockedScope->effective_until?->toDateString();

            $this->assertValidDateRange($effectiveFrom, $effectiveUntil);

            if ($lockedScope->status !== 'active' && $effectiveUntil === null) {
                throw ValidationException::withMessages([
                    'effective_until' => ['Un alcance sustituido o revocado debe conservar una fecha de finalización.'],
                ]);
            }

            $this->assertNoOverlappingRange(
                $lockedScope->official_source_id,
                $lockedScope->selection_process_id,
                $lockedScope->teaching_position_id,
                $effectiveFrom,
                $effectiveUntil,
                $lockedScope->id,
            );

            $lockedScope->effective_from = $effectiveFrom;
            $lockedScope->effective_until = $effectiveUntil;

            if (array_key_exists('notes', $data)) {
                $lockedScope->notes = $data['notes'];
            }

            $lockedScope->save();

            return $lockedScope->refresh();
        });
    }

    /**
     * Explicitly supersede an active official source scope with a new official source in one transaction.
     *
     * @param  array{
     *     effective_from: string,
     *     effective_until?: string|null,
     *     previous_effective_until?: string|null,
     *     notes?: string|null,
     *     previous_notes?: string|null
     * }  $data
     *
     * @throws ValidationException
     */
    public function supersedeScope(
        OfficialSourceScope $scope,
        OfficialSource $newSource,
        array $data,
    ): OfficialSourceScope {
        return DB::transaction(function () use ($scope, $newSource, $data): OfficialSourceScope {
            $this->lockScopeTargets($scope->selection_process_id, $scope->teaching_position_id);

            /** @var OfficialSourceScope $lockedScope */
            $lockedScope = OfficialSourceScope::query()
                ->whereKey($scope->id)
                ->lockForUpdate()
                ->firstOrFail();

            if ($lockedScope->status !== 'active') {
                throw ValidationException::withMessages([
                    'status' => ['Solo se puede sustituir un alcance normativo que se encuentre activo.'],
                ]);
            }

            if ($newSource->id === $lockedScope->official_source_id) {
                throw ValidationException::withMessages([
                    'superseded_by_source_id' => ['Una fuente oficial no puede sustituirse a sí misma.'],
                ]);
            }

            $newEffectiveFrom = Carbon::parse($data['effective_from'])->toDateString();
            $newEffectiveUntil = $this->normalizeNullableDate($data['effective_until'] ?? null);
            $previousEffectiveUntil = $this->normalizeNullableDate(
                $data['previous_effective_until'] ?? $newEffectiveFrom,
            );

            $this->assertValidDateRange(
                $lockedScope->effective_from->toDateString(),
                $previousEffectiveUntil,
                'previous_effective_until',
            );

            $this->assertValidDateRange($newEffectiveFrom, $newEffectiveUntil);

            $this->assertNoSubstitutionCycle(
                $lockedScope->official_source_id,
                $newSource->id,
                $lockedScope->selection_process_id,
                $lockedScope->teaching_position_id,
            );

            $this->assertNoOverlappingRange(
                $lockedScope->official_source_id,
                $lockedScope->selection_process_id,
                $lockedScope->teaching_position_id,
                $lockedScope->effective_from->toDateString(),
                $previousEffectiveUntil,
                $lockedScope->id,
            );

            $this->assertNoActiveDuplicate(
                $newSource->id,
                $lockedScope->selection_process_id,
                $lockedScope->teaching_position_id,
            );

            $this->assertNoOverlappingRange(
                $newSource->id,
                $lockedScope->selection_process_id,
                $lockedScope->teaching_position_id,
                $newEffectiveFrom,
                $newEffectiveUntil,
            );

            $lockedScope->status = 'superseded';
            $lockedScope->effective_until = $previousEffectiveUntil;
            $lockedScope->superseded_by_source_id = $newSource->id;

            if (array_key_exists('previous_notes', $data)) {
                $lockedScope->notes = $data['previous_notes'];
            }

            $lockedScope->save();

            return OfficialSourceScope::query()->create([
                'official_source_id' => $newSource->id,
                'selection_process_id' => $lockedScope->selection_process_id,
                'teaching_position_id' => $lockedScope->teaching_position_id,
                'status' => 'active',
                'effective_from' => $newEffectiveFrom,
                'effective_until' => $newEffectiveUntil,
                'superseded_by_source_id' => null,
                'notes' => $data['notes'] ?? null,
            ]);
        });
    }

    /**
     * Revoke an active official source scope.
     *
     * @throws ValidationException
     */
    public function revokeScope(
        OfficialSourceScope $scope,
        string $effectiveUntil,
        ?string $notes = null,
    ): OfficialSourceScope {
        return DB::transaction(function () use ($scope, $effectiveUntil, $notes): OfficialSourceScope {
            $this->lockScopeTargets($scope->selection_process_id, $scope->teaching_position_id);

            /** @var OfficialSourceScope $lockedScope */
            $lockedScope = OfficialSourceScope::query()
                ->whereKey($scope->id)
                ->lockForUpdate()
                ->firstOrFail();

            if ($lockedScope->status !== 'active') {
                throw ValidationException::withMessages([
                    'status' => ['Solo se puede revocar un alcance normativo que se encuentre activo.'],
                ]);
            }

            $revocationDate = Carbon::parse($effectiveUntil)->toDateString();

            $this->assertValidDateRange(
                $lockedScope->effective_from->toDateString(),
                $revocationDate,
            );

            $this->assertNoOverlappingRange(
                $lockedScope->official_source_id,
                $lockedScope->selection_process_id,
                $lockedScope->teaching_position_id,
                $lockedScope->effective_from->toDateString(),
                $revocationDate,
                $lockedScope->id,
            );

            $lockedScope->status = 'revoked';
            $lockedScope->effective_until = $revocationDate;
            $lockedScope->superseded_by_source_id = null;

            if ($notes !== null) {
                $lockedScope->notes = $notes;
            }

            $lockedScope->save();

            return $lockedScope->refresh();
        });
    }

    /**
     * Assert that an official source has an active and applicable scope for the given context.
     *
     * @throws ValidationException
     */
    public function assertSourceApplicableToContext(
        int $officialSourceId,
        int $selectionProcessId,
        ?int $teachingPositionId = null,
        ?string $referenceDate = null,
    ): void {
        $query = OfficialSourceScope::query()
            ->where('official_source_id', $officialSourceId)
            ->where('selection_process_id', $selectionProcessId)
            ->where('status', 'active')
            ->where(function ($scopeQuery) use ($teachingPositionId): void {
                $scopeQuery->whereNull('teaching_position_id');

                if ($teachingPositionId !== null) {
                    $scopeQuery->orWhere('teaching_position_id', $teachingPositionId);
                }
            });

        if ($referenceDate !== null) {
            $date = Carbon::parse($referenceDate)->toDateString();

            $query->whereDate('effective_from', '<=', $date)
                ->where(function ($dateQuery) use ($date): void {
                    $dateQuery->whereNull('effective_until')
                        ->orWhereDate('effective_until', '>=', $date);
                });
        } else {
            $today = Carbon::today()->toDateString();

            $query->where(function ($dateQuery) use ($today): void {
                $dateQuery->whereNull('effective_until')
                    ->orWhereDate('effective_until', '>=', $today);
            });
        }

        if (! $query->exists()) {
            throw ValidationException::withMessages([
                'official_source_id' => ['La fuente oficial no se encuentra vigente o no aplica a la convocatoria y empleo indicados.'],
            ]);
        }
    }

    /**
     * Acquire pessimistic locks on the selection process and optional teaching position.
     *
     * @throws ValidationException
     */
    private function lockScopeTargets(int $selectionProcessId, ?int $teachingPositionId): void
    {
        $process = SelectionProcess::query()
            ->whereKey($selectionProcessId)
            ->lockForUpdate()
            ->first();

        if ($process === null) {
            throw ValidationException::withMessages([
                'selection_process_id' => ['La convocatoria indicada no existe o fue eliminada.'],
            ]);
        }

        if ($teachingPositionId === null) {
            return;
        }

        $position = TeachingPosition::query()
            ->whereKey($teachingPositionId)
            ->lockForUpdate()
            ->first();

        if ($position === null || $position->selection_process_id !== $selectionProcessId) {
            throw ValidationException::withMessages([
                'teaching_position_id' => ['El empleo docente no existe o no pertenece a la convocatoria indicada.'],
            ]);
        }
    }

    /**
     * Ensure an active scope does not already exist for the same source and target context.
     *
     * @throws ValidationException
     */
    private function assertNoActiveDuplicate(
        int $officialSourceId,
        int $selectionProcessId,
        ?int $teachingPositionId,
    ): void {
        $query = OfficialSourceScope::query()
            ->where('official_source_id', $officialSourceId)
            ->where('selection_process_id', $selectionProcessId)
            ->where('status', 'active');

        if ($teachingPositionId === null) {
            $query->whereNull('teaching_position_id');
        } else {
            $query->where('teaching_position_id', $teachingPositionId);
        }

        if ($query->exists()) {
            throw ValidationException::withMessages([
                'official_source_id' => ['Ya existe un alcance vigente para esta fuente oficial en la convocatoria y empleo seleccionados.'],
            ]);
        }
    }

    /**
     * Ensure the date range does not overlap with another scope of the same source in the same context.
     *
     * @throws ValidationException
     */
    private function assertNoOverlappingRange(
        int $officialSourceId,
        int $selectionProcessId,
        ?int $teachingPositionId,
        string $effectiveFrom,
        ?string $effectiveUntil,
        ?int $ignoreScopeId = null,
    ): void {
        $query = OfficialSourceScope::query()
            ->where('official_source_id', $officialSourceId)
            ->where('selection_process_id', $selectionProcessId);

        if ($teachingPositionId === null) {
            $query->whereNull('teaching_position_id');
        } else {
            $query->where('teaching_position_id', $teachingPositionId);
        }

        if ($ignoreScopeId !== null) {
            $query->whereKeyNot($ignoreScopeId);
        }

        $query->where(function ($overlapQuery) use ($effectiveFrom, $effectiveUntil): void {
            if ($effectiveUntil !== null) {
                $overlapQuery->whereDate('effective_from', '<=', $effectiveUntil);
            }

            $overlapQuery->where(function ($endQuery) use ($effectiveFrom): void {
                $endQuery->whereNull('effective_until')
                    ->orWhereDate('effective_until', '>=', $effectiveFrom);
            });
        });

        if ($query->exists()) {
            throw ValidationException::withMessages([
                'effective_from' => ['El período de vigencia se solapa con otro registro existente de la misma fuente oficial en este alcance.'],
            ]);
        }
    }

    /**
     * Detect indirect substitution cycles using a PostgreSQL recursive CTE.
     *
     * @throws ValidationException
     */
    private function assertNoSubstitutionCycle(
        int $originalSourceId,
        int $newSourceId,
        int $selectionProcessId,
        ?int $teachingPositionId,
    ): void {
        $sql = <<<'SQL'
            WITH RECURSIVE substitution_chain (source_id, visited) AS (
                SELECT
                    superseded_by_source_id,
                    ARRAY[official_source_id, superseded_by_source_id]
                FROM official_source_scopes
                WHERE official_source_id = :new_source_id
                  AND selection_process_id = :selection_process_id
                  AND superseded_by_source_id IS NOT NULL
                  AND (
                      (:teaching_position_id_base::bigint IS NULL AND teaching_position_id IS NULL)
                      OR teaching_position_id = :teaching_position_id_base::bigint
                  )
                UNION ALL
                SELECT
                    s.superseded_by_source_id,
                    c.visited || s.superseded_by_source_id
                FROM official_source_scopes s
                INNER JOIN substitution_chain c ON s.official_source_id = c.source_id
                WHERE s.selection_process_id = :selection_process_id
                  AND s.superseded_by_source_id IS NOT NULL
                  AND (
                      (:teaching_position_id_rec::bigint IS NULL AND s.teaching_position_id IS NULL)
                      OR s.teaching_position_id = :teaching_position_id_rec::bigint
                  )
                  AND NOT (s.superseded_by_source_id = ANY(c.visited))
            )
            SELECT 1
            FROM substitution_chain
            WHERE source_id = :original_source_id
            LIMIT 1
            SQL;

        $cycle = DB::selectOne($sql, [
            'new_source_id' => $newSourceId,
            'selection_process_id' => $selectionProcessId,
            'teaching_position_id_base' => $teachingPositionId,
            'teaching_position_id_rec' => $teachingPositionId,
            'original_source_id' => $originalSourceId,
        ]);

        if ($cycle !== null) {
            throw ValidationException::withMessages([
                'superseded_by_source_id' => ['La sustitución generaría un ciclo normativo entre fuentes oficiales.'],
            ]);
        }
    }

    /**
     * Validate that the end date is not earlier than the start date.
     *
     * @throws ValidationException
     */
    private function assertValidDateRange(
        string $effectiveFrom,
        ?string $effectiveUntil,
        string $errorKey = 'effective_until',
    ): void {
        if ($effectiveUntil !== null && $effectiveUntil < $effectiveFrom) {
            throw ValidationException::withMessages([
                $errorKey => ['La fecha de finalización no puede ser anterior a la fecha de inicio de vigencia.'],
            ]);
        }
    }

    /**
     * Normalize an optional date input to Y-m-d format or null.
     */
    private function normalizeNullableDate(mixed $value): ?string
    {
        if ($value === null || $value === '') {
            return null;
        }

        return Carbon::parse((string) $value)->toDateString();
    }
}
