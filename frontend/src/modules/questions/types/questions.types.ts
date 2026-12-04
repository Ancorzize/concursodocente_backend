import type {
  AssessmentComponent,
  Competency,
  OfficialSource,
  PaginationMeta,
  PreparationProfile,
  SelectionProcess,
  TeachingPosition,
  Topic,
} from '../../academic/types/academic.types'

export type QuestionScopeType = 'common' | 'specific'

export interface QuestionOption {
  id?: number
  question_id?: number
  label: string
  option_text: string
  is_correct: boolean
  display_order: number
  is_active?: boolean
}

export interface QuestionPreparationProfileItem {
  id?: number
  preparation_profile_id: number
  assessment_component_id?: number | null
  preparation_profile?: PreparationProfile
  assessment_component?: AssessmentComponent
}

export interface QuestionContextItem {
  id?: number
  selection_process_id: number
  teaching_position_id?: number | null
  assessment_component_id?: number | null
  is_active?: boolean
  selection_process?: SelectionProcess
  teaching_position?: TeachingPosition
  assessment_component?: AssessmentComponent
}

export interface QuestionSourceItem {
  question_id?: number
  official_source_id: number
  source_version_snapshot: string
  reference_excerpt?: string | null
  official_source?: OfficialSource
}

export interface Question {
  id: number
  competency_id: number
  topic_id: number
  scope_type: QuestionScopeType
  statement: string
  explanation?: string | null
  difficulty?: string | null
  version: number
  is_active: boolean
  competency?: Competency
  topic?: Topic
  options?: QuestionOption[]
  preparation_profiles?: QuestionPreparationProfileItem[]
  contexts?: QuestionContextItem[]
  sources?: QuestionSourceItem[]
  created_at?: string
  updated_at?: string
}

export interface StoreQuestionInput {
  competency_id: number
  topic_id: number
  scope_type: QuestionScopeType
  statement: string
  explanation?: string | null
  difficulty?: string | null
  is_active?: boolean
  options: Array<{
    label: string
    option_text: string
    is_correct: boolean
    display_order?: number
  }>
  preparation_profiles?: Array<{
    preparation_profile_id: number
    assessment_component_id?: number | null
  }>
  contexts?: Array<{
    selection_process_id: number
    teaching_position_id?: number | null
    assessment_component_id?: number | null
    is_active?: boolean
  }>
  sources?: Array<{
    official_source_id: number
    source_version_snapshot: string
    reference_excerpt?: string | null
  }>
}

export type UpdateQuestionInput = Partial<StoreQuestionInput>

export interface QuestionFilters {
  competency_id?: number
  topic_id?: number
  preparation_profile_id?: number
  selection_process_id?: number
  scope_type?: QuestionScopeType
  difficulty?: string
  is_active?: boolean
  search?: string
  page?: number
  per_page?: number
}

export interface QuestionsResponse {
  items: Question[]
  meta?: PaginationMeta
}
