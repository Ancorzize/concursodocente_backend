import apiClient from '../../../services/api'
import {
  normalizeItemResponse,
  normalizePaginatedResponse,
} from '../../../utils/apiResponse'
import type {
  Evaluation,
  PaginatedSimulationAttemptsResponse,
  PaginatedSimulationsResponse,
  SaveSimulationAnswerInput,
  Simulation,
  SimulationAttempt,
  SimulationProgress,
  SimulationQuestion,
} from '../types/simulation.types'

export const simulationService = {
  /**
   * List active simulations available for the student's active preparation profile.
   */
  async getAvailableSimulations(
    params?: { per_page?: number; page?: number }
  ): Promise<PaginatedSimulationsResponse> {
    const res = await apiClient.get('/v1/me/simulations', {
      params,
    })

    const normalized = normalizePaginatedResponse<Simulation>(res.data)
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
   * Get detail of a specific available simulation.
   */
  async getSimulationDetail(simulationId: number): Promise<Simulation> {
    const res = await apiClient.get(`/v1/me/simulations/${simulationId}`)
    return normalizeItemResponse<Simulation>(res.data)
  },

  /**
   * List student's past formal simulation attempts.
   */
  async listAttempts(filters?: {
    status?: string
    per_page?: number
    page?: number
  }): Promise<PaginatedSimulationAttemptsResponse> {
    const res = await apiClient.get('/v1/me/simulations/attempts', {
      params: filters,
    })

    const normalized = normalizePaginatedResponse<SimulationAttempt>(res.data)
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
   * Start a new formal simulation attempt.
   */
  async startSimulation(simulationId: number): Promise<SimulationAttempt> {
    const res = await apiClient.post('/v1/me/simulations/attempts', {
      simulation_id: simulationId,
    })
    return normalizeItemResponse<SimulationAttempt>(res.data)
  },

  /**
   * Get detail of a specific simulation attempt.
   */
  async getAttempt(attemptId: number): Promise<SimulationAttempt> {
    const res = await apiClient.get(`/v1/me/simulations/attempts/${attemptId}`)
    return normalizeItemResponse<SimulationAttempt>(res.data)
  },

  /**
   * List all questions in a simulation attempt snapshot.
   */
  async getQuestions(attemptId: number): Promise<SimulationQuestion[]> {
    const res = await apiClient.get(`/v1/me/simulations/attempts/${attemptId}/questions`)
    const normalized = normalizePaginatedResponse<SimulationQuestion>(res.data)
    return normalized.items
  },

  /**
   * Get a specific question inside an attempt.
   */
  async getQuestion(attemptId: number, questionId: number): Promise<SimulationQuestion> {
    const res = await apiClient.get(
      `/v1/me/simulations/attempts/${attemptId}/questions/${questionId}`
    )
    return normalizeItemResponse<SimulationQuestion>(res.data)
  },

  /**
   * Save an answer, enforcing server-side time expiration.
   */
  async saveAnswer(
    attemptId: number,
    input: SaveSimulationAnswerInput
  ): Promise<SimulationQuestion> {
    const res = await apiClient.post(
      `/v1/me/simulations/attempts/${attemptId}/answers`,
      input
    )
    return normalizeItemResponse<SimulationQuestion>(res.data)
  },

  /**
   * Get simulation progress metrics and time remaining.
   */
  async getProgress(attemptId: number): Promise<SimulationProgress> {
    const res = await apiClient.get(
      `/v1/me/simulations/attempts/${attemptId}/progress`
    )
    return normalizeItemResponse<SimulationProgress>(res.data)
  },

  /**
   * Finish simulation attempt and generate formal evaluation.
   */
  async finishSimulation(attemptId: number): Promise<Evaluation> {
    const res = await apiClient.post(
      `/v1/me/simulations/attempts/${attemptId}/finish`
    )
    return normalizeItemResponse<Evaluation>(res.data)
  },

  /**
   * Get evaluation of a completed simulation.
   */
  async getEvaluation(attemptId: number): Promise<Evaluation> {
    const res = await apiClient.get(
      `/v1/me/simulations/attempts/${attemptId}/evaluation`
    )
    return normalizeItemResponse<Evaluation>(res.data)
  },
}
