<?php

namespace App\Modules\Simulations\Services;

use App\Models\User;
use App\Modules\Academic\Models\AssessmentTest;
use App\Modules\Academic\Models\PreparationProfile;
use App\Modules\Academic\Models\TeachingPosition;
use App\Modules\Evaluations\Models\Evaluation;
use App\Modules\Evaluations\Models\EvaluationBreakdown;
use App\Modules\Questions\Models\Question;
use App\Modules\Simulations\Models\Attempt;
use App\Modules\Simulations\Models\AttemptAnswer;
use App\Modules\Simulations\Models\Simulation;
use App\Modules\Users\Models\UserPreparationProfile;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\ModelNotFoundException;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class SimulationService
{
    /**
     * List simulations with admin filters.
     *
     * @param  array{
     *     selection_process_id?: int|string|null,
     *     preparation_profile_id?: int|string|null,
     *     teaching_position_id?: int|string|null,
     *     is_active?: bool|null,
     *     search?: string|null,
     *     per_page?: mixed
     * }  $filters
     * @return LengthAwarePaginator<int, Simulation>
     */
    public function listAdmin(array $filters = []): LengthAwarePaginator
    {
        $query = Simulation::query()
            ->with(['selectionProcess', 'teachingPosition', 'preparationProfile', 'assessmentTest'])
            ->orderBy('id');

        if (! empty($filters['selection_process_id'])) {
            $query->where('selection_process_id', (int) $filters['selection_process_id']);
        }

        if (! empty($filters['preparation_profile_id'])) {
            $query->where('preparation_profile_id', (int) $filters['preparation_profile_id']);
        }

        if (! empty($filters['teaching_position_id'])) {
            $query->where('teaching_position_id', (int) $filters['teaching_position_id']);
        }

        if (array_key_exists('is_active', $filters) && $filters['is_active'] !== null) {
            $query->where('is_active', (bool) $filters['is_active']);
        }

        if (! empty($filters['search'])) {
            $search = (string) $filters['search'];
            $query->where(function ($q) use ($search): void {
                $q->where('title', 'like', "%{$search}%")
                    ->orWhere('description', 'like', "%{$search}%");
            });
        }

        $perPage = is_numeric($filters['per_page'] ?? null) ? (int) $filters['per_page'] : 15;

        return $query->paginate(max(1, min(100, $perPage)));
    }

    /**
     * Get simulation configuration detail for admin.
     */
    public function getAdminDetail(Simulation $simulation): Simulation
    {
        return $simulation->load([
            'selectionProcess',
            'teachingPosition',
            'preparationProfile',
            'assessmentTest',
        ]);
    }

    /**
     * Create a new formal simulation configuration.
     *
     * @param  array{
     *     selection_process_id: int|string,
     *     preparation_profile_id: int|string,
     *     teaching_position_id?: int|string|null,
     *     assessment_test_id?: int|string|null,
     *     title: string,
     *     description?: string|null,
     *     time_limit_minutes?: int|string|null,
     *     total_questions: int|string,
     *     rules_config: array<string, mixed>,
     *     is_active?: bool
     * }  $data
     *
     * @throws ValidationException
     */
    public function create(array $data): Simulation
    {
        return DB::transaction(function () use ($data): Simulation {
            $processId = (int) $data['selection_process_id'];
            $profileId = (int) $data['preparation_profile_id'];
            $positionId = ! empty($data['teaching_position_id']) ? (int) $data['teaching_position_id'] : null;
            $testId = ! empty($data['assessment_test_id']) ? (int) $data['assessment_test_id'] : null;

            $this->assertRelationalIntegrity($processId, $profileId, $positionId, $testId);

            $simulation = Simulation::query()->create([
                'selection_process_id' => $processId,
                'preparation_profile_id' => $profileId,
                'teaching_position_id' => $positionId,
                'assessment_test_id' => $testId,
                'title' => $data['title'],
                'description' => $data['description'] ?? null,
                'time_limit_minutes' => ! empty($data['time_limit_minutes']) ? (int) $data['time_limit_minutes'] : null,
                'total_questions' => (int) $data['total_questions'],
                'rules_config' => $data['rules_config'],
                'is_active' => (bool) ($data['is_active'] ?? true),
            ]);

            return $this->getAdminDetail($simulation);
        });
    }

    /**
     * Update an existing simulation configuration.
     *
     * @param  array{
     *     selection_process_id?: int|string,
     *     preparation_profile_id?: int|string,
     *     teaching_position_id?: int|string|null,
     *     assessment_test_id?: int|string|null,
     *     title?: string,
     *     description?: string|null,
     *     time_limit_minutes?: int|string|null,
     *     total_questions?: int|string,
     *     rules_config?: array<string, mixed>,
     *     is_active?: bool
     * }  $data
     *
     * @throws ValidationException
     */
    public function update(Simulation $simulation, array $data): Simulation
    {
        return DB::transaction(function () use ($simulation, $data): Simulation {
            /** @var Simulation $lockedSimulation */
            $lockedSimulation = Simulation::query()
                ->whereKey($simulation->id)
                ->lockForUpdate()
                ->firstOrFail();

            $processId = array_key_exists('selection_process_id', $data)
                ? (int) $data['selection_process_id']
                : $lockedSimulation->selection_process_id;

            $profileId = array_key_exists('preparation_profile_id', $data)
                ? (int) $data['preparation_profile_id']
                : $lockedSimulation->preparation_profile_id;

            $positionId = array_key_exists('teaching_position_id', $data)
                ? (! empty($data['teaching_position_id']) ? (int) $data['teaching_position_id'] : null)
                : $lockedSimulation->teaching_position_id;

            $testId = array_key_exists('assessment_test_id', $data)
                ? (! empty($data['assessment_test_id']) ? (int) $data['assessment_test_id'] : null)
                : $lockedSimulation->assessment_test_id;

            $this->assertRelationalIntegrity($processId, $profileId, $positionId, $testId);

            if (array_key_exists('title', $data)) {
                $lockedSimulation->title = $data['title'];
            }

            if (array_key_exists('description', $data)) {
                $lockedSimulation->description = $data['description'];
            }

            if (array_key_exists('time_limit_minutes', $data)) {
                $lockedSimulation->time_limit_minutes = ! empty($data['time_limit_minutes'])
                    ? (int) $data['time_limit_minutes']
                    : null;
            }

            if (array_key_exists('total_questions', $data)) {
                $lockedSimulation->total_questions = (int) $data['total_questions'];
            }

            if (array_key_exists('rules_config', $data)) {
                $lockedSimulation->rules_config = $data['rules_config'];
            }

            if (array_key_exists('is_active', $data)) {
                $lockedSimulation->is_active = (bool) $data['is_active'];
            }

            $lockedSimulation->selection_process_id = $processId;
            $lockedSimulation->preparation_profile_id = $profileId;
            $lockedSimulation->teaching_position_id = $positionId;
            $lockedSimulation->assessment_test_id = $testId;
            $lockedSimulation->save();

            return $this->getAdminDetail($lockedSimulation->refresh());
        });
    }

    /**
     * Activate or deactivate a simulation configuration.
     */
    public function setActive(Simulation $simulation, bool $isActive): Simulation
    {
        return DB::transaction(function () use ($simulation, $isActive): Simulation {
            /** @var Simulation $locked */
            $locked = Simulation::query()->whereKey($simulation->id)->lockForUpdate()->firstOrFail();
            $locked->is_active = $isActive;
            $locked->save();

            return $this->getAdminDetail($locked->refresh());
        });
    }

    /**
     * Soft delete a simulation configuration.
     */
    public function delete(Simulation $simulation): void
    {
        DB::transaction(function () use ($simulation): void {
            $simulation->delete();
        });
    }

    /**
     * List active simulations available for the student's active preparation profile.
     *
     * @throws ValidationException
     */
    public function listAvailableForStudent(User $user, int $perPage = 15): LengthAwarePaginator
    {
        $activeProfile = $this->resolveActiveProfileForUser($user);

        return Simulation::query()
            ->where('preparation_profile_id', $activeProfile->id)
            ->where('is_active', true)
            ->with(['selectionProcess', 'teachingPosition', 'assessmentTest'])
            ->orderBy('title')
            ->paginate(max(1, min(100, $perPage)));
    }

    /**
     * Get detail of an active simulation for student.
     *
     * @throws ValidationException|ModelNotFoundException
     */
    public function getSimulationDetailForStudent(User $user, int $simulationId): Simulation
    {
        $activeProfile = $this->resolveActiveProfileForUser($user);

        /** @var Simulation|null $simulation */
        $simulation = Simulation::query()
            ->whereKey($simulationId)
            ->where('preparation_profile_id', $activeProfile->id)
            ->where('is_active', true)
            ->with(['selectionProcess', 'teachingPosition', 'assessmentTest'])
            ->first();

        if ($simulation === null) {
            throw (new ModelNotFoundException)->setModel(Simulation::class, [$simulationId]);
        }

        return $simulation;
    }

    /**
     * Start a new formal simulation attempt.
     *
     * @throws ValidationException
     */
    public function startSimulation(User $user, int $simulationId): Attempt
    {
        return DB::transaction(function () use ($user, $simulationId): Attempt {
            $simulation = $this->getSimulationDetailForStudent($user, $simulationId);
            $activeProfile = $this->resolveActiveProfileForUser($user);

            $query = Question::query()
                ->where('is_active', true)
                ->whereHas('preparationProfiles', function ($q) use ($activeProfile): void {
                    $q->where('preparation_profiles.id', $activeProfile->id);
                })
                ->whereHas('options', function ($q): void {
                    $q->where('is_correct', true)->where('is_active', true);
                })
                ->with(['competency', 'topic', 'options']);

            if ($simulation->teaching_position_id !== null) {
                $posId = $simulation->teaching_position_id;
                $query->whereHas('contexts', function ($q) use ($posId): void {
                    $q->where('teaching_position_id', $posId)->orWhereNull('teaching_position_id');
                });
            }

            $questions = $query->inRandomOrder()->limit($simulation->total_questions)->get();

            if ($questions->count() < $simulation->total_questions) {
                throw ValidationException::withMessages([
                    'simulation' => [
                        "El banco de preguntas cuenta con {$questions->count()} preguntas disponibles para este perfil, pero la simulación requiere {$simulation->total_questions}.",
                    ],
                ]);
            }

            $timeLimitSeconds = $simulation->time_limit_minutes ? $simulation->time_limit_minutes * 60 : null;

            $attempt = Attempt::query()->create([
                'user_id' => $user->id,
                'preparation_profile_id' => $activeProfile->id,
                'attempt_type' => 'simulation',
                'simulation_id' => $simulation->id,
                'status' => 'in_progress',
                'started_at' => now(),
                'finished_at' => null,
                'time_limit_seconds' => $timeLimitSeconds,
                'practice_filters' => null,
            ]);

            foreach ($questions as $question) {
                $optionsData = $question->options->map(static fn ($opt): array => [
                    'id' => $opt->id,
                    'label' => $opt->label,
                    'option_text' => $opt->option_text,
                    'is_correct' => (bool) $opt->is_correct,
                ])->all();

                $correctOption = $question->options->firstWhere('is_correct', true);

                $snapshot = [
                    'question_id' => $question->id,
                    'question_version' => (int) $question->version,
                    'statement' => $question->statement,
                    'explanation' => $question->explanation,
                    'options' => $optionsData,
                    'correct_option_id' => $correctOption?->id,
                    'correct_option_label' => $correctOption?->label,
                    'competency' => [
                        'id' => $question->competency?->id,
                        'code' => $question->competency?->code,
                        'name' => $question->competency?->name,
                    ],
                    'topic' => [
                        'id' => $question->topic?->id,
                        'code' => $question->topic?->code,
                        'name' => $question->topic?->name,
                        'depth' => $question->topic?->depth,
                    ],
                    'preparation_profile' => [
                        'id' => $activeProfile->id,
                        'code' => $activeProfile->code,
                        'name' => $activeProfile->name,
                    ],
                ];

                AttemptAnswer::query()->create([
                    'attempt_id' => $attempt->id,
                    'question_id' => $question->id,
                    'selected_option_id' => null,
                    'question_version' => (int) $question->version,
                    'is_correct' => null,
                    'answered_at' => null,
                    'question_snapshot' => $snapshot,
                    'selected_option_snapshot' => null,
                ]);
            }

            return $attempt->load(['answers', 'simulation', 'preparationProfile']);
        });
    }

    /**
     * List formal simulation attempts for the student.
     *
     * @param  array{status?: string|null, per_page?: mixed}  $filters
     * @return LengthAwarePaginator<int, Attempt>
     */
    public function listStudentAttempts(User $user, array $filters = []): LengthAwarePaginator
    {
        $query = Attempt::query()
            ->where('user_id', $user->id)
            ->where('attempt_type', 'simulation')
            ->with(['simulation', 'evaluation.breakdowns', 'answers'])
            ->orderByDesc('started_at');

        if (! empty($filters['status'])) {
            $query->where('status', $filters['status']);
        }

        $perPage = is_numeric($filters['per_page'] ?? null) ? (int) $filters['per_page'] : 15;

        return $query->paginate(max(1, min(100, $perPage)));
    }

    /**
     * Get detail of a specific simulation attempt, checking and handling expiration.
     *
     * @throws ModelNotFoundException
     */
    public function getAttempt(User $user, int $attemptId): Attempt
    {
        /** @var Attempt|null $attempt */
        $attempt = Attempt::query()
            ->whereKey($attemptId)
            ->where('user_id', $user->id)
            ->where('attempt_type', 'simulation')
            ->with(['simulation', 'answers', 'evaluation.breakdowns', 'preparationProfile'])
            ->first();

        if ($attempt === null) {
            throw (new ModelNotFoundException)->setModel(Attempt::class, [$attemptId]);
        }

        $this->checkAndHandleExpiration($attempt);

        return $attempt->refresh()->load(['simulation', 'answers', 'evaluation.breakdowns', 'preparationProfile']);
    }

    /**
     * Get answers/questions for an attempt.
     *
     * @return \Illuminate\Database\Eloquent\Collection<int, AttemptAnswer>
     *
     * @throws ModelNotFoundException
     */
    public function getAttemptAnswers(User $user, int $attemptId)
    {
        $attempt = $this->getAttempt($user, $attemptId);

        return $attempt->answers()->with('attempt')->get();
    }

    /**
     * Get single question for an attempt.
     *
     * @throws ModelNotFoundException
     */
    public function getAttemptAnswer(User $user, int $attemptId, int $questionId): AttemptAnswer
    {
        $attempt = $this->getAttempt($user, $attemptId);

        /** @var AttemptAnswer|null $answer */
        $answer = AttemptAnswer::query()
            ->where('attempt_id', $attempt->id)
            ->where('question_id', $questionId)
            ->with('attempt')
            ->first();

        if ($answer === null) {
            throw (new ModelNotFoundException)->setModel(AttemptAnswer::class, [$questionId]);
        }

        return $answer;
    }

    /**
     * Save an answer in a simulation attempt, strictly enforcing server-side time limit.
     *
     * @throws ValidationException|ModelNotFoundException
     */
    public function saveAnswer(User $user, int $attemptId, int $questionId, int $optionId): AttemptAnswer
    {
        return DB::transaction(function () use ($user, $attemptId, $questionId, $optionId): AttemptAnswer {
            /** @var Attempt|null $attempt */
            $attempt = Attempt::query()
                ->whereKey($attemptId)
                ->where('user_id', $user->id)
                ->where('attempt_type', 'simulation')
                ->lockForUpdate()
                ->first();

            if ($attempt === null) {
                throw (new ModelNotFoundException)->setModel(Attempt::class, [$attemptId]);
            }

            if ($this->checkAndHandleExpiration($attempt)) {
                throw ValidationException::withMessages([
                    'time' => ['El tiempo límite para este simulacro ha expirado. El intento ha sido finalizado automáticamente.'],
                ]);
            }

            if (! $attempt->isInProgress()) {
                throw ValidationException::withMessages([
                    'attempt' => ['No se pueden registrar respuestas en un simulacro finalizado o abandonado.'],
                ]);
            }

            /** @var AttemptAnswer|null $answer */
            $answer = AttemptAnswer::query()
                ->where('attempt_id', $attempt->id)
                ->where('question_id', $questionId)
                ->lockForUpdate()
                ->first();

            if ($answer === null) {
                throw ValidationException::withMessages([
                    'question_id' => ['La pregunta indicada no forma parte de este simulacro.'],
                ]);
            }

            $snapshot = (array) $answer->question_snapshot;
            $options = (array) ($snapshot['options'] ?? []);

            $selectedOption = null;
            foreach ($options as $opt) {
                if ((int) $opt['id'] === $optionId) {
                    $selectedOption = $opt;
                    break;
                }
            }

            if ($selectedOption === null) {
                throw ValidationException::withMessages([
                    'selected_option_id' => ['La opción seleccionada no pertenece a esta pregunta.'],
                ]);
            }

            $isCorrect = (bool) ($selectedOption['is_correct'] ?? false);

            $answer->selected_option_id = $optionId;
            $answer->selected_option_snapshot = [
                'id' => $selectedOption['id'],
                'label' => $selectedOption['label'],
                'option_text' => $selectedOption['option_text'],
            ];
            $answer->is_correct = $isCorrect;
            $answer->answered_at = now();
            $answer->save();

            return $answer->load('attempt');
        });
    }

    /**
     * Get simulation progress and time remaining.
     *
     * @return array{total_questions: int, answered_count: int, unanswered_count: int, percentage_completed: float, time_remaining_seconds: int|null, is_expired: bool, status: string}
     */
    public function getProgress(User $user, int $attemptId): array
    {
        $attempt = $this->getAttempt($user, $attemptId);
        $total = $attempt->answers->count();
        $answered = $attempt->answers->whereNotNull('selected_option_id')->count();
        $unanswered = $total - $answered;
        $pct = $total > 0 ? round(($answered / $total) * 100, 2) : 0.0;

        $remaining = null;
        $isExpired = false;
        if ($attempt->time_limit_seconds !== null && $attempt->started_at !== null) {
            $elapsed = now()->diffInSeconds($attempt->started_at);
            $rem = $attempt->time_limit_seconds - $elapsed;
            $remaining = max(0, $rem);
            $isExpired = $rem <= 0;
        }

        return [
            'total_questions' => $total,
            'answered_count' => $answered,
            'unanswered_count' => $unanswered,
            'percentage_completed' => $pct,
            'time_remaining_seconds' => $remaining,
            'is_expired' => $isExpired,
            'status' => $attempt->status,
        ];
    }

    /**
     * Finish simulation attempt and generate formal evaluation summary.
     *
     * @throws ValidationException|ModelNotFoundException
     */
    public function finishSimulation(User $user, int $attemptId): Evaluation
    {
        return DB::transaction(function () use ($user, $attemptId): Evaluation {
            /** @var Attempt|null $attempt */
            $attempt = Attempt::query()
                ->whereKey($attemptId)
                ->where('user_id', $user->id)
                ->where('attempt_type', 'simulation')
                ->lockForUpdate()
                ->first();

            if ($attempt === null) {
                throw (new ModelNotFoundException)->setModel(Attempt::class, [$attemptId]);
            }

            if ($attempt->isCompleted()) {
                $existing = Evaluation::query()
                    ->where('attempt_id', $attempt->id)
                    ->with('breakdowns')
                    ->first();

                if ($existing !== null) {
                    return $existing;
                }
            }

            if ($attempt->status === 'abandoned') {
                throw ValidationException::withMessages([
                    'attempt' => ['No se puede evaluar un simulacro que ha sido marcado como abandonado.'],
                ]);
            }

            return $this->executeFinishSimulation($attempt);
        });
    }

    /**
     * Get evaluation of a finished simulation.
     *
     * @throws ModelNotFoundException
     */
    public function getEvaluation(User $user, int $attemptId): Evaluation
    {
        $attempt = $this->getAttempt($user, $attemptId);

        /** @var Evaluation|null $evaluation */
        $evaluation = Evaluation::query()
            ->where('attempt_id', $attempt->id)
            ->where('user_id', $user->id)
            ->with('breakdowns')
            ->first();

        if ($evaluation === null) {
            throw (new ModelNotFoundException)->setModel(Evaluation::class, [$attemptId]);
        }

        return $evaluation;
    }

    /**
     * Internal routine to finish a simulation attempt and calculate formal results.
     */
    private function executeFinishSimulation(Attempt $attempt): Evaluation
    {
        $attempt->status = 'completed';
        $attempt->finished_at = now();
        $attempt->save();

        $simulation = $attempt->simulation;

        $answers = AttemptAnswer::query()
            ->where('attempt_id', $attempt->id)
            ->get();

        $totalQuestions = $answers->count();
        $correctAnswers = $answers->where('is_correct', true)->count();
        $incorrectAnswers = $answers->where('is_correct', false)->whereNotNull('selected_option_id')->count();
        $unansweredCount = $answers->whereNull('selected_option_id')->count();

        $percentage = $totalQuestions > 0
            ? round(($correctAnswers / $totalQuestions) * 100, 2)
            : 0.0;

        $score = $percentage;

        $rulesConfig = $simulation ? (array) $simulation->rules_config : [];
        $passingScore = $rulesConfig['minimum_passing_score'] ?? ($rulesConfig['passing_score'] ?? null);

        $passed = null;
        if ($passingScore !== null && is_numeric($passingScore)) {
            $passed = $score >= (float) $passingScore;
        }

        $rulesSnapshot = [
            'evaluation_mode' => 'simulation_full',
            'attempt_type' => 'simulation',
            'simulation_id' => $simulation?->id,
            'simulation_title' => $simulation?->title,
            'time_limit_minutes' => $simulation?->time_limit_minutes,
            'total_questions' => $simulation?->total_questions,
            'rules_config' => $rulesConfig,
        ];

        $evaluation = Evaluation::query()->create([
            'attempt_id' => $attempt->id,
            'user_id' => $attempt->user_id,
            'preparation_profile_id' => $attempt->preparation_profile_id,
            'attempt_type' => 'simulation',
            'evaluation_mode' => 'simulation_full',
            'total_questions' => $totalQuestions,
            'correct_answers' => $correctAnswers,
            'incorrect_answers' => $incorrectAnswers,
            'unanswered_count' => $unansweredCount,
            'score' => $score,
            'percentage' => $percentage,
            'passed' => $passed,
            'rules_snapshot' => $rulesSnapshot,
            'evaluated_at' => now(),
        ]);

        $this->createBreakdowns($evaluation, $answers);

        return $evaluation->load('breakdowns');
    }

    /**
     * Check if attempt time limit has expired, automatically completing the attempt if so.
     */
    private function checkAndHandleExpiration(Attempt $attempt): bool
    {
        if (! $attempt->isInProgress() || $attempt->time_limit_seconds === null || $attempt->started_at === null) {
            return false;
        }

        $elapsedSeconds = now()->diffInSeconds($attempt->started_at);
        if ($elapsedSeconds >= $attempt->time_limit_seconds) {
            $this->executeFinishSimulation($attempt);

            return true;
        }

        return false;
    }

    /**
     * Create dimensional breakdowns for competencies and topics.
     *
     * @param  \Illuminate\Database\Eloquent\Collection<int, AttemptAnswer>  $answers
     */
    private function createBreakdowns(Evaluation $evaluation, $answers): void
    {
        $byCompetency = [];
        $byTopic = [];

        foreach ($answers as $ans) {
            $snap = (array) $ans->question_snapshot;
            $comp = $snap['competency'] ?? null;
            $topic = $snap['topic'] ?? null;
            $isCorrect = (bool) $ans->is_correct;

            if ($comp && ! empty($comp['id'])) {
                $cid = (int) $comp['id'];
                if (! isset($byCompetency[$cid])) {
                    $byCompetency[$cid] = [
                        'name' => $comp['name'] ?? 'Competencia',
                        'total' => 0,
                        'correct' => 0,
                    ];
                }
                $byCompetency[$cid]['total']++;
                if ($isCorrect) {
                    $byCompetency[$cid]['correct']++;
                }
            }

            if ($topic && ! empty($topic['id'])) {
                $tid = (int) $topic['id'];
                if (! isset($byTopic[$tid])) {
                    $byTopic[$tid] = [
                        'name' => $topic['name'] ?? 'Tema',
                        'total' => 0,
                        'correct' => 0,
                    ];
                }
                $byTopic[$tid]['total']++;
                if ($isCorrect) {
                    $byTopic[$tid]['correct']++;
                }
            }
        }

        foreach ($byCompetency as $cid => $data) {
            $total = $data['total'];
            $correct = $data['correct'];
            $pct = $total > 0 ? round(($correct / $total) * 100, 2) : 0.0;

            EvaluationBreakdown::query()->create([
                'evaluation_id' => $evaluation->id,
                'dimension_type' => 'competency',
                'dimension_id' => $cid,
                'dimension_name_snapshot' => $data['name'],
                'total_questions' => $total,
                'correct_answers' => $correct,
                'percentage' => $pct,
                'weight_snapshot' => null,
            ]);
        }

        foreach ($byTopic as $tid => $data) {
            $total = $data['total'];
            $correct = $data['correct'];
            $pct = $total > 0 ? round(($correct / $total) * 100, 2) : 0.0;

            EvaluationBreakdown::query()->create([
                'evaluation_id' => $evaluation->id,
                'dimension_type' => 'topic',
                'dimension_id' => $tid,
                'dimension_name_snapshot' => $data['name'],
                'total_questions' => $total,
                'correct_answers' => $correct,
                'percentage' => $pct,
                'weight_snapshot' => null,
            ]);
        }
    }

    /**
     * Validate relational compatibility between process, profile, position, and test.
     *
     * @throws ValidationException
     */
    private function assertRelationalIntegrity(
        int $processId,
        int $profileId,
        ?int $positionId,
        ?int $testId,
    ): void {
        $profile = PreparationProfile::query()->whereKey($profileId)->where('is_active', true)->first();
        if ($profile === null) {
            throw ValidationException::withMessages([
                'preparation_profile_id' => ['El perfil de preparación no existe o está inactivo.'],
            ]);
        }

        if ($positionId !== null) {
            $position = TeachingPosition::query()
                ->whereKey($positionId)
                ->where('selection_process_id', $processId)
                ->where('is_active', true)
                ->first();

            if ($position === null) {
                throw ValidationException::withMessages([
                    'teaching_position_id' => ['El empleo docente indicado no pertenece a la convocatoria o está inactivo.'],
                ]);
            }

            $profilePosLinked = DB::table('preparation_profile_positions')
                ->where('preparation_profile_id', $profileId)
                ->where('teaching_position_id', $positionId)
                ->exists();

            if (! $profilePosLinked) {
                throw ValidationException::withMessages([
                    'teaching_position_id' => ['El empleo docente no está vinculado al perfil de preparación seleccionado.'],
                ]);
            }
        }

        if ($testId !== null) {
            $test = AssessmentTest::query()
                ->whereKey($testId)
                ->where('selection_process_id', $processId)
                ->where('is_active', true)
                ->first();

            if ($test === null) {
                throw ValidationException::withMessages([
                    'assessment_test_id' => ['La prueba evaluativa no pertenece a la convocatoria o está inactiva.'],
                ]);
            }

            if ($positionId !== null) {
                $posTestConfigured = DB::table('teaching_position_tests')
                    ->where('teaching_position_id', $positionId)
                    ->where('assessment_test_id', $testId)
                    ->where('is_active', true)
                    ->exists();

                if (! $posTestConfigured) {
                    throw ValidationException::withMessages([
                        'assessment_test_id' => ['La prueba no está configurada como activa para el empleo docente indicado.'],
                    ]);
                }
            }
        }
    }

    /**
     * Resolve the active preparation profile for the student.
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
