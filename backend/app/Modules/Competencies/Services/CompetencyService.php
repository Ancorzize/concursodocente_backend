<?php

namespace App\Modules\Competencies\Services;

use App\Modules\Academic\Models\OfficialSource;
use App\Modules\Competencies\Models\Competency;
use App\Modules\Topics\Models\Topic;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class CompetencyService
{
    /**
     * Paginate competencies with optional filters.
     *
     * @param  array{scope_type?: string|null, is_active?: bool|null, per_page?: mixed}  $filters
     * @return LengthAwarePaginator<int, Competency>
     */
    public function list(array $filters = []): LengthAwarePaginator
    {
        $query = Competency::query()->with('officialSource')->orderBy('code');

        if (isset($filters['scope_type']) && $filters['scope_type'] !== '') {
            $query->where('scope_type', $filters['scope_type']);
        }

        if (array_key_exists('is_active', $filters) && $filters['is_active'] !== null) {
            $query->where('is_active', (bool) $filters['is_active']);
        }

        $perPage = is_numeric($filters['per_page'] ?? null) ? (int) $filters['per_page'] : 15;

        return $query->paginate(max(1, min(100, $perPage)));
    }

    /**
     * Create a new competency.
     *
     * @param  array{
     *     code: string,
     *     name: string,
     *     description?: string|null,
     *     scope_type: string,
     *     official_source_id?: int|null,
     *     is_active?: bool
     * }  $data
     *
     * @throws ValidationException
     */
    public function create(array $data): Competency
    {
        return DB::transaction(function () use ($data): Competency {
            $officialSourceId = isset($data['official_source_id']) && $data['official_source_id'] !== ''
                ? (int) $data['official_source_id']
                : null;

            if ($officialSourceId !== null) {
                $this->assertOfficialSourceExists($officialSourceId);
            }

            return Competency::query()->create([
                'code' => $data['code'],
                'name' => $data['name'],
                'description' => $data['description'] ?? null,
                'scope_type' => $data['scope_type'],
                'official_source_id' => $officialSourceId,
                'is_active' => (bool) ($data['is_active'] ?? true),
            ]);
        });
    }

    /**
     * Update an existing competency.
     *
     * @param  array{
     *     code?: string,
     *     name?: string,
     *     description?: string|null,
     *     scope_type?: string,
     *     official_source_id?: int|null,
     *     is_active?: bool
     * }  $data
     *
     * @throws ValidationException
     */
    public function update(Competency $competency, array $data): Competency
    {
        return DB::transaction(function () use ($competency, $data): Competency {
            /** @var Competency $lockedCompetency */
            $lockedCompetency = Competency::query()
                ->whereKey($competency->id)
                ->lockForUpdate()
                ->firstOrFail();

            if (array_key_exists('is_active', $data) && ! (bool) $data['is_active'] && $lockedCompetency->is_active) {
                $this->assertCanDeactivate($lockedCompetency);
            }

            if (array_key_exists('official_source_id', $data)) {
                $officialSourceId = $data['official_source_id'] !== null && $data['official_source_id'] !== ''
                    ? (int) $data['official_source_id']
                    : null;

                if ($officialSourceId !== null) {
                    $this->assertOfficialSourceExists($officialSourceId);
                }

                $lockedCompetency->official_source_id = $officialSourceId;
            }

            if (array_key_exists('code', $data)) {
                $lockedCompetency->code = $data['code'];
            }

            if (array_key_exists('name', $data)) {
                $lockedCompetency->name = $data['name'];
            }

            if (array_key_exists('description', $data)) {
                $lockedCompetency->description = $data['description'];
            }

            if (array_key_exists('scope_type', $data)) {
                $lockedCompetency->scope_type = $data['scope_type'];
            }

            if (array_key_exists('is_active', $data)) {
                $lockedCompetency->is_active = (bool) $data['is_active'];
            }

            $lockedCompetency->save();

            return $lockedCompetency->refresh();
        });
    }

    /**
     * Deactivate a competency after verifying it has no active topics or linked preparation profiles.
     *
     * @throws ValidationException
     */
    public function deactivate(Competency $competency): Competency
    {
        return DB::transaction(function () use ($competency): Competency {
            /** @var Competency $lockedCompetency */
            $lockedCompetency = Competency::query()
                ->whereKey($competency->id)
                ->lockForUpdate()
                ->firstOrFail();

            if (! $lockedCompetency->is_active) {
                return $lockedCompetency;
            }

            $this->assertCanDeactivate($lockedCompetency);

            $lockedCompetency->is_active = false;
            $lockedCompetency->save();

            return $lockedCompetency->refresh();
        });
    }

    /**
     * Ensure the competency can be deactivated without breaking active topics or profile links.
     *
     * @throws ValidationException
     */
    private function assertCanDeactivate(Competency $competency): void
    {
        $hasActiveTopics = Topic::query()
            ->where('competency_id', $competency->id)
            ->where('is_active', true)
            ->exists();

        if ($hasActiveTopics) {
            throw ValidationException::withMessages([
                'is_active' => ['No se puede desactivar una competencia que tiene temas activos.'],
            ]);
        }

        if ($competency->preparationProfiles()->exists()) {
            throw ValidationException::withMessages([
                'is_active' => ['No se puede desactivar una competencia vinculada a perfiles de preparación.'],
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
