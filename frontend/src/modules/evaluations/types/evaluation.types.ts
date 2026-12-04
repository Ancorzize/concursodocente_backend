import type {
  EvaluationBreakdown,
  PaginationMeta,
} from '../../practice/types/practice.types'

export type { EvaluationBreakdown, PaginationMeta }

export interface StudentEvaluationItem {
  id: number
  attempt_id: number
  attempt_type: 'practice' | 'simulation'
  evaluation_mode: 'practice_summary' | 'simulation_full' | string
  simulation?: {
    id: number
    title: string
    time_limit_minutes: number | null
  } | null
  total_questions: number
  correct_answers: number
  incorrect_answers: number
  unanswered_count: number
  score: number
  percentage: number
  passed?: boolean | null
  started_at: string | null
  finished_at: string | null
  time_spent_seconds: number | null
  evaluated_at: string | null
  breakdowns?: EvaluationBreakdown[]
}

export interface EvaluationFilters {
  attempt_type?: 'practice' | 'simulation'
  from_date?: string
  to_date?: string
  page?: number
  per_page?: number
}

export interface PaginatedEvaluationsResponse {
  items: StudentEvaluationItem[]
  meta: PaginationMeta
}
