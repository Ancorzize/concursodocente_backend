<?php

namespace App\Modules\Simulations\Services;

use App\Models\User;
use App\Modules\Academic\Models\PreparationProfile;
use App\Modules\Evaluations\Models\Evaluation;
use App\Modules\Evaluations\Models\EvaluationBreakdown;
use App\Modules\Questions\Models\Question;
use App\Modules\Simulations\Models\Attempt;
use App\Modules\Simulations\Models\AttemptAnswer;
use App\Modules\Users\Models\UserPreparationProfile;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\ModelNotFoundException;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class PracticeService
{
    /**
     * Start a new practice attempt for the student's active preparation profile.
     *
     * @param  array{
     *     competency_id?: int|string|null,
     *     topic_id?: int|string|null,
     *     difficulty?: string|null,
     *     limit?: int|string|null
     * }  $filters
     *
     * @throws ValidationException
     */
    public function startPractice(User $user, array $filters = []): Attempt
    {
        return DB::transaction(function () use ($user, $filters): Attempt {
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

            if (! empty($filters['competency_id'])) {
                $query->where('competency_id', (int) $filters['competency_id']);
            }

            if (! empty($filters['topic_id'])) {
                $query->where('topic_id', (int) $filters['topic_id']);
            }

            if (! empty($filters['difficulty'])) {
                $query->where('difficulty', $filters['difficulty']);
            }

            $limit = is_numeric($filters['limit'] ?? null) ? (int) $filters['limit'] : 10;
            $limit = max(1, min(50, $limit));

            $questions = $query->inRandomOrder()->limit($limit)->get();

            if ($questions->isEmpty()) {
                throw ValidationException::withMessages([
                    'practice' => ['No hay preguntas disponibles con los criterios seleccionados en tu perfil de preparación activo.'],
                ]);
            }

            $attempt = Attempt::query()->create([
                'user_id' => $user->id,
                'preparation_profile_id' => $activeProfile->id,
                'attempt_type' => 'practice',
                'simulation_id' => null,
                'status' => 'in_progress',
                'started_at' => now(),
                'finished_at' => null,
                'time_limit_seconds' => null,
                'practice_filters' => ! empty($filters) ? $filters : null,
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

            return $attempt->load(['answers', 'preparationProfile']);
        });
    }

    /**
     * List practice attempts for the student.
     *
     * @param  array{status?: string|null, per_page?: mixed}  $filters
     * @return LengthAwarePaginator<int, Attempt>
     */
    public function listAttempts(User $user, array $filters = []): LengthAwarePaginator
    {
        $query = Attempt::query()
            ->where('user_id', $user->id)
            ->where('attempt_type', 'practice')
            ->with(['evaluation.breakdowns', 'answers'])
            ->orderByDesc('started_at');

        if (! empty($filters['status'])) {
            $query->where('status', $filters['status']);
        }

        $perPage = is_numeric($filters['per_page'] ?? null) ? (int) $filters['per_page'] : 15;

        return $query->paginate(max(1, min(100, $perPage)));
    }

    /**
     * Get detail of a specific practice attempt, verifying ownership.
     *
     * @throws ModelNotFoundException
     */
    public function getAttempt(User $user, int $attemptId): Attempt
    {
        /** @var Attempt|null $attempt */
        $attempt = Attempt::query()
            ->whereKey($attemptId)
            ->where('user_id', $user->id)
            ->with(['answers', 'evaluation.breakdowns', 'preparationProfile'])
            ->first();

        if ($attempt === null) {
            throw (new ModelNotFoundException)->setModel(Attempt::class, [$attemptId]);
        }

        return $attempt;
    }

    /**
     * Get all answers / questions for an attempt, verifying ownership.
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
     * Get a specific question answer inside an attempt.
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
     * Save or update an answer for an in-progress practice attempt.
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
                ->lockForUpdate()
                ->first();

            if ($attempt === null) {
                throw (new ModelNotFoundException)->setModel(Attempt::class, [$attemptId]);
            }

            if (! $attempt->isInProgress()) {
                throw ValidationException::withMessages([
                    'attempt' => ['No se pueden registrar respuestas en una práctica finalizada o abandonada.'],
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
                    'question_id' => ['La pregunta indicada no forma parte de este intento de práctica.'],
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
     * Get attempt progress metrics.
     *
     * @return array{total_questions: int, answered_count: int, unanswered_count: int, percentage_completed: float, status: string}
     */
    public function getProgress(User $user, int $attemptId): array
    {
        $attempt = $this->getAttempt($user, $attemptId);
        $total = $attempt->answers->count();
        $answered = $attempt->answers->whereNotNull('selected_option_id')->count();
        $unanswered = $total - $answered;
        $pct = $total > 0 ? round(($answered / $total) * 100, 2) : 0.0;

        return [
            'total_questions' => $total,
            'answered_count' => $answered,
            'unanswered_count' => $unanswered,
            'percentage_completed' => $pct,
            'status' => $attempt->status,
        ];
    }

    /**
     * Finish practice attempt and generate evaluation summary within a transaction.
     *
     * @throws ValidationException|ModelNotFoundException
     */
    public function finishPractice(User $user, int $attemptId): Evaluation
    {
        return DB::transaction(function () use ($user, $attemptId): Evaluation {
            /** @var Attempt|null $attempt */
            $attempt = Attempt::query()
                ->whereKey($attemptId)
                ->where('user_id', $user->id)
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
                    'attempt' => ['No se puede finalizar una práctica que ha sido marcada como abandonada.'],
                ]);
            }

            $attempt->status = 'completed';
            $attempt->finished_at = now();
            $attempt->save();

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

            $rulesSnapshot = [
                'evaluation_mode' => 'practice_summary',
                'attempt_type' => 'practice',
                'practice_filters' => $attempt->practice_filters,
            ];

            $evaluation = Evaluation::query()->create([
                'attempt_id' => $attempt->id,
                'user_id' => $user->id,
                'preparation_profile_id' => $attempt->preparation_profile_id,
                'attempt_type' => 'practice',
                'evaluation_mode' => 'practice_summary',
                'total_questions' => $totalQuestions,
                'correct_answers' => $correctAnswers,
                'incorrect_answers' => $incorrectAnswers,
                'unanswered_count' => $unansweredCount,
                'score' => $score,
                'percentage' => $percentage,
                'passed' => null,
                'rules_snapshot' => $rulesSnapshot,
                'evaluated_at' => now(),
            ]);

            $this->createBreakdowns($evaluation, $answers);

            return $evaluation->load('breakdowns');
        });
    }

    /**
     * Get evaluation of a finished practice attempt.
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
