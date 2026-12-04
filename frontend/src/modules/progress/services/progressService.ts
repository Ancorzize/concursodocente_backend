import apiClient from '../../../services/api'
import {
  normalizeItemResponse,
  normalizePaginatedResponse,
} from '../../../utils/apiResponse'
import type {
  EvaluationFilters,
  PaginatedEvaluationsResponse,
  StudentEvaluationItem,
} from '../../evaluations/types/evaluation.types'
import type {
  ProgressCompetenciesResponse,
  ProgressOverviewResponse,
  ProgressRecommendationsResponse,
  ProgressTopicsResponse,
} from '../types/progress.types'

export const progressService = {
  /**
   * Get general academic progress indicators for the active preparation profile.
   */
  async getOverview(): Promise<ProgressOverviewResponse> {
    const res = await apiClient.get('/v1/me/progress/overview')
    return normalizeItemResponse<ProgressOverviewResponse>(res.data)
  },

  /**
   * Get academic progress grouped by competencies for the active profile.
   */
  async getCompetencies(): Promise<ProgressCompetenciesResponse> {
    const res = await apiClient.get('/v1/me/progress/competencies')
    return normalizeItemResponse<ProgressCompetenciesResponse>(res.data)
  },

  /**
   * Get academic progress grouped by topics for the active profile.
   */
  async getTopics(): Promise<ProgressTopicsResponse> {
    const res = await apiClient.get('/v1/me/progress/topics')
    return normalizeItemResponse<ProgressTopicsResponse>(res.data)
  },

  /**
   * Get chronological history of evaluations for the active profile.
   */
  async getHistory(filters?: EvaluationFilters): Promise<PaginatedEvaluationsResponse> {
    const res = await apiClient.get('/v1/me/progress/history', {
      params: filters,
    })

    const normalized = normalizePaginatedResponse<StudentEvaluationItem>(res.data)
    return {
      items: normalized.items,
      meta: normalized.meta ?? {
        current_page: 1,
        per_page: 15,
        total: normalized.items.length,
        last_page: 1,
      },
    }
  },

  /**
   * Get academic recommendations (critical areas, unpracticed topics, strengths).
   */
  async getRecommendations(): Promise<ProgressRecommendationsResponse> {
    const res = await apiClient.get('/v1/me/progress/recommendations')
    return normalizeItemResponse<ProgressRecommendationsResponse>(res.data)
  },
}
