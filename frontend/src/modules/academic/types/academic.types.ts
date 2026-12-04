export interface SelectionProcess {
  id: number
  code: string
  name: string
  issuing_entity: string
  year: number
  description: string | null
  schedule_summary: string | null
  status: string
  is_active: boolean
  created_at?: string
  updated_at?: string
}

export interface CreateSelectionProcessInput {
  code: string
  name: string
  issuing_entity: string
  year: number
  description?: string | null
  schedule_summary?: string | null
  status: string
  is_active?: boolean
}

export type UpdateSelectionProcessInput = Partial<CreateSelectionProcessInput>

export interface TeachingPosition {
  id: number
  selection_process_id: number
  opec_code: string
  title: string
  education_level: string
  knowledge_area: string
  education_requirements: string | null
  experience_requirements: string | null
  functions_summary: string | null
  is_active: boolean
  selection_process?: SelectionProcess
  created_at?: string
  updated_at?: string
}

export interface CreateTeachingPositionInput {
  selection_process_id: number
  opec_code: string
  title: string
  education_level: string
  knowledge_area: string
  education_requirements?: string | null
  experience_requirements?: string | null
  functions_summary?: string | null
  is_active?: boolean
}

export type UpdateTeachingPositionInput = Partial<CreateTeachingPositionInput>

export type DocumentType =
  | 'agreement'
  | 'technical_annex'
  | 'addendum'
  | 'amendment'
  | 'orientation_guide'
  | 'curricular_reference'

export interface OfficialSource {
  id: number
  title: string
  document_type: DocumentType
  issuing_entity: string
  document_number: string | null
  document_year: number | null
  reference_url: string | null
  published_at: string | null
  version_label: string
  created_at?: string
  updated_at?: string
}

export interface CreateOfficialSourceInput {
  title: string
  document_type: DocumentType
  issuing_entity: string
  document_number?: string | null
  document_year?: number | null
  reference_url?: string | null
  published_at?: string | null
  version_label: string
}

export type UpdateOfficialSourceInput = Partial<CreateOfficialSourceInput>

export type ScopeStatus = 'active' | 'superseded' | 'revoked'

export interface OfficialSourceScope {
  id: number
  official_source_id: number
  selection_process_id: number
  teaching_position_id: number | null
  status: ScopeStatus
  effective_from: string
  effective_until: string | null
  superseded_by_source_id: number | null
  notes: string | null
  official_source?: OfficialSource
  selection_process?: SelectionProcess
  teaching_position?: TeachingPosition
  superseded_by_source?: OfficialSource
  created_at?: string
  updated_at?: string
}

export interface AssignScopeInput {
  official_source_id: number
  selection_process_id: number
  teaching_position_id?: number | null
  effective_from: string
  effective_until?: string | null
  notes?: string | null
}

export interface UpdateScopeDatesInput {
  effective_from?: string
  effective_until?: string | null
  notes?: string | null
}

export interface SupersedeScopeInput {
  new_official_source_id: number
  effective_from: string
  effective_until?: string | null
  previous_effective_until?: string | null
  notes?: string | null
  previous_notes?: string | null
}

export interface RevokeScopeInput {
  effective_until: string
  notes?: string | null
}

export interface AssessmentTest {
  id: number
  selection_process_id: number
  code: string
  name: string
  test_type: string
  weight: number
  minimum_passing_score: number | null
  is_eliminatory: boolean
  is_active: boolean
}

export interface TeachingPositionTest {
  id: number
  teaching_position_id: number
  assessment_test_id: number
  weight: number
  minimum_passing_score: number | null
  is_eliminatory: boolean
  is_active: boolean
  assessment_test?: AssessmentTest
}

export interface AssessmentComponent {
  id: number
  assessment_test_id?: number
  code: string
  name: string
  weight?: number
  scope_type?: string
  is_active: boolean
}

// ==========================================
// COMPETENCIAS (COMPETENCIES)
// ==========================================

export type CompetencyScopeType =
  | 'common'
  | 'pedagogical_shared'
  | 'disciplinary_specific'

export interface Competency {
  id: number
  code: string
  name: string
  description: string | null
  scope_type: CompetencyScopeType
  official_source_id: number | null
  is_active: boolean
  official_source?: OfficialSource
  created_at?: string
  updated_at?: string
}

export interface CreateCompetencyInput {
  code: string
  name: string
  description?: string | null
  scope_type: CompetencyScopeType
  official_source_id?: number | null
  is_active?: boolean
}

export type UpdateCompetencyInput = Partial<CreateCompetencyInput>

// ==========================================
// TEMAS (TOPICS)
// ==========================================

export interface Topic {
  id: number
  competency_id: number
  parent_id: number | null
  depth: number
  code: string
  name: string
  description: string | null
  display_order: number
  official_source_id: number | null
  is_active: boolean
  profile_display_order?: number
  competency?: Competency
  parent?: Topic | null
  children?: Topic[]
  official_source?: OfficialSource
  created_at?: string
  updated_at?: string
}

export interface CreateTopicInput {
  competency_id: number
  parent_id?: number | null
  code: string
  name: string
  description?: string | null
  display_order?: number
  official_source_id?: number | null
  is_active?: boolean
}

export type UpdateTopicInput = Partial<CreateTopicInput>

export interface MoveTopicInput {
  parent_id: number | null
  display_order?: number | null
}

// ==========================================
// PERFILES DE PREPARACIÓN (PREPARATION PROFILES)
// ==========================================

export interface PreparationProfile {
  id: number
  code: string
  name: string
  knowledge_area: string
  education_level: string
  description: string | null
  is_active: boolean
  teaching_positions?: TeachingPosition[]
  assessment_components?: AssessmentComponent[]
  competencies?: Competency[]
  topics?: Topic[]
  created_at?: string
  updated_at?: string
}

export interface CreatePreparationProfileInput {
  code: string
  name: string
  knowledge_area: string
  education_level: string
  description?: string | null
  is_active?: boolean
}

export type UpdatePreparationProfileInput = Partial<CreatePreparationProfileInput>

export interface PaginationMeta {
  current_page: number
  per_page: number
  total: number
  last_page: number
}
