<?php

namespace App\Modules\Questions\Services;

use App\Modules\Academic\Models\AssessmentComponent;
use App\Modules\Academic\Models\PreparationProfile;
use App\Modules\Academic\Models\TeachingPosition;
use App\Modules\Competencies\Models\Competency;
use App\Modules\Questions\Models\Question;
use App\Modules\Questions\Models\QuestionContext;
use App\Modules\Questions\Models\QuestionOption;
use App\Modules\Questions\Models\QuestionPreparationProfile;
use App\Modules\Questions\Models\QuestionSource;
use App\Modules\Topics\Models\Topic;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class QuestionService
{
    /**
     * Paginate questions with optional filters.
     *
     * @param  array{
     *     competency_id?: int|string|null,
     *     topic_id?: int|string|null,
     *     preparation_profile_id?: int|string|null,
     *     selection_process_id?: int|string|null,
     *     scope_type?: string|null,
     *     difficulty?: string|null,
     *     is_active?: bool|null,
     *     search?: string|null,
     *     per_page?: mixed
     * }  $filters
     * @return LengthAwarePaginator<int, Question>
     */
    public function list(array $filters = []): LengthAwarePaginator
    {
        $query = Question::query()
            ->with(['competency', 'topic', 'options', 'preparationProfiles'])
            ->orderBy('id');

        if (! empty($filters['competency_id'])) {
            $query->where('competency_id', (int) $filters['competency_id']);
        }

        if (! empty($filters['topic_id'])) {
            $query->where('topic_id', (int) $filters['topic_id']);
        }

        if (! empty($filters['preparation_profile_id'])) {
            $profileId = (int) $filters['preparation_profile_id'];
            $query->whereHas('preparationProfiles', function ($q) use ($profileId): void {
                $q->where('preparation_profiles.id', $profileId);
            });
        }

        if (! empty($filters['selection_process_id'])) {
            $processId = (int) $filters['selection_process_id'];
            $query->whereHas('contexts', function ($q) use ($processId): void {
                $q->where('selection_process_id', $processId);
            });
        }

        if (! empty($filters['scope_type'])) {
            $query->where('scope_type', $filters['scope_type']);
        }

        if (! empty($filters['difficulty'])) {
            $query->where('difficulty', $filters['difficulty']);
        }

        if (array_key_exists('is_active', $filters) && $filters['is_active'] !== null) {
            $query->where('is_active', (bool) $filters['is_active']);
        }

        if (! empty($filters['search'])) {
            $search = (string) $filters['search'];
            $query->where(function ($q) use ($search): void {
                $q->where('statement', 'like', "%{$search}%")
                    ->orWhere('explanation', 'like', "%{$search}%");
            });
        }

        $perPage = is_numeric($filters['per_page'] ?? null) ? (int) $filters['per_page'] : 15;

        return $query->paginate(max(1, min(100, $perPage)));
    }

    /**
     * Load full question details including options, profiles, contexts, and sources.
     */
    public function getQuestionDetail(Question $question): Question
    {
        return $question->load([
            'competency',
            'topic',
            'options',
            'questionPreparationProfiles.preparationProfile',
            'questionPreparationProfiles.assessmentComponent',
            'contexts.selectionProcess',
            'contexts.teachingPosition',
            'contexts.assessmentComponent',
            'questionSources.officialSource',
        ]);
    }

    /**
     * Create a new question with its options, profile links, contexts, and sources.
     *
     * @param  array{
     *     competency_id: int|string,
     *     topic_id: int|string,
     *     scope_type: string,
     *     statement: string,
     *     explanation?: string|null,
     *     difficulty?: string|null,
     *     is_active?: bool,
     *     options: array<int, array{label: string, option_text: string, is_correct: bool, display_order?: int}>,
     *     preparation_profiles?: array<int, array{preparation_profile_id: int, assessment_component_id?: int|null}>,
     *     contexts?: array<int, array{selection_process_id: int, teaching_position_id?: int|null, assessment_component_id?: int|null, is_active?: bool}>,
     *     sources?: array<int, array{official_source_id: int, source_version_snapshot: string, reference_excerpt?: string|null}>
     * }  $data
     *
     * @throws ValidationException
     */
    public function create(array $data): Question
    {
        return DB::transaction(function () use ($data): Question {
            $competencyId = (int) $data['competency_id'];
            $topicId = (int) $data['topic_id'];

            $this->assertTopicBelongsToCompetency($topicId, $competencyId);
            $this->assertValidOptions($data['options']);

            $prepProfiles = $data['preparation_profiles'] ?? [];
            if ($data['scope_type'] === 'specific' && empty($prepProfiles)) {
                throw ValidationException::withMessages([
                    'preparation_profiles' => ['Una pregunta de alcance específico debe asociarse al menos a un perfil de preparación.'],
                ]);
            }

            if (! empty($prepProfiles)) {
                $this->assertValidPreparationProfiles($competencyId, $topicId, $prepProfiles);
            }

            $contexts = $data['contexts'] ?? [];
            if (! empty($contexts)) {
                $this->assertValidContexts($contexts);
            }

            $question = Question::query()->create([
                'competency_id' => $competencyId,
                'topic_id' => $topicId,
                'scope_type' => $data['scope_type'],
                'statement' => $data['statement'],
                'explanation' => $data['explanation'] ?? null,
                'difficulty' => $data['difficulty'] ?? null,
                'version' => 1,
                'is_active' => (bool) ($data['is_active'] ?? true),
            ]);

            foreach ($data['options'] as $order => $opt) {
                QuestionOption::query()->create([
                    'question_id' => $question->id,
                    'label' => trim($opt['label']),
                    'option_text' => $opt['option_text'],
                    'is_correct' => (bool) $opt['is_correct'],
                    'display_order' => (int) ($opt['display_order'] ?? $order),
                    'is_active' => true,
                ]);
            }

            foreach ($prepProfiles as $pp) {
                QuestionPreparationProfile::query()->create([
                    'question_id' => $question->id,
                    'preparation_profile_id' => (int) $pp['preparation_profile_id'],
                    'assessment_component_id' => ! empty($pp['assessment_component_id'])
                        ? (int) $pp['assessment_component_id']
                        : null,
                ]);
            }

            foreach ($contexts as $ctx) {
                QuestionContext::query()->create([
                    'question_id' => $question->id,
                    'selection_process_id' => (int) $ctx['selection_process_id'],
                    'teaching_position_id' => ! empty($ctx['teaching_position_id'])
                        ? (int) $ctx['teaching_position_id']
                        : null,
                    'assessment_component_id' => ! empty($ctx['assessment_component_id'])
                        ? (int) $ctx['assessment_component_id']
                        : null,
                    'is_active' => (bool) ($ctx['is_active'] ?? true),
                ]);
            }

            $sources = $data['sources'] ?? [];
            foreach ($sources as $src) {
                QuestionSource::query()->create([
                    'question_id' => $question->id,
                    'official_source_id' => (int) $src['official_source_id'],
                    'source_version_snapshot' => $src['source_version_snapshot'],
                    'reference_excerpt' => $src['reference_excerpt'] ?? null,
                ]);
            }

            return $this->getQuestionDetail($question);
        });
    }

    /**
     * Update an existing question, incrementing version if substantive content changes.
     *
     * @param  array{
     *     competency_id?: int|string,
     *     topic_id?: int|string,
     *     scope_type?: string,
     *     statement?: string,
     *     explanation?: string|null,
     *     difficulty?: string|null,
     *     is_active?: bool,
     *     options?: array<int, array{label: string, option_text: string, is_correct: bool, display_order?: int}>,
     *     preparation_profiles?: array<int, array{preparation_profile_id: int, assessment_component_id?: int|null}>,
     *     contexts?: array<int, array{selection_process_id: int, teaching_position_id?: int|null, assessment_component_id?: int|null, is_active?: bool}>,
     *     sources?: array<int, array{official_source_id: int, source_version_snapshot: string, reference_excerpt?: string|null}>
     * }  $data
     *
     * @throws ValidationException
     */
    public function update(Question $question, array $data): Question
    {
        return DB::transaction(function () use ($question, $data): Question {
            /** @var Question $lockedQuestion */
            $lockedQuestion = Question::query()
                ->whereKey($question->id)
                ->lockForUpdate()
                ->firstOrFail();

            $competencyId = array_key_exists('competency_id', $data)
                ? (int) $data['competency_id']
                : $lockedQuestion->competency_id;

            $topicId = array_key_exists('topic_id', $data)
                ? (int) $data['topic_id']
                : $lockedQuestion->topic_id;

            if (array_key_exists('competency_id', $data) || array_key_exists('topic_id', $data)) {
                $this->assertTopicBelongsToCompetency($topicId, $competencyId);
                $lockedQuestion->competency_id = $competencyId;
                $lockedQuestion->topic_id = $topicId;
            }

            $contentChanged = false;

            if (array_key_exists('statement', $data) && $data['statement'] !== $lockedQuestion->statement) {
                $lockedQuestion->statement = $data['statement'];
                $contentChanged = true;
            }

            if (array_key_exists('explanation', $data) && $data['explanation'] !== $lockedQuestion->explanation) {
                $lockedQuestion->explanation = $data['explanation'];
                $contentChanged = true;
            }

            if (array_key_exists('difficulty', $data) && $data['difficulty'] !== $lockedQuestion->difficulty) {
                $lockedQuestion->difficulty = $data['difficulty'];
            }

            if (array_key_exists('scope_type', $data)) {
                $lockedQuestion->scope_type = $data['scope_type'];
            }

            if (array_key_exists('is_active', $data)) {
                $lockedQuestion->is_active = (bool) $data['is_active'];
            }

            if (array_key_exists('options', $data)) {
                $this->assertValidOptions($data['options']);

                // Soft-delete existing options and recreate
                QuestionOption::query()->where('question_id', $lockedQuestion->id)->delete();

                foreach ($data['options'] as $order => $opt) {
                    QuestionOption::query()->create([
                        'question_id' => $lockedQuestion->id,
                        'label' => trim($opt['label']),
                        'option_text' => $opt['option_text'],
                        'is_correct' => (bool) $opt['is_correct'],
                        'display_order' => (int) ($opt['display_order'] ?? $order),
                        'is_active' => true,
                    ]);
                }

                $contentChanged = true;
            }

            if ($contentChanged) {
                $lockedQuestion->version += 1;
            }

            if (array_key_exists('preparation_profiles', $data)) {
                $prepProfiles = (array) $data['preparation_profiles'];

                if ($lockedQuestion->scope_type === 'specific' && empty($prepProfiles)) {
                    throw ValidationException::withMessages([
                        'preparation_profiles' => ['Una pregunta de alcance específico debe asociarse al menos a un perfil de preparación.'],
                    ]);
                }

                if (! empty($prepProfiles)) {
                    $this->assertValidPreparationProfiles($competencyId, $topicId, $prepProfiles);
                }

                QuestionPreparationProfile::query()->where('question_id', $lockedQuestion->id)->delete();

                foreach ($prepProfiles as $pp) {
                    QuestionPreparationProfile::query()->create([
                        'question_id' => $lockedQuestion->id,
                        'preparation_profile_id' => (int) $pp['preparation_profile_id'],
                        'assessment_component_id' => ! empty($pp['assessment_component_id'])
                            ? (int) $pp['assessment_component_id']
                            : null,
                    ]);
                }
            }

            if (array_key_exists('contexts', $data)) {
                $contexts = (array) $data['contexts'];

                if (! empty($contexts)) {
                    $this->assertValidContexts($contexts);
                }

                QuestionContext::query()->where('question_id', $lockedQuestion->id)->delete();

                foreach ($contexts as $ctx) {
                    QuestionContext::query()->create([
                        'question_id' => $lockedQuestion->id,
                        'selection_process_id' => (int) $ctx['selection_process_id'],
                        'teaching_position_id' => ! empty($ctx['teaching_position_id'])
                            ? (int) $ctx['teaching_position_id']
                            : null,
                        'assessment_component_id' => ! empty($ctx['assessment_component_id'])
                            ? (int) $ctx['assessment_component_id']
                            : null,
                        'is_active' => (bool) ($ctx['is_active'] ?? true),
                    ]);
                }
            }

            if (array_key_exists('sources', $data)) {
                QuestionSource::query()->where('question_id', $lockedQuestion->id)->delete();

                $sources = (array) $data['sources'];
                foreach ($sources as $src) {
                    QuestionSource::query()->create([
                        'question_id' => $lockedQuestion->id,
                        'official_source_id' => (int) $src['official_source_id'],
                        'source_version_snapshot' => $src['source_version_snapshot'],
                        'reference_excerpt' => $src['reference_excerpt'] ?? null,
                    ]);
                }
            }

            $lockedQuestion->save();

            return $this->getQuestionDetail($lockedQuestion->refresh());
        });
    }

    /**
     * Change active status of a question.
     *
     * @throws ValidationException
     */
    public function setActive(Question $question, bool $isActive): Question
    {
        return DB::transaction(function () use ($question, $isActive): Question {
            /** @var Question $lockedQuestion */
            $lockedQuestion = Question::query()
                ->whereKey($question->id)
                ->lockForUpdate()
                ->firstOrFail();

            if ($isActive) {
                $correctCount = QuestionOption::query()
                    ->where('question_id', $lockedQuestion->id)
                    ->where('is_correct', true)
                    ->where('is_active', true)
                    ->whereNull('deleted_at')
                    ->count();

                if ($correctCount !== 1) {
                    throw ValidationException::withMessages([
                        'is_active' => ['Para activar una pregunta, esta debe tener exactamente una opción de respuesta correcta activa.'],
                    ]);
                }
            }

            $lockedQuestion->is_active = $isActive;
            $lockedQuestion->save();

            return $this->getQuestionDetail($lockedQuestion->refresh());
        });
    }

    /**
     * Soft delete a question and its options.
     */
    public function delete(Question $question): void
    {
        DB::transaction(function () use ($question): void {
            QuestionOption::query()->where('question_id', $question->id)->delete();
            $question->delete();
        });
    }

    /**
     * Validate that the topic belongs to the competency and both are active.
     *
     * @throws ValidationException
     */
    private function assertTopicBelongsToCompetency(int $topicId, int $competencyId): void
    {
        $topic = Topic::query()
            ->whereKey($topicId)
            ->where('competency_id', $competencyId)
            ->where('is_active', true)
            ->first();

        if ($topic === null) {
            throw ValidationException::withMessages([
                'topic_id' => ['El tema indicado no pertenece a la competencia especificada o no se encuentra activo.'],
            ]);
        }
    }

    /**
     * Validate question options for single-selection rules.
     *
     * @param  array<int, array{label: string, option_text: string, is_correct: bool, display_order?: int}>  $options
     *
     * @throws ValidationException
     */
    private function assertValidOptions(array $options): void
    {
        $correctCount = 0;
        $labels = [];

        foreach ($options as $opt) {
            $label = trim((string) $opt['label']);
            if (in_array(strtoupper($label), $labels, true)) {
                throw ValidationException::withMessages([
                    'options' => ["No se pueden duplicar etiquetas de opción ({$label})."],
                ]);
            }
            $labels[] = strtoupper($label);

            if (! empty($opt['is_correct'])) {
                $correctCount++;
            }
        }

        if ($correctCount !== 1) {
            throw ValidationException::withMessages([
                'options' => ['Una pregunta de selección única debe tener exactamente una opción marcada como correcta.'],
            ]);
        }
    }

    /**
     * Validate preparation profile links against curricular tables.
     *
     * @param  array<int, array{preparation_profile_id: int, assessment_component_id?: int|null}>  $profiles
     *
     * @throws ValidationException
     */
    private function assertValidPreparationProfiles(int $competencyId, int $topicId, array $profiles): void
    {
        foreach ($profiles as $pp) {
            $profileId = (int) $pp['preparation_profile_id'];
            $profile = PreparationProfile::query()->whereKey($profileId)->where('is_active', true)->first();

            if ($profile === null) {
                throw ValidationException::withMessages([
                    'preparation_profiles' => ["El perfil de preparación #{$profileId} no existe o se encuentra inactivo."],
                ]);
            }

            $compLinked = DB::table('profile_competencies')
                ->where('preparation_profile_id', $profileId)
                ->where('competency_id', $competencyId)
                ->exists();

            if (! $compLinked) {
                throw ValidationException::withMessages([
                    'preparation_profiles' => ["La competencia de la pregunta no pertenece al perfil de preparación #{$profileId}."],
                ]);
            }

            $topicLinked = DB::table('profile_topics')
                ->where('preparation_profile_id', $profileId)
                ->where('topic_id', $topicId)
                ->exists();

            if (! $topicLinked) {
                throw ValidationException::withMessages([
                    'preparation_profiles' => ["El tema de la pregunta no pertenece al perfil de preparación #{$profileId}."],
                ]);
            }

            if (! empty($pp['assessment_component_id'])) {
                $componentId = (int) $pp['assessment_component_id'];
                $compExistsInProfile = DB::table('profile_components')
                    ->where('preparation_profile_id', $profileId)
                    ->where('assessment_component_id', $componentId)
                    ->exists();

                if (! compExistsInProfile) {
                    throw ValidationException::withMessages([
                        'preparation_profiles' => [
                            "El componente evaluativo #{$componentId} no está asociado al perfil de preparación #{$profileId}.",
                        ],
                    ]);
                }
            }
        }
    }

    /**
     * Validate formal question contexts.
     *
     * @param  array<int, array{selection_process_id: int, teaching_position_id?: int|null, assessment_component_id?: int|null, is_active?: bool}>  $contexts
     *
     * @throws ValidationException
     */
    private function assertValidContexts(array $contexts): void
    {
        foreach ($contexts as $ctx) {
            $processId = (int) $ctx['selection_process_id'];
            $positionId = ! empty($ctx['teaching_position_id']) ? (int) $ctx['teaching_position_id'] : null;
            $componentId = ! empty($ctx['assessment_component_id']) ? (int) $ctx['assessment_component_id'] : null;

            if ($positionId !== null) {
                $posBelongs = TeachingPosition::query()
                    ->whereKey($positionId)
                    ->where('selection_process_id', $processId)
                    ->exists();

                if (! $posBelongs) {
                    throw ValidationException::withMessages([
                        'contexts' => ["El empleo docente #{$positionId} no pertenece a la convocatoria #{$processId}."],
                    ]);
                }
            }

            if ($componentId !== null) {
                $compBelongs = AssessmentComponent::query()
                    ->whereKey($componentId)
                    ->where('selection_process_id', $processId)
                    ->exists();

                if (! $compBelongs) {
                    throw ValidationException::withMessages([
                        'contexts' => ["El componente #{$componentId} no pertenece a la convocatoria #{$processId}."],
                    ]);
                }
            }

            if ($positionId !== null && $componentId !== null) {
                $componentInPosition = DB::table('teaching_position_components')
                    ->join('teaching_position_tests', 'teaching_position_components.teaching_position_test_id', '=', 'teaching_position_tests.id')
                    ->where('teaching_position_tests.teaching_position_id', $positionId)
                    ->where('teaching_position_components.assessment_component_id', $componentId)
                    ->where('teaching_position_components.is_active', true)
                    ->exists();

                if (! $componentInPosition) {
                    throw ValidationException::withMessages([
                        'contexts' => [
                            "El componente #{$componentId} no está configurado como activo para el empleo #{$positionId}.",
                        ],
                    ]);
                }
            }
        }
    }
}
