import type {
  Evaluation,
  EvaluationBreakdown,
  PaginationMeta,
} from '../../practice/types/practice.types'

export type { Evaluation, EvaluationBreakdown, PaginationMeta }

export type AttemptStatus = 'in_progress' | 'completed' | 'abandoned'

export interface SimulationRulesConfig {
  passing_score?: number | null
  minimum_passing_score?: number | null
  passing_percentage?: number | null
  weight_by_component?: Record<string, number> | null
  [key: string]: unknown
}

export interface Simulation {
  id: number
  selection_process_id: number | null
  teaching_position_id: number | null
  preparation_profile_id: number
  assessment_test_id: number | null
  title: string
  description: string | null
  time_limit_minutes: number | null
  total_questions: number
  rules_config: SimulationRulesConfig | null
  is_active: boolean
  selection_process?: {
    id: number
    name: string
  } | null
  teaching_position?: {
    id: number
    name: string
    code?: string
  } | null
  preparation_profile?: {
    id: number
    name: string
    code?: string
  } | null
  assessment_test?: {
    id: number
    name: string
  } | null
  created_at?: string
  updated_at?: string
}

export interface SimulationOption {
  id: number
  label: string
  option_text: string
  is_correct?: boolean
}

export interface SimulationQuestion {
  question_id: number
  question_version: number
  statement: string
  options: SimulationOption[]
  competency?: {
    id: number
    name: string
    code?: string | null
  } | null
  topic?: {
    id: number
    name: string
    code?: string | null
  } | null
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

export interface SimulationAttempt {
  id: number
  preparation_profile_id: number
  attempt_type: 'simulation'
  simulation_id: number
  status: AttemptStatus
  started_at: string | null
  finished_at: string | null
  time_limit_seconds: number | null
  time_remaining_seconds: number | null
  is_expired: boolean
  total_questions?: number | null
  answered_count?: number | null
  simulation?: Simulation | null
  evaluation?: Evaluation | null
  created_at: string | null
}

export interface SimulationProgress {
  total_questions: number
  answered_count: number
  unanswered_count: number
  percentage_completed: number
  time_remaining_seconds: number | null
  is_expired: boolean
  status: string
}

export interface SaveSimulationAnswerInput {
  question_id: number
  selected_option_id: number
}

export interface PaginatedSimulationsResponse {
  items: Simulation[]
  meta: PaginationMeta
}

export interface PaginatedSimulationAttemptsResponse {
  items: SimulationAttempt[]
  meta: PaginationMeta
}
