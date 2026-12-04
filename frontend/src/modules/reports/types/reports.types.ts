import type { PaginationMeta } from '../../evaluations/types/evaluation.types'

export type { PaginationMeta }

export interface StudentReportOverviewResponse {
  active_profile: {
    id: number
    code: string
    name: string
    knowledge_area?: string
    education_level?: string
  }
  academic_summary: {
    completed_practices: number
    completed_simulations: number
    total_evaluations: number
    total_questions_evaluated: number
    total_questions_answered: number
    correct_answers: number
    incorrect_answers: number
    unanswered_count: number
    accuracy_percentage: number
    practice_average_score: number
    simulation_average_score: number
    simulations_passed: number
    last_activity_at: string | null
  }
}

export interface DimensionPerformanceItem {
  type: 'competency' | 'topic'
  id: number
  name: string
  total_questions: number
  correct_answers: number
  incorrect_answers: number
  accuracy_percentage: number
  attempts_count: number
  average_score: number
  diagnosis?: string
}

export interface StudentReportPerformanceResponse {
  active_profile: {
    id: number
    code: string
    name: string
  }
  competencies: DimensionPerformanceItem[]
  topics: DimensionPerformanceItem[]
  strengths: DimensionPerformanceItem[]
  areas_to_improve: DimensionPerformanceItem[]
}

export interface ModalityComparison {
  total_evaluations: number
  average_score: number
  initial_score: number
  latest_score: number
  evolution_delta: number
  passed_count?: number
}

export interface StudentReportHistoryItem {
  id: number
  attempt_id: number
  attempt_type: 'practice' | 'simulation'
  evaluation_mode: string
  simulation_title: string | null
  total_questions: number
  correct_answers: number
  incorrect_answers: number
  unanswered_count: number
  score: number
  percentage: number
  passed?: boolean | null
  time_spent_seconds: number | null
  evaluated_at: string | null
}

export interface StudentReportHistoryResponse {
  active_profile: {
    id: number
    code: string
    name: string
  }
  comparison_summary: {
    practice: ModalityComparison | null
    simulation: ModalityComparison | null
  }
  history: StudentReportHistoryItem[]
}

export interface StudentReportFilters {
  attempt_type?: 'practice' | 'simulation'
  from_date?: string
  to_date?: string
  page?: number
  per_page?: number
}
