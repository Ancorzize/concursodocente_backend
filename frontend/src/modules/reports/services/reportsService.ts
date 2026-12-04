import apiClient from '../../../services/api'
import {
  normalizeItemResponse,
  normalizePaginatedResponse,
} from '../../../utils/apiResponse'
import type {
  PaginationMeta,
  StudentReportFilters,
  StudentReportHistoryResponse,
  StudentReportOverviewResponse,
  StudentReportPerformanceResponse,
} from '../types/reports.types'

export const reportsService = {
  /**
   * Get individual academic overview report for the student's active profile.
   */
  async getStudentOverview(): Promise<StudentReportOverviewResponse> {
    const res = await apiClient.get('/v1/me/reports/overview')
    return normalizeItemResponse<StudentReportOverviewResponse>(res.data)
  },

  /**
   * Get student performance report grouped by competencies and topics.
   */
  async getStudentPerformance(): Promise<StudentReportPerformanceResponse> {
    const res = await apiClient.get('/v1/me/reports/performance')
    return normalizeItemResponse<StudentReportPerformanceResponse>(res.data)
  },

  /**
   * Get historical evolution and comparison between evaluations for the active profile.
   */
  async getStudentHistory(filters?: StudentReportFilters): Promise<{
    data: StudentReportHistoryResponse
    meta: PaginationMeta
  }> {
    const res = await apiClient.get('/v1/me/reports/history', {
      params: filters,
    })

    const payload = normalizeItemResponse<StudentReportHistoryResponse>(res.data)
    const normalizedMeta = normalizePaginatedResponse(res.data).meta

    return {
      data: payload,
      meta: res.data?.meta ?? normalizedMeta ?? {
        current_page: 1,
        per_page: 15,
        total: payload?.history?.length ?? 0,
        last_page: 1,
      },
    }
  },
}
