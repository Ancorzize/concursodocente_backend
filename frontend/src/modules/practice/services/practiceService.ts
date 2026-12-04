import apiClient from '../../../services/api'
import {
  normalizeItemResponse,
  normalizePaginatedResponse,
} from '../../../utils/apiResponse'
import type {
  Attempt,
  AttemptProgress,
  AttemptQuestion,
  Evaluation,
  PaginatedAttemptsResponse,
  PracticeHistoryFilters,
  SaveAnswerInput,
  StartPracticeInput,
} from '../types/practice.types'

export const practiceService = {
  /**
   * List paginated practice attempts for the student.
   */
  async listAttempts(filters?: PracticeHistoryFilters): Promise<PaginatedAttemptsResponse> {
    const res = await apiClient.get('/v1/me/practice/attempts', {
      params: filters,
    })

    const normalized = normalizePaginatedResponse<Attempt>(res.data)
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
   * Start a new practice attempt with optional competency, topic, difficulty, and limit.
   */
  async startPractice(payload: StartPracticeInput): Promise<Attempt> {
    const res = await apiClient.post('/v1/me/practice/attempts', payload)
    return normalizeItemResponse<Attempt>(res.data)
  },

  /**
   * Retrieve attempt detail by id.
   */
  async getAttempt(attemptId: number): Promise<Attempt> {
    const res = await apiClient.get(`/v1/me/practice/attempts/${attemptId}`)
    return normalizeItemResponse<Attempt>(res.data)
  },

  /**
   * List all questions (and options snapshots) for an attempt.
   */
  async getQuestions(attemptId: number): Promise<AttemptQuestion[]> {
    const res = await apiClient.get(`/v1/me/practice/attempts/${attemptId}/questions`)
    const normalized = normalizePaginatedResponse<AttemptQuestion>(res.data)
    return normalized.items
  },

  /**
   * Retrieve a specific question inside an attempt.
   */
  async getQuestion(attemptId: number, questionId: number): Promise<AttemptQuestion> {
    const res = await apiClient.get(
      `/v1/me/practice/attempts/${attemptId}/questions/${questionId}`
    )
    return normalizeItemResponse<AttemptQuestion>(res.data)
  },

  /**
   * Save or update an answer for an in-progress attempt.
   */
  async saveAnswer(attemptId: number, input: SaveAnswerInput): Promise<AttemptQuestion> {
    const res = await apiClient.post(
      `/v1/me/practice/attempts/${attemptId}/answers`,
      input
    )
    return normalizeItemResponse<AttemptQuestion>(res.data)
  },

  /**
   * Get current progress metrics for an attempt.
   */
  async getProgress(attemptId: number): Promise<AttemptProgress> {
    const res = await apiClient.get(`/v1/me/practice/attempts/${attemptId}/progress`)
    return normalizeItemResponse<AttemptProgress>(res.data)
  },

  /**
   * Finish practice attempt and generate evaluation summary.
   */
  async finishPractice(attemptId: number): Promise<Evaluation> {
    const res = await apiClient.post(`/v1/me/practice/attempts/${attemptId}/finish`)
    return normalizeItemResponse<Evaluation>(res.data)
  },

  /**
   * Get evaluation summary of a completed attempt.
   */
  async getEvaluation(attemptId: number): Promise<Evaluation> {
    const res = await apiClient.get(`/v1/me/practice/attempts/${attemptId}/evaluation`)
    return normalizeItemResponse<Evaluation>(res.data)
  },
}
