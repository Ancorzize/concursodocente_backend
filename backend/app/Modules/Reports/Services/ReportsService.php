<?php

namespace App\Modules\Reports\Services;

use App\Models\User;
use App\Modules\Academic\Models\PreparationProfile;
use App\Modules\Evaluations\Models\Evaluation;
use App\Modules\Simulations\Models\Attempt;
use App\Modules\Users\Models\UserPreparationProfile;
use Carbon\Carbon;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class ReportsService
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

    // ==========================================
    // SECCIÓN 1: REPORTES PARA ESTUDIANTES
    // ==========================================

    /**
     * Get individual academic overview report for the active profile.
     *
     * @return array<string, mixed>
     *
     * @throws ValidationException
     */
    public function getStudentOverview(User $user): array
    {
        $activeProfile = $this->resolveActiveProfileForUser($user);

        // Attempts metrics
        $attemptsQuery = Attempt::query()
            ->where('user_id', $user->id)
            ->where('preparation_profile_id', $activeProfile->id);

        $completedPractices = (clone $attemptsQuery)
            ->where('attempt_type', 'practice')
            ->where('status', 'completed')
            ->count();

        $completedSimulations = (clone $attemptsQuery)
            ->where('attempt_type', 'simulation')
            ->where('status', 'completed')
            ->count();

        // Evaluations metrics (only completed attempts)
        $evaluationsQuery = Evaluation::query()
            ->where('user_id', $user->id)
            ->where('preparation_profile_id', $activeProfile->id);

        $stats = (clone $evaluationsQuery)
            ->selectRaw('
                COALESCE(SUM(total_questions), 0) as total_questions,
                COALESCE(SUM(correct_answers), 0) as correct_answers,
                COALESCE(SUM(incorrect_answers), 0) as incorrect_answers,
                COALESCE(SUM(unanswered_count), 0) as unanswered_count,
                COALESCE(AVG(score), 0) as avg_score
            ')
            ->first();

        $totalQuestions = (int) ($stats->total_questions ?? 0);
        $correctAnswers = (int) ($stats->correct_answers ?? 0);
        $incorrectAnswers = (int) ($stats->incorrect_answers ?? 0);
        $unansweredCount = (int) ($stats->unanswered_count ?? 0);
        $totalAnswered = $correctAnswers + $incorrectAnswers;

        $overallAccuracyPercentage = $totalAnswered > 0
            ? round(($correctAnswers / $totalAnswered) * 100, 2)
            : 0.0;

        // Practice score average
        $practiceAvg = (clone $evaluationsQuery)
            ->where('attempt_type', 'practice')
            ->avg('score');
        $practiceAverageScore = $practiceAvg !== null ? round((float) $practiceAvg, 2) : 0.0;

        // Simulation score average & passing count
        $simulationAvg = (clone $evaluationsQuery)
            ->where('attempt_type', 'simulation')
            ->avg('score');
        $simulationAverageScore = $simulationAvg !== null ? round((float) $simulationAvg, 2) : 0.0;
        $simulationsPassed = (clone $evaluationsQuery)
            ->where('attempt_type', 'simulation')
            ->where('passed', true)
            ->count();

        // Last activity
        $lastAttemptDate = (clone $attemptsQuery)->max('updated_at');
        $lastEvalDate = (clone $evaluationsQuery)->max('evaluated_at');
        $lastActivityAt = $lastEvalDate && (! $lastAttemptDate || $lastEvalDate > $lastAttemptDate)
            ? $lastEvalDate
            : $lastAttemptDate;

        return [
            'active_profile' => [
                'id' => $activeProfile->id,
                'code' => $activeProfile->code,
                'name' => $activeProfile->name,
                'knowledge_area' => $activeProfile->knowledge_area,
                'education_level' => $activeProfile->education_level,
            ],
            'academic_summary' => [
                'completed_practices' => $completedPractices,
                'completed_simulations' => $completedSimulations,
                'total_evaluations' => (clone $evaluationsQuery)->count(),
                'total_questions_evaluated' => $totalQuestions,
                'total_questions_answered' => $totalAnswered,
                'correct_answers' => $correctAnswers,
                'incorrect_answers' => $incorrectAnswers,
                'unanswered_count' => $unansweredCount,
                'accuracy_percentage' => $overallAccuracyPercentage,
                'practice_average_score' => $practiceAverageScore,
                'simulation_average_score' => $simulationAverageScore,
                'simulations_passed' => $simulationsPassed,
                'last_activity_at' => $lastActivityAt ? (string) $lastActivityAt : null,
            ],
        ];
    }

    /**
     * Get student performance report grouped by competencies and topics.
     *
     * @return array<string, mixed>
     *
     * @throws ValidationException
     */
    public function getStudentPerformance(User $user): array
    {
        $activeProfile = $this->resolveActiveProfileForUser($user);

        // Competencies breakdown
        $competenciesBreakdown = DB::table('evaluation_breakdowns')
            ->join('evaluations', 'evaluation_breakdowns.evaluation_id', '=', 'evaluations.id')
            ->where('evaluations.user_id', $user->id)
            ->where('evaluations.preparation_profile_id', $activeProfile->id)
            ->where('evaluation_breakdowns.dimension_type', 'competency')
            ->select(
                'evaluation_breakdowns.dimension_id as competency_id',
                DB::raw('MAX(evaluation_breakdowns.dimension_name_snapshot) as name'),
                DB::raw('COALESCE(SUM(evaluation_breakdowns.total_questions), 0) as total_questions'),
                DB::raw('COALESCE(SUM(evaluation_breakdowns.correct_answers), 0) as correct_answers'),
                DB::raw('COUNT(DISTINCT evaluations.id) as attempts_count'),
                DB::raw('COALESCE(AVG(evaluation_breakdowns.percentage), 0) as avg_percentage')
            )
            ->groupBy('evaluation_breakdowns.dimension_id')
            ->get();

        $competencies = [];
        $strengths = [];
        $areasToImprove = [];

        foreach ($competenciesBreakdown as $c) {
            $totalQ = (int) $c->total_questions;
            $correctA = (int) $c->correct_answers;
            $incorrectA = max(0, $totalQ - $correctA);
            $accuracy = $totalQ > 0 ? round(($correctA / $totalQ) * 100, 2) : 0.0;
            $avgScore = round((float) $c->avg_percentage, 2);

            $item = [
                'type' => 'competency',
                'id' => (int) $c->competency_id,
                'name' => $c->name,
                'total_questions' => $totalQ,
                'correct_answers' => $correctA,
                'incorrect_answers' => $incorrectA,
                'accuracy_percentage' => $accuracy,
                'attempts_count' => (int) $c->attempts_count,
                'average_score' => $avgScore,
            ];

            $competencies[] = $item;

            if ($totalQ >= 3 && $accuracy >= 75.0) {
                $strengths[] = array_merge($item, [
                    'diagnosis' => 'Fortaleza consolidada: alto porcentaje de acierto.',
                ]);
            } elseif ($accuracy < 60.0 && $totalQ > 0) {
                $areasToImprove[] = array_merge($item, [
                    'diagnosis' => 'Área prioritaria de mejora: porcentaje de acierto inferior al 60%.',
                ]);
            }
        }

        // Topics breakdown
        $topicsBreakdown = DB::table('evaluation_breakdowns')
            ->join('evaluations', 'evaluation_breakdowns.evaluation_id', '=', 'evaluations.id')
            ->where('evaluations.user_id', $user->id)
            ->where('evaluations.preparation_profile_id', $activeProfile->id)
            ->where('evaluation_breakdowns.dimension_type', 'topic')
            ->select(
                'evaluation_breakdowns.dimension_id as topic_id',
                DB::raw('MAX(evaluation_breakdowns.dimension_name_snapshot) as name'),
                DB::raw('COALESCE(SUM(evaluation_breakdowns.total_questions), 0) as total_questions'),
                DB::raw('COALESCE(SUM(evaluation_breakdowns.correct_answers), 0) as correct_answers'),
                DB::raw('COUNT(DISTINCT evaluations.id) as attempts_count'),
                DB::raw('COALESCE(AVG(evaluation_breakdowns.percentage), 0) as avg_percentage')
            )
            ->groupBy('evaluation_breakdowns.dimension_id')
            ->get();

        $topics = [];
        foreach ($topicsBreakdown as $t) {
            $totalQ = (int) $t->total_questions;
            $correctA = (int) $t->correct_answers;
            $incorrectA = max(0, $totalQ - $correctA);
            $accuracy = $totalQ > 0 ? round(($correctA / $totalQ) * 100, 2) : 0.0;
            $avgScore = round((float) $t->avg_percentage, 2);

            $item = [
                'type' => 'topic',
                'id' => (int) $t->topic_id,
                'name' => $t->name,
                'total_questions' => $totalQ,
                'correct_answers' => $correctA,
                'incorrect_answers' => $incorrectA,
                'accuracy_percentage' => $accuracy,
                'attempts_count' => (int) $t->attempts_count,
                'average_score' => $avgScore,
            ];

            $topics[] = $item;

            if ($totalQ >= 3 && $accuracy >= 75.0) {
                $strengths[] = array_merge($item, [
                    'diagnosis' => 'Tema destacado: alto dominio de conceptos.',
                ]);
            } elseif ($accuracy < 60.0 && $totalQ > 0) {
                $areasToImprove[] = array_merge($item, [
                    'diagnosis' => 'Tema crítico: requiere refuerzo de estudio y práctica.',
                ]);
            }
        }

        // Sort strengths desc and areas to improve asc
        usort($strengths, static fn (array $a, array $b): int => $b['accuracy_percentage'] <=> $a['accuracy_percentage']);
        usort($areasToImprove, static fn (array $a, array $b): int => $a['accuracy_percentage'] <=> $b['accuracy_percentage']);

        return [
            'active_profile' => [
                'id' => $activeProfile->id,
                'code' => $activeProfile->code,
                'name' => $activeProfile->name,
            ],
            'competencies' => $competencies,
            'topics' => $topics,
            'strengths' => $strengths,
            'areas_to_improve' => $areasToImprove,
        ];
    }

    /**
     * Get student historical evolution and comparison between evaluations.
     *
     * @param  array{attempt_type?: string|null, from_date?: string|null, to_date?: string|null, per_page?: mixed}  $filters
     * @return array<string, mixed>
     *
     * @throws ValidationException
     */
    public function getStudentHistory(User $user, array $filters = []): array
    {
        $activeProfile = $this->resolveActiveProfileForUser($user);

        $query = Evaluation::query()
            ->where('user_id', $user->id)
            ->where('preparation_profile_id', $activeProfile->id)
            ->with(['attempt.simulation'])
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
        $paginator = $query->paginate(max(1, min(100, $perPage)));

        // Calculate comparison trends (all-time for this profile)
        $allEvaluations = Evaluation::query()
            ->where('user_id', $user->id)
            ->where('preparation_profile_id', $activeProfile->id)
            ->orderBy('evaluated_at')
            ->get();

        $practiceEvals = $allEvaluations->where('attempt_type', 'practice')->values();
        $simulationEvals = $allEvaluations->where('attempt_type', 'simulation')->values();

        $practiceComparison = null;
        if ($practiceEvals->isNotEmpty()) {
            $initial = (float) $practiceEvals->first()->score;
            $latest = (float) $practiceEvals->last()->score;
            $practiceComparison = [
                'total_evaluations' => $practiceEvals->count(),
                'average_score' => round((float) $practiceEvals->avg('score'), 2),
                'initial_score' => $initial,
                'latest_score' => $latest,
                'evolution_delta' => round($latest - $initial, 2),
            ];
        }

        $simulationComparison = null;
        if ($simulationEvals->isNotEmpty()) {
            $initial = (float) $simulationEvals->first()->score;
            $latest = (float) $simulationEvals->last()->score;
            $simulationComparison = [
                'total_evaluations' => $simulationEvals->count(),
                'average_score' => round((float) $simulationEvals->avg('score'), 2),
                'initial_score' => $initial,
                'latest_score' => $latest,
                'evolution_delta' => round($latest - $initial, 2),
                'passed_count' => $simulationEvals->where('passed', true)->count(),
            ];
        }

        $items = $paginator->getCollection()->map(static function (Evaluation $eval): array {
            $attempt = $eval->attempt;
            $durationSeconds = null;
            if ($attempt && $attempt->started_at && $attempt->finished_at) {
                $durationSeconds = $attempt->finished_at->diffInSeconds($attempt->started_at);
            }

            return [
                'id' => $eval->id,
                'attempt_id' => $eval->attempt_id,
                'attempt_type' => $eval->attempt_type,
                'evaluation_mode' => $eval->evaluation_mode,
                'simulation_title' => $attempt?->simulation?->title,
                'total_questions' => (int) $eval->total_questions,
                'correct_answers' => (int) $eval->correct_answers,
                'incorrect_answers' => (int) $eval->incorrect_answers,
                'unanswered_count' => (int) $eval->unanswered_count,
                'score' => (float) $eval->score,
                'percentage' => (float) $eval->percentage,
                'passed' => $eval->passed,
                'time_spent_seconds' => $durationSeconds,
                'evaluated_at' => $eval->evaluated_at?->toISOString(),
            ];
        });

        return [
            'active_profile' => [
                'id' => $activeProfile->id,
                'code' => $activeProfile->code,
                'name' => $activeProfile->name,
            ],
            'comparison_summary' => [
                'practice' => $practiceComparison,
                'simulation' => $simulationComparison,
            ],
            'paginator' => $paginator->setCollection($items),
        ];
    }

    // ==========================================
    // SECCIÓN 2: REPORTES ADMINISTRATIVOS (ADMIN)
    // ==========================================

    /**
     * Get platform-wide overview report for administrators.
     *
     * @return array<string, mixed>
     */
    public function getAdminOverview(): array
    {
        // Total registered students
        $totalStudents = User::query()
            ->whereHas('roles', static fn ($q) => $q->where('code', 'STUDENT'))
            ->count();

        // Students with active preparation profile
        $activeProfileStudents = UserPreparationProfile::query()
            ->where('is_active_context', true)
            ->where('status', 'active')
            ->distinct('user_id')
            ->count('user_id');

        // Distribution of students by preparation profile
        $profiles = PreparationProfile::query()
            ->withCount([
                'userPreparationProfiles as enrolled_count',
                'userPreparationProfiles as active_count' => static fn ($q) => $q->where('is_active_context', true)->where('status', 'active'),
            ])
            ->get();

        $profileDistribution = $profiles->map(static fn (PreparationProfile $p): array => [
            'id' => $p->id,
            'code' => $p->code,
            'name' => $p->name,
            'enrolled_students' => $p->enrolled_count,
            'active_students' => $p->active_count,
        ]);

        // Total attempts by status and type
        $totalAttempts = Attempt::query()->count();
        $completedPractices = Attempt::query()->where('attempt_type', 'practice')->where('status', 'completed')->count();
        $completedSimulations = Attempt::query()->where('attempt_type', 'simulation')->where('status', 'completed')->count();
        $inProgressAttempts = Attempt::query()->where('status', 'in_progress')->count();
        $abandonedAttempts = Attempt::query()->where('status', 'abandoned')->count();

        // Total evaluations
        $totalEvaluations = Evaluation::query()->count();

        // Recent activity (last 7 and 30 days)
        $sevenDaysAgo = Carbon::now()->subDays(7);
        $thirtyDaysAgo = Carbon::now()->subDays(30);

        $evaluationsLast7Days = Evaluation::query()->where('evaluated_at', '>=', $sevenDaysAgo)->count();
        $evaluationsLast30Days = Evaluation::query()->where('evaluated_at', '>=', $thirtyDaysAgo)->count();
        $attemptsLast7Days = Attempt::query()->where('started_at', '>=', $sevenDaysAgo)->count();
        $attemptsLast30Days = Attempt::query()->where('started_at', '>=', $thirtyDaysAgo)->count();

        return [
            'users_summary' => [
                'total_registered_students' => $totalStudents,
                'students_with_active_profile' => $activeProfileStudents,
                'profile_distribution' => $profileDistribution,
            ],
            'attempts_summary' => [
                'total_attempts' => $totalAttempts,
                'completed_practices' => $completedPractices,
                'completed_simulations' => $completedSimulations,
                'in_progress_attempts' => $inProgressAttempts,
                'abandoned_attempts' => $abandonedAttempts,
            ],
            'evaluations_summary' => [
                'total_evaluations' => $totalEvaluations,
                'evaluations_last_7_days' => $evaluationsLast7Days,
                'evaluations_last_30_days' => $evaluationsLast30Days,
                'attempts_last_7_days' => $attemptsLast7Days,
                'attempts_last_30_days' => $attemptsLast30Days,
            ],
        ];
    }

    /**
     * Get consolidated report by preparation profile.
     *
     * @param  array{preparation_profile_id?: int|null, from_date?: string|null, to_date?: string|null}  $filters
     * @return array<string, mixed>
     */
    public function getAdminProfilesReport(array $filters = []): array
    {
        $profilesQuery = PreparationProfile::query()->where('is_active', true);

        if (! empty($filters['preparation_profile_id'])) {
            $profilesQuery->where('id', $filters['preparation_profile_id']);
        }

        $profiles = $profilesQuery->get();

        $results = [];
        foreach ($profiles as $profile) {
            $evalQuery = Evaluation::query()
                ->where('preparation_profile_id', $profile->id);

            if (! empty($filters['from_date'])) {
                $evalQuery->whereDate('evaluated_at', '>=', $filters['from_date']);
            }
            if (! empty($filters['to_date'])) {
                $evalQuery->whereDate('evaluated_at', '<=', $filters['to_date']);
            }

            $evalStats = (clone $evalQuery)
                ->selectRaw('
                    COUNT(*) as total_evaluations,
                    COALESCE(SUM(total_questions), 0) as total_questions,
                    COALESCE(SUM(correct_answers), 0) as correct_answers,
                    COALESCE(SUM(incorrect_answers), 0) as incorrect_answers,
                    COALESCE(AVG(score), 0) as avg_score
                ')
                ->first();

            $totalEvals = (int) ($evalStats->total_evaluations ?? 0);
            $totalQ = (int) ($evalStats->total_questions ?? 0);
            $correctA = (int) ($evalStats->correct_answers ?? 0);
            $incorrectA = (int) ($evalStats->incorrect_answers ?? 0);
            $answered = $correctA + $incorrectA;
            $accuracy = $answered > 0 ? round(($correctA / $answered) * 100, 2) : 0.0;
            $avgScore = round((float) ($evalStats->avg_score ?? 0), 2);

            // Practices and simulations
            $completedPractices = (clone $evalQuery)->where('attempt_type', 'practice')->count();
            $completedSimulations = (clone $evalQuery)->where('attempt_type', 'simulation')->count();
            $simulationsPassed = (clone $evalQuery)->where('attempt_type', 'simulation')->where('passed', true)->count();
            $practiceAvg = (clone $evalQuery)->where('attempt_type', 'practice')->avg('score');
            $simulationAvg = (clone $evalQuery)->where('attempt_type', 'simulation')->avg('score');

            // Student enrollments
            $enrolledCount = UserPreparationProfile::query()->where('preparation_profile_id', $profile->id)->count();
            $activeCount = UserPreparationProfile::query()
                ->where('preparation_profile_id', $profile->id)
                ->where('is_active_context', true)
                ->where('status', 'active')
                ->count();

            $results[] = [
                'profile' => [
                    'id' => $profile->id,
                    'code' => $profile->code,
                    'name' => $profile->name,
                    'knowledge_area' => $profile->knowledge_area,
                    'education_level' => $profile->education_level,
                ],
                'students' => [
                    'enrolled_count' => $enrolledCount,
                    'active_count' => $activeCount,
                ],
                'evaluations' => [
                    'total_evaluations' => $totalEvals,
                    'completed_practices' => $completedPractices,
                    'completed_simulations' => $completedSimulations,
                    'simulations_passed' => $simulationsPassed,
                    'passing_rate' => $completedSimulations > 0 ? round(($simulationsPassed / $completedSimulations) * 100, 2) : 0.0,
                    'total_questions_evaluated' => $totalQ,
                    'total_questions_answered' => $answered,
                    'correct_answers' => $correctA,
                    'incorrect_answers' => $incorrectA,
                    'accuracy_percentage' => $accuracy,
                    'overall_average_score' => $avgScore,
                    'practice_average_score' => $practiceAvg !== null ? round((float) $practiceAvg, 2) : 0.0,
                    'simulation_average_score' => $simulationAvg !== null ? round((float) $simulationAvg, 2) : 0.0,
                ],
            ];
        }

        return [
            'profiles' => $results,
        ];
    }

    /**
     * Get consolidated administrative report by competencies.
     *
     * @param  array{preparation_profile_id?: int|null, from_date?: string|null, to_date?: string|null}  $filters
     * @return array<string, mixed>
     */
    public function getAdminCompetenciesReport(array $filters = []): array
    {
        $query = DB::table('evaluation_breakdowns')
            ->join('evaluations', 'evaluation_breakdowns.evaluation_id', '=', 'evaluations.id')
            ->where('evaluation_breakdowns.dimension_type', 'competency');

        if (! empty($filters['preparation_profile_id'])) {
            $query->where('evaluations.preparation_profile_id', $filters['preparation_profile_id']);
        }
        if (! empty($filters['from_date'])) {
            $query->whereDate('evaluations.evaluated_at', '>=', $filters['from_date']);
        }
        if (! empty($filters['to_date'])) {
            $query->whereDate('evaluations.evaluated_at', '<=', $filters['to_date']);
        }

        $records = $query
            ->select(
                'evaluation_breakdowns.dimension_id as competency_id',
                DB::raw('MAX(evaluation_breakdowns.dimension_name_snapshot) as name'),
                DB::raw('COALESCE(SUM(evaluation_breakdowns.total_questions), 0) as total_questions'),
                DB::raw('COALESCE(SUM(evaluation_breakdowns.correct_answers), 0) as correct_answers'),
                DB::raw('COUNT(DISTINCT evaluations.user_id) as distinct_students_count'),
                DB::raw('COUNT(DISTINCT evaluations.id) as evaluations_count'),
                DB::raw('COALESCE(AVG(evaluation_breakdowns.percentage), 0) as avg_percentage')
            )
            ->groupBy('evaluation_breakdowns.dimension_id')
            ->get();

        $items = [];
        $needsReinforcement = [];

        foreach ($records as $r) {
            $totalQ = (int) $r->total_questions;
            $correctA = (int) $r->correct_answers;
            $incorrectA = max(0, $totalQ - $correctA);
            $accuracy = $totalQ > 0 ? round(($correctA / $totalQ) * 100, 2) : 0.0;
            $avgScore = round((float) $r->avg_percentage, 2);

            $data = [
                'competency_id' => (int) $r->competency_id,
                'name' => $r->name,
                'total_questions' => $totalQ,
                'correct_answers' => $correctA,
                'incorrect_answers' => $incorrectA,
                'accuracy_percentage' => $accuracy,
                'distinct_students_count' => (int) $r->distinct_students_count,
                'evaluations_count' => (int) $r->evaluations_count,
                'average_score' => $avgScore,
            ];

            $items[] = $data;

            if ($accuracy < 60.0 && $totalQ > 0) {
                $needsReinforcement[] = $data;
            }
        }

        // Top performing (desc) and lowest performing (asc)
        $highestPerforming = $items;
        usort($highestPerforming, static fn (array $a, array $b): int => $b['accuracy_percentage'] <=> $a['accuracy_percentage']);

        $lowestPerforming = $items;
        usort($lowestPerforming, static fn (array $a, array $b): int => $a['accuracy_percentage'] <=> $b['accuracy_percentage']);
        usort($needsReinforcement, static fn (array $a, array $b): int => $a['accuracy_percentage'] <=> $b['accuracy_percentage']);

        return [
            'total_competencies_evaluated' => count($items),
            'competencies' => $items,
            'highest_performing' => array_slice($highestPerforming, 0, 5),
            'lowest_performing' => array_slice($lowestPerforming, 0, 5),
            'areas_needing_reinforcement' => $needsReinforcement,
        ];
    }

    /**
     * Get consolidated administrative report by topics.
     *
     * @param  array{preparation_profile_id?: int|null, from_date?: string|null, to_date?: string|null}  $filters
     * @return array<string, mixed>
     */
    public function getAdminTopicsReport(array $filters = []): array
    {
        $query = DB::table('evaluation_breakdowns')
            ->join('evaluations', 'evaluation_breakdowns.evaluation_id', '=', 'evaluations.id')
            ->where('evaluation_breakdowns.dimension_type', 'topic');

        if (! empty($filters['preparation_profile_id'])) {
            $query->where('evaluations.preparation_profile_id', $filters['preparation_profile_id']);
        }
        if (! empty($filters['from_date'])) {
            $query->whereDate('evaluations.evaluated_at', '>=', $filters['from_date']);
        }
        if (! empty($filters['to_date'])) {
            $query->whereDate('evaluations.evaluated_at', '<=', $filters['to_date']);
        }

        $records = $query
            ->select(
                'evaluation_breakdowns.dimension_id as topic_id',
                DB::raw('MAX(evaluation_breakdowns.dimension_name_snapshot) as name'),
                DB::raw('COALESCE(SUM(evaluation_breakdowns.total_questions), 0) as total_questions'),
                DB::raw('COALESCE(SUM(evaluation_breakdowns.correct_answers), 0) as correct_answers'),
                DB::raw('COUNT(DISTINCT evaluations.user_id) as distinct_students_count'),
                DB::raw('COUNT(DISTINCT evaluations.id) as evaluations_count'),
                DB::raw('COALESCE(AVG(evaluation_breakdowns.percentage), 0) as avg_percentage')
            )
            ->groupBy('evaluation_breakdowns.dimension_id')
            ->get();

        $items = [];
        $needsReinforcement = [];

        foreach ($records as $r) {
            $totalQ = (int) $r->total_questions;
            $correctA = (int) $r->correct_answers;
            $incorrectA = max(0, $totalQ - $correctA);
            $accuracy = $totalQ > 0 ? round(($correctA / $totalQ) * 100, 2) : 0.0;
            $avgScore = round((float) $r->avg_percentage, 2);

            $data = [
                'topic_id' => (int) $r->topic_id,
                'name' => $r->name,
                'total_questions' => $totalQ,
                'correct_answers' => $correctA,
                'incorrect_answers' => $incorrectA,
                'accuracy_percentage' => $accuracy,
                'distinct_students_count' => (int) $r->distinct_students_count,
                'evaluations_count' => (int) $r->evaluations_count,
                'average_score' => $avgScore,
            ];

            $items[] = $data;

            if ($accuracy < 60.0 && $totalQ > 0) {
                $needsReinforcement[] = $data;
            }
        }

        $highestPerforming = $items;
        usort($highestPerforming, static fn (array $a, array $b): int => $b['accuracy_percentage'] <=> $a['accuracy_percentage']);

        $lowestPerforming = $items;
        usort($lowestPerforming, static fn (array $a, array $b): int => $a['accuracy_percentage'] <=> $b['accuracy_percentage']);
        usort($needsReinforcement, static fn (array $a, array $b): int => $a['accuracy_percentage'] <=> $b['accuracy_percentage']);

        return [
            'total_topics_evaluated' => count($items),
            'topics' => $items,
            'highest_performing' => array_slice($highestPerforming, 0, 5),
            'lowest_performing' => array_slice($lowestPerforming, 0, 5),
            'areas_needing_reinforcement' => $needsReinforcement,
        ];
    }

    /**
     * Get paginated student activity report for administrators.
     *
     * @param  array{preparation_profile_id?: int|null, search?: string|null, per_page?: mixed}  $filters
     * @return LengthAwarePaginator<int, mixed>
     */
    public function getAdminStudentsReport(array $filters = []): LengthAwarePaginator
    {
        $query = User::query()
            ->whereHas('roles', static fn ($q) => $q->where('code', 'STUDENT'))
            ->select('id', 'name', 'email', 'is_active', 'created_at')
            ->with([
                'userPreparationProfiles' => static fn ($q) => $q->where('is_active_context', true)->with('preparationProfile:id,code,name'),
            ]);

        if (! empty($filters['preparation_profile_id'])) {
            $query->whereHas('userPreparationProfiles', static function ($q) use ($filters): void {
                $q->where('preparation_profile_id', $filters['preparation_profile_id']);
            });
        }

        if (! empty($filters['search'])) {
            $term = '%'.strtolower((string) $filters['search']).'%';
            $query->where(static function ($q) use ($term): void {
                $q->whereRaw('LOWER(name) LIKE ?', [$term])
                    ->orWhereRaw('LOWER(email) LIKE ?', [$term]);
            });
        }

        $perPage = is_numeric($filters['per_page'] ?? null) ? (int) $filters['per_page'] : 15;
        $paginator = $query->orderBy('name')->paginate(max(1, min(100, $perPage)));

        // Attach academic stats for each student
        $userIds = $paginator->getCollection()->pluck('id')->all();

        $evalStats = DB::table('evaluations')
            ->whereIn('user_id', $userIds)
            ->select(
                'user_id',
                DB::raw('COUNT(*) as total_evaluations'),
                DB::raw('COALESCE(SUM(CASE WHEN attempt_type = \'practice\' THEN 1 ELSE 0 END), 0) as completed_practices'),
                DB::raw('COALESCE(SUM(CASE WHEN attempt_type = \'simulation\' THEN 1 ELSE 0 END), 0) as completed_simulations'),
                DB::raw('COALESCE(SUM(total_questions), 0) as total_questions'),
                DB::raw('COALESCE(SUM(correct_answers), 0) as correct_answers'),
                DB::raw('COALESCE(AVG(score), 0) as avg_score'),
                DB::raw('MAX(evaluated_at) as last_eval_at')
            )
            ->groupBy('user_id')
            ->get()
            ->keyBy('user_id');

        $lastAttemptStats = DB::table('attempts')
            ->whereIn('user_id', $userIds)
            ->select('user_id', DB::raw('MAX(updated_at) as last_attempt_at'))
            ->groupBy('user_id')
            ->get()
            ->keyBy('user_id');

        $items = $paginator->getCollection()->map(static function (User $student) use ($evalStats, $lastAttemptStats): array {
            $activeEnrollment = $student->userPreparationProfiles->first();
            $activeProfile = $activeEnrollment?->preparationProfile;

            $stats = $evalStats->get($student->id);
            $attemptStats = $lastAttemptStats->get($student->id);

            $lastEval = $stats?->last_eval_at;
            $lastAtt = $attemptStats?->last_attempt_at;
            $lastActivity = $lastEval && (! $lastAtt || $lastEval > $lastAtt) ? $lastEval : $lastAtt;

            $totalQ = (int) ($stats?->total_questions ?? 0);
            $correctA = (int) ($stats?->correct_answers ?? 0);
            $accuracy = $totalQ > 0 ? round(($correctA / $totalQ) * 100, 2) : 0.0;

            return [
                'id' => $student->id,
                'name' => $student->name,
                'email' => $student->email,
                'is_active' => (bool) $student->is_active,
                'active_profile' => $activeProfile ? [
                    'id' => $activeProfile->id,
                    'code' => $activeProfile->code,
                    'name' => $activeProfile->name,
                ] : null,
                'completed_practices' => (int) ($stats?->completed_practices ?? 0),
                'completed_simulations' => (int) ($stats?->completed_simulations ?? 0),
                'total_evaluations' => (int) ($stats?->total_evaluations ?? 0),
                'average_score' => round((float) ($stats?->avg_score ?? 0), 2),
                'accuracy_percentage' => $accuracy,
                'last_activity_at' => $lastActivity ? (string) $lastActivity : null,
            ];
        });

        return $paginator->setCollection($items);
    }

    /**
     * Get platform recent academic activity timeline and trends for administrators.
     *
     * @param  array{preparation_profile_id?: int|null, attempt_type?: string|null, from_date?: string|null, to_date?: string|null, per_page?: mixed}  $filters
     * @return array<string, mixed>
     */
    public function getAdminActivityReport(array $filters = []): array
    {
        $query = Evaluation::query()
            ->with(['user:id,name,email', 'preparationProfile:id,code,name', 'attempt.simulation:id,title'])
            ->orderByDesc('evaluated_at');

        if (! empty($filters['preparation_profile_id'])) {
            $query->where('preparation_profile_id', $filters['preparation_profile_id']);
        }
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
        $paginator = $query->paginate(max(1, min(100, $perPage)));

        $timeline = $paginator->getCollection()->map(static function (Evaluation $eval): array {
            return [
                'id' => $eval->id,
                'student' => [
                    'id' => $eval->user?->id,
                    'name' => $eval->user?->name,
                    'email' => $eval->user?->email,
                ],
                'preparation_profile' => [
                    'id' => $eval->preparationProfile?->id,
                    'code' => $eval->preparationProfile?->code,
                    'name' => $eval->preparationProfile?->name,
                ],
                'attempt_id' => $eval->attempt_id,
                'attempt_type' => $eval->attempt_type,
                'simulation_title' => $eval->attempt?->simulation?->title,
                'total_questions' => (int) $eval->total_questions,
                'correct_answers' => (int) $eval->correct_answers,
                'score' => (float) $eval->score,
                'percentage' => (float) $eval->percentage,
                'passed' => $eval->passed,
                'evaluated_at' => $eval->evaluated_at?->toISOString(),
            ];
        });

        // Daily activity trend in the last 14 days
        $fourteenDaysAgo = Carbon::now()->subDays(14)->startOfDay();
        $dailyStats = DB::table('evaluations')
            ->where('evaluated_at', '>=', $fourteenDaysAgo)
            ->select(
                DB::raw('DATE(evaluated_at) as eval_date'),
                DB::raw('COUNT(*) as evaluations_count'),
                DB::raw('COALESCE(SUM(CASE WHEN attempt_type = \'practice\' THEN 1 ELSE 0 END), 0) as practice_count'),
                DB::raw('COALESCE(SUM(CASE WHEN attempt_type = \'simulation\' THEN 1 ELSE 0 END), 0) as simulation_count')
            )
            ->groupBy(DB::raw('DATE(evaluated_at)'))
            ->orderBy(DB::raw('DATE(evaluated_at)'))
            ->get();

        return [
            'recent_trend_14_days' => $dailyStats,
            'paginator' => $paginator->setCollection($timeline),
        ];
    }
}
