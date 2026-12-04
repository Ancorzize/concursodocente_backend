<?php

namespace App\Modules\Progress\Services;

use App\Models\User;
use App\Modules\Academic\Models\PreparationProfile;
use App\Modules\Competencies\Models\Competency;
use App\Modules\Evaluations\Models\Evaluation;
use App\Modules\Simulations\Models\Attempt;
use App\Modules\Topics\Models\Topic;
use App\Modules\Users\Models\UserPreparationProfile;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class ProgressService
{
    /**
     * Resolve the active preparation profile for the authenticated student.
     *
     * @throws ValidationException
     */
    public function resolveActiveProfileForUser(User $user): PreparationProfile
    {
        /** @var UserPreparationProfile|null $enrollment */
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

    /**
     * Calculate general progress indicators for the student's active preparation profile.
     *
     * @return array<string, mixed>
     *
     * @throws ValidationException
     */
    public function getOverview(User $user): array
    {
        $activeProfile = $this->resolveActiveProfileForUser($user);

        // Attempts metrics
        $attemptsQuery = Attempt::query()
            ->where('user_id', $user->id)
            ->where('preparation_profile_id', $activeProfile->id);

        $totalAttempts = (clone $attemptsQuery)->count();
        $completedPracticeAttempts = (clone $attemptsQuery)
            ->where('attempt_type', 'practice')
            ->where('status', 'completed')
            ->count();
        $completedSimulationAttempts = (clone $attemptsQuery)
            ->where('attempt_type', 'simulation')
            ->where('status', 'completed')
            ->count();
        $inProgressAttempts = (clone $attemptsQuery)
            ->where('status', 'in_progress')
            ->count();
        $abandonedAttempts = (clone $attemptsQuery)
            ->where('status', 'abandoned')
            ->count();

        // Evaluations metrics (only completed attempts generate evaluations)
        $evaluationsQuery = Evaluation::query()
            ->where('user_id', $user->id)
            ->where('preparation_profile_id', $activeProfile->id);

        $totalEvaluations = (clone $evaluationsQuery)->count();

        $evalStats = (clone $evaluationsQuery)
            ->selectRaw('
                COALESCE(SUM(total_questions), 0) as total_questions,
                COALESCE(SUM(correct_answers), 0) as correct_answers,
                COALESCE(SUM(incorrect_answers), 0) as incorrect_answers,
                COALESCE(SUM(unanswered_count), 0) as unanswered_count,
                COALESCE(AVG(score), 0) as avg_score,
                COALESCE(AVG(percentage), 0) as avg_percentage
            ')
            ->first();

        $totalQuestions = (int) ($evalStats->total_questions ?? 0);
        $correctAnswers = (int) ($evalStats->correct_answers ?? 0);
        $incorrectAnswers = (int) ($evalStats->incorrect_answers ?? 0);
        $unansweredCount = (int) ($evalStats->unanswered_count ?? 0);
        $totalAnswered = $correctAnswers + $incorrectAnswers;

        $overallAccuracyPercentage = $totalAnswered > 0
            ? round(($correctAnswers / $totalAnswered) * 100, 2)
            : 0.0;

        $overallAverageScore = round((float) ($evalStats->avg_score ?? 0), 2);

        // Practice specific metrics
        $practiceEvaluations = (clone $evaluationsQuery)
            ->where('attempt_type', 'practice');
        $practiceEvaluationsCount = (clone $practiceEvaluations)->count();
        $practiceAverageScore = $practiceEvaluationsCount > 0
            ? round((float) (clone $practiceEvaluations)->avg('score'), 2)
            : 0.0;

        // Simulation specific metrics
        $simulationEvaluations = (clone $evaluationsQuery)
            ->where('attempt_type', 'simulation');
        $simulationEvaluationsCount = (clone $simulationEvaluations)->count();
        $simulationAverageScore = $simulationEvaluationsCount > 0
            ? round((float) (clone $simulationEvaluations)->avg('score'), 2)
            : 0.0;
        $simulationsPassedCount = (clone $simulationEvaluations)
            ->where('passed', true)
            ->count();

        // Last academic activity timestamp
        $lastAttemptDate = (clone $attemptsQuery)->max('updated_at');
        $lastEvaluationDate = (clone $evaluationsQuery)->max('evaluated_at');
        $lastActivityAt = $lastEvaluationDate && (! $lastAttemptDate || $lastEvaluationDate > $lastAttemptDate)
            ? $lastEvaluationDate
            : $lastAttemptDate;

        return [
            'active_profile' => [
                'id' => $activeProfile->id,
                'code' => $activeProfile->code,
                'name' => $activeProfile->name,
                'knowledge_area' => $activeProfile->knowledge_area,
                'education_level' => $activeProfile->education_level,
            ],
            'attempts_summary' => [
                'total_attempts' => $totalAttempts,
                'completed_practice_attempts' => $completedPracticeAttempts,
                'completed_simulation_attempts' => $completedSimulationAttempts,
                'in_progress_attempts' => $inProgressAttempts,
                'abandoned_attempts' => $abandonedAttempts,
            ],
            'questions_summary' => [
                'total_questions_evaluated' => $totalQuestions,
                'total_questions_answered' => $totalAnswered,
                'correct_answers_count' => $correctAnswers,
                'incorrect_answers_count' => $incorrectAnswers,
                'unanswered_count' => $unansweredCount,
                'accuracy_percentage' => $overallAccuracyPercentage,
            ],
            'evaluations_summary' => [
                'total_evaluations' => $totalEvaluations,
                'overall_average_score' => $overallAverageScore,
                'practice' => [
                    'evaluations_count' => $practiceEvaluationsCount,
                    'average_score' => $practiceAverageScore,
                ],
                'simulation' => [
                    'evaluations_count' => $simulationEvaluationsCount,
                    'average_score' => $simulationAverageScore,
                    'passed_count' => $simulationsPassedCount,
                ],
            ],
            'last_activity_at' => $lastActivityAt ? (string) $lastActivityAt : null,
        ];
    }

    /**
     * Get academic progress grouped by competencies for the active preparation profile.
     *
     * @return array<string, mixed>
     *
     * @throws ValidationException
     */
    public function getCompetenciesProgress(User $user): array
    {
        $activeProfile = $this->resolveActiveProfileForUser($user);

        // 1. Get competencies assigned to the active profile
        $assignedCompetencies = Competency::query()
            ->join('profile_competencies', 'competencies.id', '=', 'profile_competencies.competency_id')
            ->where('profile_competencies.preparation_profile_id', $activeProfile->id)
            ->where('competencies.is_active', true)
            ->select('competencies.id', 'competencies.code', 'competencies.name')
            ->orderBy('competencies.name')
            ->get()
            ->keyBy('id');

        // 2. Query aggregated stats from evaluation breakdowns
        $breakdownStats = DB::table('evaluation_breakdowns')
            ->join('evaluations', 'evaluation_breakdowns.evaluation_id', '=', 'evaluations.id')
            ->where('evaluations.user_id', $user->id)
            ->where('evaluations.preparation_profile_id', $activeProfile->id)
            ->where('evaluation_breakdowns.dimension_type', 'competency')
            ->select(
                'evaluation_breakdowns.dimension_id as competency_id',
                DB::raw('MAX(evaluation_breakdowns.dimension_name_snapshot) as snapshot_name'),
                DB::raw('COALESCE(SUM(evaluation_breakdowns.total_questions), 0) as total_questions'),
                DB::raw('COALESCE(SUM(evaluation_breakdowns.correct_answers), 0) as correct_answers'),
                DB::raw('COUNT(DISTINCT evaluations.id) as attempts_count'),
                DB::raw('COALESCE(AVG(evaluation_breakdowns.percentage), 0) as avg_percentage')
            )
            ->groupBy('evaluation_breakdowns.dimension_id')
            ->get()
            ->keyBy('competency_id');

        // 3. Merge assigned competencies with any historical ones
        $allCompetencyIds = $assignedCompetencies->keys()->merge($breakdownStats->keys())->unique();

        $items = [];
        $totalCompetencies = 0;
        $evaluatedCompetencies = 0;

        foreach ($allCompetencyIds as $cid) {
            $assigned = $assignedCompetencies->get($cid);
            $stat = $breakdownStats->get($cid);

            $name = $assigned ? $assigned->name : ($stat->snapshot_name ?? "Competencia #{$cid}");
            $code = $assigned ? $assigned->code : null;

            $totalQ = $stat ? (int) $stat->total_questions : 0;
            $correctA = $stat ? (int) $stat->correct_answers : 0;
            $incorrectA = max(0, $totalQ - $correctA);
            $attemptsCount = $stat ? (int) $stat->attempts_count : 0;
            $accuracyPct = $totalQ > 0 ? round(($correctA / $totalQ) * 100, 2) : 0.0;
            $avgScore = $totalQ > 0 ? round((float) $stat->avg_percentage, 2) : 0.0;

            if ($attemptsCount > 0) {
                $evaluatedCompetencies++;
            }
            $totalCompetencies++;

            $status = 'not_started';
            if ($attemptsCount > 0) {
                if ($accuracyPct >= 75) {
                    $status = 'mastered';
                } elseif ($accuracyPct >= 50) {
                    $status = 'in_progress';
                } else {
                    $status = 'needs_reinforcement';
                }
            }

            $items[] = [
                'competency_id' => (int) $cid,
                'code' => $code,
                'name' => $name,
                'is_assigned_to_profile' => $assigned !== null,
                'total_questions' => $totalQ,
                'correct_answers' => $correctA,
                'incorrect_answers' => $incorrectA,
                'accuracy_percentage' => $accuracyPct,
                'attempts_count' => $attemptsCount,
                'average_score' => $avgScore,
                'performance_level' => $status,
            ];
        }

        // Sort: evaluated first (by accuracy ascending or name), then unstarted
        usort($items, static function (array $a, array $b): int {
            if ($a['attempts_count'] > 0 && $b['attempts_count'] === 0) {
                return -1;
            }
            if ($a['attempts_count'] === 0 && $b['attempts_count'] > 0) {
                return 1;
            }

            return strcmp($a['name'], $b['name']);
        });

        return [
            'active_profile' => [
                'id' => $activeProfile->id,
                'code' => $activeProfile->code,
                'name' => $activeProfile->name,
            ],
            'summary' => [
                'total_competencies' => $totalCompetencies,
                'evaluated_competencies' => $evaluatedCompetencies,
                'pending_competencies' => max(0, $totalCompetencies - $evaluatedCompetencies),
            ],
            'competencies' => $items,
        ];
    }

    /**
     * Get academic progress grouped by topics for the active preparation profile.
     *
     * @return array<string, mixed>
     *
     * @throws ValidationException
     */
    public function getTopicsProgress(User $user): array
    {
        $activeProfile = $this->resolveActiveProfileForUser($user);

        // 1. Get topics assigned to the active profile with competency relation
        $assignedTopics = Topic::query()
            ->join('profile_topics', 'topics.id', '=', 'profile_topics.topic_id')
            ->where('profile_topics.preparation_profile_id', $activeProfile->id)
            ->where('topics.is_active', true)
            ->with('competency:id,code,name')
            ->select('topics.id', 'topics.code', 'topics.name', 'topics.depth', 'topics.parent_id', 'topics.competency_id')
            ->orderBy('profile_topics.display_order')
            ->get()
            ->keyBy('id');

        // 2. Query aggregated stats from evaluation breakdowns
        $breakdownStats = DB::table('evaluation_breakdowns')
            ->join('evaluations', 'evaluation_breakdowns.evaluation_id', '=', 'evaluations.id')
            ->where('evaluations.user_id', $user->id)
            ->where('evaluations.preparation_profile_id', $activeProfile->id)
            ->where('evaluation_breakdowns.dimension_type', 'topic')
            ->select(
                'evaluation_breakdowns.dimension_id as topic_id',
                DB::raw('MAX(evaluation_breakdowns.dimension_name_snapshot) as snapshot_name'),
                DB::raw('COALESCE(SUM(evaluation_breakdowns.total_questions), 0) as total_questions'),
                DB::raw('COALESCE(SUM(evaluation_breakdowns.correct_answers), 0) as correct_answers'),
                DB::raw('COUNT(DISTINCT evaluations.id) as attempts_count'),
                DB::raw('COALESCE(AVG(evaluation_breakdowns.percentage), 0) as avg_percentage')
            )
            ->groupBy('evaluation_breakdowns.dimension_id')
            ->get()
            ->keyBy('topic_id');

        // 3. Merge assigned topics with historical topics
        $allTopicIds = $assignedTopics->keys()->merge($breakdownStats->keys())->unique();

        $items = [];
        $totalTopics = 0;
        $evaluatedTopics = 0;

        foreach ($allTopicIds as $tid) {
            /** @var Topic|null $assigned */
            $assigned = $assignedTopics->get($tid);
            $stat = $breakdownStats->get($tid);

            $name = $assigned ? $assigned->name : ($stat->snapshot_name ?? "Tema #{$tid}");
            $code = $assigned ? $assigned->code : null;
            $depth = $assigned ? (int) $assigned->depth : 1;
            $parentId = $assigned ? $assigned->parent_id : null;

            $competencyData = null;
            if ($assigned && $assigned->competency) {
                $competencyData = [
                    'id' => $assigned->competency->id,
                    'code' => $assigned->competency->code,
                    'name' => $assigned->competency->name,
                ];
            }

            $totalQ = $stat ? (int) $stat->total_questions : 0;
            $correctA = $stat ? (int) $stat->correct_answers : 0;
            $incorrectA = max(0, $totalQ - $correctA);
            $attemptsCount = $stat ? (int) $stat->attempts_count : 0;
            $accuracyPct = $totalQ > 0 ? round(($correctA / $totalQ) * 100, 2) : 0.0;
            $avgScore = $totalQ > 0 ? round((float) $stat->avg_percentage, 2) : 0.0;

            if ($attemptsCount > 0) {
                $evaluatedTopics++;
            }
            $totalTopics++;

            $status = 'not_started';
            if ($attemptsCount > 0) {
                if ($accuracyPct >= 75) {
                    $status = 'mastered';
                } elseif ($accuracyPct >= 50) {
                    $status = 'in_progress';
                } else {
                    $status = 'needs_reinforcement';
                }
            }

            $items[] = [
                'topic_id' => (int) $tid,
                'code' => $code,
                'name' => $name,
                'depth' => $depth,
                'parent_id' => $parentId,
                'competency' => $competencyData,
                'is_assigned_to_profile' => $assigned !== null,
                'total_questions' => $totalQ,
                'correct_answers' => $correctA,
                'incorrect_answers' => $incorrectA,
                'accuracy_percentage' => $accuracyPct,
                'attempts_count' => $attemptsCount,
                'average_score' => $avgScore,
                'performance_level' => $status,
            ];
        }

        // Sort: evaluated first, then unstarted
        usort($items, static function (array $a, array $b): int {
            if ($a['attempts_count'] > 0 && $b['attempts_count'] === 0) {
                return -1;
            }
            if ($a['attempts_count'] === 0 && $b['attempts_count'] > 0) {
                return 1;
            }

            return strcmp($a['name'], $b['name']);
        });

        return [
            'active_profile' => [
                'id' => $activeProfile->id,
                'code' => $activeProfile->code,
                'name' => $activeProfile->name,
            ],
            'summary' => [
                'total_topics' => $totalTopics,
                'evaluated_topics' => $evaluatedTopics,
                'pending_topics' => max(0, $totalTopics - $evaluatedTopics),
            ],
            'topics' => $items,
        ];
    }

    /**
     * Get chronological evolution and evaluation history for the active profile.
     *
     * @param  array{attempt_type?: string|null, from_date?: string|null, to_date?: string|null, per_page?: mixed}  $filters
     * @return LengthAwarePaginator<int, Evaluation>
     *
     * @throws ValidationException
     */
    public function getHistory(User $user, array $filters = []): LengthAwarePaginator
    {
        $activeProfile = $this->resolveActiveProfileForUser($user);

        $query = Evaluation::query()
            ->where('user_id', $user->id)
            ->where('preparation_profile_id', $activeProfile->id)
            ->with(['attempt.simulation', 'breakdowns'])
            ->orderByDesc('evaluated_at');

        if (! empty($filters['attempt_type'])) {
            $query->where('attempt_type', $filters['attempt_type']);
        }

        if (! empty($filters['from_date'])) {
            $query->whereDate('evaluated_at', '>=', $filters['from_date']);
        }

        if (! empty($filters['to_date'])) {
            $query->whereDate('evaluated_at', '<=', $filters['to_date']);
        }

        $perPage = is_numeric($filters['per_page'] ?? null) ? (int) $filters['per_page'] : 15;

        return $query->paginate(max(1, min(100, $perPage)));
    }

    /**
     * Generate rule-based academic recommendations for the student.
     *
     * @return array<string, mixed>
     *
     * @throws ValidationException
     */
    public function getRecommendations(User $user): array
    {
        $activeProfile = $this->resolveActiveProfileForUser($user);
        $competenciesData = $this->getCompetenciesProgress($user);
        $topicsData = $this->getTopicsProgress($user);

        $competencies = $competenciesData['competencies'];
        $topics = $topicsData['topics'];

        // 1. Critical areas (underperforming: accuracy < 60% with at least 1 question evaluated)
        $criticalCompetencies = array_filter(
            $competencies,
            static fn (array $c): bool => $c['attempts_count'] > 0 && $c['accuracy_percentage'] < 60.0
        );
        $criticalTopics = array_filter(
            $topics,
            static fn (array $t): bool => $t['attempts_count'] > 0 && $t['accuracy_percentage'] < 60.0
        );

        $criticalAreas = [];
        foreach ($criticalCompetencies as $c) {
            $criticalAreas[] = [
                'type' => 'competency',
                'id' => $c['competency_id'],
                'code' => $c['code'],
                'name' => $c['name'],
                'accuracy_percentage' => $c['accuracy_percentage'],
                'total_questions' => $c['total_questions'],
                'correct_answers' => $c['correct_answers'],
                'recommendation' => "Competencia con bajo porcentaje de acierto ({$c['accuracy_percentage']}%). Se sugiere repasar conceptos clave y realizar prácticas focalizadas.",
            ];
        }
        foreach ($criticalTopics as $t) {
            $criticalAreas[] = [
                'type' => 'topic',
                'id' => $t['topic_id'],
                'code' => $t['code'],
                'name' => $t['name'],
                'accuracy_percentage' => $t['accuracy_percentage'],
                'total_questions' => $t['total_questions'],
                'correct_answers' => $t['correct_answers'],
                'competency_name' => $t['competency']['name'] ?? null,
                'recommendation' => "Tema con rendimiento crítico ({$t['accuracy_percentage']}% en {$t['total_questions']} preguntas). Requiere revisión teórica y ejercicios adicionales.",
            ];
        }

        // Sort critical areas ascending by accuracy (lowest first)
        usort($criticalAreas, static fn (array $a, array $b): int => $a['accuracy_percentage'] <=> $b['accuracy_percentage']);

        // 2. Unpracticed topics (assigned to active profile but never evaluated)
        $unpracticedTopics = array_filter(
            $topics,
            static fn (array $t): bool => $t['is_assigned_to_profile'] && $t['attempts_count'] === 0
        );

        $unpracticedList = array_map(static fn (array $t): array => [
            'type' => 'topic',
            'id' => $t['topic_id'],
            'code' => $t['code'],
            'name' => $t['name'],
            'depth' => $t['depth'],
            'competency_name' => $t['competency']['name'] ?? null,
            'recommendation' => 'Tema del perfil de preparación aún sin practicar. Se recomienda iniciar sesiones de práctica para evaluar conocimientos iniciales.',
        ], array_values($unpracticedTopics));

        // 3. Strengths (accuracy >= 75% with at least 3 questions evaluated)
        $strengthCompetencies = array_filter(
            $competencies,
            static fn (array $c): bool => $c['total_questions'] >= 3 && $c['accuracy_percentage'] >= 75.0
        );
        $strengthTopics = array_filter(
            $topics,
            static fn (array $t): bool => $t['total_questions'] >= 3 && $t['accuracy_percentage'] >= 75.0
        );

        $strengths = [];
        foreach ($strengthCompetencies as $c) {
            $strengths[] = [
                'type' => 'competency',
                'id' => $c['competency_id'],
                'code' => $c['code'],
                'name' => $c['name'],
                'accuracy_percentage' => $c['accuracy_percentage'],
                'total_questions' => $c['total_questions'],
                'recommendation' => "Excelente dominio de la competencia ({$c['accuracy_percentage']}% de aciertos). Mantén el ritmo de repaso periódico.",
            ];
        }
        foreach ($strengthTopics as $t) {
            $strengths[] = [
                'type' => 'topic',
                'id' => $t['topic_id'],
                'code' => $t['code'],
                'name' => $t['name'],
                'accuracy_percentage' => $t['accuracy_percentage'],
                'total_questions' => $t['total_questions'],
                'competency_name' => $t['competency']['name'] ?? null,
                'recommendation' => "Tema consolidado con alto acierto ({$t['accuracy_percentage']}%). Enfoque recomendado: consolidación y simulacros integrales.",
            ];
        }

        // Sort strengths descending by accuracy (highest first)
        usort($strengths, static fn (array $a, array $b): int => $b['accuracy_percentage'] <=> $a['accuracy_percentage']);

        return [
            'active_profile' => [
                'id' => $activeProfile->id,
                'code' => $activeProfile->code,
                'name' => $activeProfile->name,
            ],
            'summary' => [
                'total_competencies_in_profile' => $competenciesData['summary']['total_competencies'],
                'evaluated_competencies_count' => $competenciesData['summary']['evaluated_competencies'],
                'total_topics_in_profile' => $topicsData['summary']['total_topics'],
                'evaluated_topics_count' => $topicsData['summary']['evaluated_topics'],
                'unpracticed_topics_count' => count($unpracticedList),
                'critical_areas_count' => count($criticalAreas),
                'strengths_count' => count($strengths),
            ],
            'critical_areas' => array_values($criticalAreas),
            'unpracticed_topics' => array_values($unpracticedList),
            'strengths' => array_values($strengths),
        ];
    }
}
