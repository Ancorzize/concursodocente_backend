import apiClient from '../../../services/api'
import {
  normalizeItemResponse,
  normalizePaginatedResponse,
} from '../../../utils/apiResponse'
import type {
  AssessmentComponent,
  AssignScopeInput,
  Competency,
  CreateCompetencyInput,
  CreateOfficialSourceInput,
  CreatePreparationProfileInput,
  CreateSelectionProcessInput,
  CreateTeachingPositionInput,
  CreateTopicInput,
  MoveTopicInput,
  OfficialSource,
  OfficialSourceScope,
  PaginationMeta,
  PreparationProfile,
  RevokeScopeInput,
  SelectionProcess,
  SupersedeScopeInput,
  TeachingPosition,
  TeachingPositionTest,
  Topic,
  UpdateCompetencyInput,
  UpdateOfficialSourceInput,
  UpdatePreparationProfileInput,
  UpdateScopeDatesInput,
  UpdateSelectionProcessInput,
  UpdateTeachingPositionInput,
  UpdateTopicInput,
} from '../types/academic.types'

export const academicService = {
  // ==========================================
  // CONVOCATORIAS (SELECTION PROCESSES)
  // ==========================================

  async getSelectionProcesses(params?: {
    status?: string
    is_active?: boolean
    year?: number
    per_page?: number
    page?: number
  }): Promise<{ items: SelectionProcess[]; meta?: PaginationMeta }> {
    const res = await apiClient.get('/v1/admin/selection-processes', { params })
    return normalizePaginatedResponse<SelectionProcess>(res.data)
  },

  async getSelectionProcess(id: number): Promise<SelectionProcess> {
    const res = await apiClient.get(`/v1/admin/selection-processes/${id}`)
    return normalizeItemResponse<SelectionProcess>(res.data)
  },

  async createSelectionProcess(input: CreateSelectionProcessInput): Promise<SelectionProcess> {
    const res = await apiClient.post('/v1/admin/selection-processes', input)
    return normalizeItemResponse<SelectionProcess>(res.data)
  },

  async updateSelectionProcess(
    id: number,
    input: UpdateSelectionProcessInput
  ): Promise<SelectionProcess> {
    const res = await apiClient.put(`/v1/admin/selection-processes/${id}`, input)
    return normalizeItemResponse<SelectionProcess>(res.data)
  },

  async toggleSelectionProcessActive(id: number, isActive: boolean): Promise<SelectionProcess> {
    return this.updateSelectionProcess(id, { is_active: isActive })
  },

  // ==========================================
  // EMPLEOS / OPEC (TEACHING POSITIONS)
  // ==========================================

  async getTeachingPositions(params?: {
    selection_process_id?: number
    knowledge_area?: string
    is_active?: boolean
    per_page?: number
    page?: number
  }): Promise<{ items: TeachingPosition[]; meta?: PaginationMeta }> {
    const res = await apiClient.get('/v1/admin/teaching-positions', { params })
    return normalizePaginatedResponse<TeachingPosition>(res.data)
  },

  async getTeachingPosition(id: number): Promise<TeachingPosition> {
    const res = await apiClient.get(`/v1/admin/teaching-positions/${id}`)
    return normalizeItemResponse<TeachingPosition>(res.data)
  },

  async createTeachingPosition(input: CreateTeachingPositionInput): Promise<TeachingPosition> {
    const res = await apiClient.post('/v1/admin/teaching-positions', input)
    return normalizeItemResponse<TeachingPosition>(res.data)
  },

  async updateTeachingPosition(
    id: number,
    input: UpdateTeachingPositionInput
  ): Promise<TeachingPosition> {
    const res = await apiClient.put(`/v1/admin/teaching-positions/${id}`, input)
    return normalizeItemResponse<TeachingPosition>(res.data)
  },

  async toggleTeachingPositionActive(id: number, isActive: boolean): Promise<TeachingPosition> {
    return this.updateTeachingPosition(id, { is_active: isActive })
  },

  async getTeachingPositionTests(positionId: number): Promise<TeachingPositionTest[]> {
    const res = await apiClient.get(`/v1/admin/teaching-positions/${positionId}/tests`)
    const normalized = normalizePaginatedResponse<TeachingPositionTest>(res.data)
    return normalized.items
  },

  // ==========================================
  // FUENTES OFICIALES (OFFICIAL SOURCES)
  // ==========================================

  async getOfficialSources(params?: {
    document_type?: string
    document_year?: number
    per_page?: number
    page?: number
  }): Promise<{ items: OfficialSource[]; meta?: PaginationMeta }> {
    const res = await apiClient.get('/v1/admin/official-sources', { params })
    return normalizePaginatedResponse<OfficialSource>(res.data)
  },

  async getOfficialSource(id: number): Promise<OfficialSource> {
    const res = await apiClient.get(`/v1/admin/official-sources/${id}`)
    return normalizeItemResponse<OfficialSource>(res.data)
  },

  async createOfficialSource(input: CreateOfficialSourceInput): Promise<OfficialSource> {
    const res = await apiClient.post('/v1/admin/official-sources', input)
    return normalizeItemResponse<OfficialSource>(res.data)
  },

  async updateOfficialSource(
    id: number,
    input: UpdateOfficialSourceInput
  ): Promise<OfficialSource> {
    const res = await apiClient.put(`/v1/admin/official-sources/${id}`, input)
    return normalizeItemResponse<OfficialSource>(res.data)
  },

  // ==========================================
  // ALCANCES NORMATIVOS (OFFICIAL SOURCE SCOPES)
  // ==========================================

  async getOfficialSourceScopes(params?: {
    selection_process_id?: number
    teaching_position_id?: number
    official_source_id?: number
    status?: string
    per_page?: number
    page?: number
  }): Promise<{ items: OfficialSourceScope[]; meta?: PaginationMeta }> {
    const res = await apiClient.get('/v1/admin/official-source-scopes', { params })
    return normalizePaginatedResponse<OfficialSourceScope>(res.data)
  },

  async assignScope(input: AssignScopeInput): Promise<OfficialSourceScope> {
    const res = await apiClient.post('/v1/admin/official-source-scopes', input)
    return normalizeItemResponse<OfficialSourceScope>(res.data)
  },

  async updateScopeDates(
    scopeId: number,
    input: UpdateScopeDatesInput
  ): Promise<OfficialSourceScope> {
    const res = await apiClient.patch(`/v1/admin/official-source-scopes/${scopeId}/dates`, input)
    return normalizeItemResponse<OfficialSourceScope>(res.data)
  },

  async supersedeScope(
    scopeId: number,
    input: SupersedeScopeInput
  ): Promise<OfficialSourceScope> {
    const res = await apiClient.post(
      `/v1/admin/official-source-scopes/${scopeId}/supersede`,
      input
    )
    return normalizeItemResponse<OfficialSourceScope>(res.data)
  },

  async revokeScope(scopeId: number, input: RevokeScopeInput): Promise<OfficialSourceScope> {
    const res = await apiClient.post(`/v1/admin/official-source-scopes/${scopeId}/revoke`, input)
    return normalizeItemResponse<OfficialSourceScope>(res.data)
  },

  // ==========================================
  // PERFILES DE PREPARACIÓN (PREPARATION PROFILES)
  // ==========================================

  async getPreparationProfiles(params?: {
    knowledge_area?: string
    education_level?: string
    is_active?: boolean
    per_page?: number
    page?: number
  }): Promise<{ items: PreparationProfile[]; meta?: PaginationMeta }> {
    const res = await apiClient.get('/v1/admin/preparation-profiles', { params })
    return normalizePaginatedResponse<PreparationProfile>(res.data)
  },

  async getPreparationProfile(id: number): Promise<PreparationProfile> {
    const res = await apiClient.get(`/v1/admin/preparation-profiles/${id}`)
    return normalizeItemResponse<PreparationProfile>(res.data)
  },

  async createPreparationProfile(
    input: CreatePreparationProfileInput
  ): Promise<PreparationProfile> {
    const res = await apiClient.post('/v1/admin/preparation-profiles', input)
    return normalizeItemResponse<PreparationProfile>(res.data)
  },

  async updatePreparationProfile(
    id: number,
    input: UpdatePreparationProfileInput
  ): Promise<PreparationProfile> {
    const res = await apiClient.put(`/v1/admin/preparation-profiles/${id}`, input)
    return normalizeItemResponse<PreparationProfile>(res.data)
  },

  async togglePreparationProfileActive(
    id: number,
    isActive: boolean
  ): Promise<PreparationProfile> {
    return this.updatePreparationProfile(id, { is_active: isActive })
  },

  async syncProfilePositions(
    profileId: number,
    teachingPositionIds: number[]
  ): Promise<PreparationProfile> {
    const res = await apiClient.post(
      `/v1/admin/preparation-profiles/${profileId}/positions`,
      { teaching_position_ids: teachingPositionIds }
    )
    return normalizeItemResponse<PreparationProfile>(res.data)
  },

  async syncProfileComponents(
    profileId: number,
    assessmentComponentIds: number[]
  ): Promise<PreparationProfile> {
    const res = await apiClient.post(
      `/v1/admin/preparation-profiles/${profileId}/components`,
      { assessment_component_ids: assessmentComponentIds }
    )
    return normalizeItemResponse<PreparationProfile>(res.data)
  },

  async syncProfileCompetencies(
    profileId: number,
    competencyIds: number[]
  ): Promise<PreparationProfile> {
    const res = await apiClient.post(
      `/v1/admin/preparation-profiles/${profileId}/competencies`,
      { competency_ids: competencyIds }
    )
    return normalizeItemResponse<PreparationProfile>(res.data)
  },

  async syncProfileTopics(
    profileId: number,
    topicAssignments: Array<{ topic_id: number; display_order?: number }>
  ): Promise<PreparationProfile> {
    const res = await apiClient.post(
      `/v1/admin/preparation-profiles/${profileId}/topics`,
      { topic_assignments: topicAssignments }
    )
    return normalizeItemResponse<PreparationProfile>(res.data)
  },

  // ==========================================
  // COMPETENCIAS (COMPETENCIES)
  // ==========================================

  async getCompetencies(params?: {
    scope_type?: string
    is_active?: boolean
    per_page?: number
    page?: number
  }): Promise<{ items: Competency[]; meta?: PaginationMeta }> {
    const res = await apiClient.get('/v1/admin/competencies', { params })
    return normalizePaginatedResponse<Competency>(res.data)
  },

  async getCompetency(id: number): Promise<Competency> {
    const res = await apiClient.get(`/v1/admin/competencies/${id}`)
    return normalizeItemResponse<Competency>(res.data)
  },

  async createCompetency(input: CreateCompetencyInput): Promise<Competency> {
    const res = await apiClient.post('/v1/admin/competencies', input)
    return normalizeItemResponse<Competency>(res.data)
  },

  async updateCompetency(id: number, input: UpdateCompetencyInput): Promise<Competency> {
    const res = await apiClient.put(`/v1/admin/competencies/${id}`, input)
    return normalizeItemResponse<Competency>(res.data)
  },

  async deactivateCompetency(id: number): Promise<Competency> {
    const res = await apiClient.post(`/v1/admin/competencies/${id}/deactivate`)
    return normalizeItemResponse<Competency>(res.data)
  },

  // ==========================================
  // TEMAS (TOPICS)
  // ==========================================

  async getTopics(params?: {
    competency_id?: number
    parent_id?: number
    roots_only?: boolean
    depth?: number
    is_active?: boolean
    per_page?: number
    page?: number
  }): Promise<{ items: Topic[]; meta?: PaginationMeta }> {
    const res = await apiClient.get('/v1/admin/topics', { params })
    return normalizePaginatedResponse<Topic>(res.data)
  },

  async getTopic(id: number): Promise<Topic> {
    const res = await apiClient.get(`/v1/admin/topics/${id}`)
    return normalizeItemResponse<Topic>(res.data)
  },

  async createTopic(input: CreateTopicInput): Promise<Topic> {
    const res = await apiClient.post('/v1/admin/topics', input)
    return normalizeItemResponse<Topic>(res.data)
  },

  async updateTopic(id: number, input: UpdateTopicInput): Promise<Topic> {
    const res = await apiClient.put(`/v1/admin/topics/${id}`, input)
    return normalizeItemResponse<Topic>(res.data)
  },

  async moveTopic(id: number, input: MoveTopicInput): Promise<Topic> {
    const res = await apiClient.post(`/v1/admin/topics/${id}/move`, input)
    return normalizeItemResponse<Topic>(res.data)
  },

  async deactivateTopic(id: number): Promise<Topic> {
    const res = await apiClient.post(`/v1/admin/topics/${id}/deactivate`)
    return normalizeItemResponse<Topic>(res.data)
  },

  // ==========================================
  // COMPONENTES EVALUATIVOS (ASSESSMENT COMPONENTS)
  // ==========================================

  async getAssessmentComponents(params?: {
    is_active?: boolean
    per_page?: number
  }): Promise<AssessmentComponent[]> {
    const res = await apiClient.get('/v1/admin/assessment-components', { params })
    const normalized = normalizePaginatedResponse<AssessmentComponent>(res.data)
    return normalized.items
  },
}
