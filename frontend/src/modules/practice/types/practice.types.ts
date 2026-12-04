export type AttemptStatus = 'in_progress' | 'completed' | 'abandoned'

export interface AttemptOption {
  id: number
  label: string
  option_text: string
  is_correct?: boolean
}

export interface QuestionDimensionSnapshot {
  id: number
  name: string
  code?: string | null
}

export interface AttemptQuestion {
  question_id: number
  question_version: number
  statement: string
  options: AttemptOption[]
  competency?: QuestionDimensionSnapshot | null
  topic?: QuestionDimensionSnapshot | null
  selected_option_id: number | null
  selected_option?: {
    id: number
    label: string
    option_text: string
  } | null
  is_answered: boolean
  answered_at?: string | null
  is_correct?: boolean | null
  explanation?: string | null
  correct_option_id?: number | null
  correct_option_label?: string | null
}

export interface EvaluationBreakdown {
  id: number
  dimension_type: 'competency' | 'topic' | 'evaluative_component' | string
  dimension_id: number
  dimension_name: string
  total_questions: number
  correct_answers: number
  percentage: number
}

export interface Evaluation {
  id: number
  attempt_id: number
  attempt_type: string
  evaluation_mode: string
  total_questions: number
  correct_answers: number
  incorrect_answers: number
  unanswered_count: number
  score: number
  percentage: number
  passed?: boolean | null
  rules_snapshot?: Record<string, unknown> | null
  evaluated_at: string | null
  breakdowns?: EvaluationBreakdown[]
}

export interface Attempt {
  id: number
  preparation_profile_id: number
  attempt_type: 'practice' | 'simulation'
  simulation_id: number | null
  status: AttemptStatus
  started_at: string | null
  finished_at: string | null
  time_limit_seconds: number | null
  time_remaining_seconds: number | null
  is_expired: boolean
  practice_filters?: {
    competency_id?: number
    topic_id?: number
    difficulty?: string
    limit?: number
  } | null
  total_questions?: number | null
  answered_count?: number | null
  evaluation?: Evaluation | null
  created_at: string | null
}

export interface StartPracticeInput {
  competency_id?: number
  topic_id?: number
  difficulty?: string
  limit?: number
}

export interface SaveAnswerInput {
  question_id: number
  selected_option_id: number
}

export interface AttemptProgress {
  total_questions: number
  answered_count: number
  unanswered_count: number
  percentage: number
}

export interface PracticeHistoryFilters {
  status?: AttemptStatus
  per_page?: number
  page?: number
}

export interface PaginationMeta {
  current_page: number
  per_page: number
  total: number
  last_page: number
}

export interface PaginatedAttemptsResponse {
  items: Attempt[]
  meta: PaginationMeta
}
