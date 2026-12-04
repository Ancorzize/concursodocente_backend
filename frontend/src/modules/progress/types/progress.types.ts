import type {
  EvaluationBreakdown,
  PaginationMeta,
  StudentEvaluationItem,
} from '../../evaluations/types/evaluation.types'

export type { EvaluationBreakdown, PaginationMeta, StudentEvaluationItem }

export type PerformanceLevel =
  | 'not_started'
  | 'needs_reinforcement'
  | 'in_progress'
  | 'mastered'

export interface ProfileContextInfo {
  id: number
  code: string
  name: string
  knowledge_area?: string
  education_level?: string
}

export interface ProgressOverviewResponse {
  active_profile: ProfileContextInfo
  attempts_summary: {
    total_attempts: number
    completed_practice_attempts: number
    completed_simulation_attempts: number
    in_progress_attempts: number
    abandoned_attempts: number
  }
  questions_summary: {
    total_questions_evaluated: number
    total_questions_answered: number
    correct_answers_count: number
    incorrect_answers_count: number
    unanswered_count: number
    accuracy_percentage: number
  }
  evaluations_summary: {
    total_evaluations: number
    overall_average_score: number
    practice: {
      evaluations_count: number
      average_score: number
    }
    simulation: {
      evaluations_count: number
      average_score: number
      passed_count: number
    }
  }
  last_activity_at: string | null
}

export interface ProgressCompetencyItem {
  competency_id: number
  code: string | null
  name: string
  is_assigned_to_profile: boolean
  total_questions: number
  correct_answers: number
  incorrect_answers: number
  accuracy_percentage: number
  attempts_count: number
  average_score: number
  performance_level: PerformanceLevel
}

export interface ProgressCompetenciesResponse {
  active_profile: ProfileContextInfo
  summary: {
    total_competencies: number
    evaluated_competencies: number
    pending_competencies: number
  }
  competencies: ProgressCompetencyItem[]
}

export interface ProgressTopicItem {
  topic_id: number
  code: string | null
  name: string
  depth: number
  parent_id: number | null
  competency?: {
    id: number
    code: string | null
    name: string
  } | null
  is_assigned_to_profile: boolean
  total_questions: number
  correct_answers: number
  incorrect_answers: number
  accuracy_percentage: number
  attempts_count: number
  average_score: number
  performance_level: PerformanceLevel
}

export interface ProgressTopicsResponse {
  active_profile: ProfileContextInfo
  summary: {
    total_topics: number
    evaluated_topics: number
    pending_topics: number
  }
  topics: ProgressTopicItem[]
}

export interface CriticalAreaItem {
  type: 'competency' | 'topic'
  id: number
  code: string | null
  name: string
  accuracy_percentage: number
  total_questions: number
  correct_answers: number
  competency_name?: string | null
  recommendation: string
}

export interface UnpracticedTopicItem {
  type: 'topic'
  id: number
  code: string | null
  name: string
  depth: number
  competency_name?: string | null
  recommendation: string
}

export interface StrengthItem {
  type: 'competency' | 'topic'
  id: number
  code: string | null
  name: string
  accuracy_percentage: number
  total_questions: number
  competency_name?: string | null
  recommendation: string
}

export interface ProgressRecommendationsResponse {
  active_profile: ProfileContextInfo
  summary: {
    total_competencies_in_profile: number
    evaluated_competencies_count: number
    total_topics_in_profile: number
    evaluated_topics_count: number
    unpracticed_topics_count: number
    critical_areas_count: number
    strengths_count: number
  }
  critical_areas: CriticalAreaItem[]
  unpracticed_topics: UnpracticedTopicItem[]
  strengths: StrengthItem[]
}
