import apiClient from '../../../services/api'
import {
  normalizeItemResponse,
  normalizePaginatedResponse,
} from '../../../utils/apiResponse'
import type {
  Question,
  QuestionFilters,
  QuestionsResponse,
  StoreQuestionInput,
  UpdateQuestionInput,
} from '../types/questions.types'

export const questionService = {
  /**
   * List questions with pagination and curricular filters.
   */
  async getQuestions(filters?: QuestionFilters): Promise<QuestionsResponse> {
    const res = await apiClient.get('/v1/admin/questions', {
      params: filters,
    })
    return normalizePaginatedResponse<Question>(res.data)
  },

  /**
   * Retrieve a specific question with options, profiles, contexts and sources.
   */
  async getQuestion(id: number): Promise<Question> {
    const res = await apiClient.get(`/v1/admin/questions/${id}`)
    return normalizeItemResponse<Question>(res.data)
  },

  /**
   * Create a new question.
   */
  async createQuestion(input: StoreQuestionInput): Promise<Question> {
    const res = await apiClient.post('/v1/admin/questions', input)
    return normalizeItemResponse<Question>(res.data)
  },

  /**
   * Update an existing question.
   * If statement, explanation or options change, the backend automatically increments version.
   */
  async updateQuestion(id: number, input: UpdateQuestionInput): Promise<Question> {
    const res = await apiClient.put(`/v1/admin/questions/${id}`, input)
    return normalizeItemResponse<Question>(res.data)
  },

  /**
   * Activate a question.
   */
  async activateQuestion(id: number): Promise<Question> {
    const res = await apiClient.post(`/v1/admin/questions/${id}/activate`)
    return normalizeItemResponse<Question>(res.data)
  },

  /**
   * Deactivate a question.
   */
  async deactivateQuestion(id: number): Promise<Question> {
    const res = await apiClient.post(`/v1/admin/questions/${id}/deactivate`)
    return normalizeItemResponse<Question>(res.data)
  },

  /**
   * Soft-delete a question.
   */
  async deleteQuestion(id: number): Promise<void> {
    await apiClient.delete(`/v1/admin/questions/${id}`)
  },
}
