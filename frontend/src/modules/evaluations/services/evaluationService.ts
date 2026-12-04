import apiClient from '../../../services/api'
import { normalizePaginatedResponse } from '../../../utils/apiResponse'
import type {
  EvaluationFilters,
  PaginatedEvaluationsResponse,
  StudentEvaluationItem,
} from '../types/evaluation.types'

export const evaluationService = {
  /**
   * List academic evaluation history for the student's active preparation profile.
   */
  async getEvaluationHistory(
    filters?: EvaluationFilters
  ): Promise<PaginatedEvaluationsResponse> {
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
}
