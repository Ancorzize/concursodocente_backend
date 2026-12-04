import apiClient from '../../../services/api'
import {
  normalizeItemResponse,
  normalizePaginatedResponse,
} from '../../../utils/apiResponse'
import type { Content } from '../../contents/types/contents.types'
import type {
  StudentCompetenciesProgress,
  StudentContentFilters,
  StudentContentsResponse,
  StudentProfileItem,
  StudentProfilesMeta,
  StudentTopicsProgress,
} from '../types/student.types'

export const studentService = {
  /**
   * List preparation profiles for the authenticated student (both enrolled and available).
   */
  async getProfiles(enrolledOnly = false): Promise<{
    items: StudentProfileItem[]
    meta?: StudentProfilesMeta
  }> {
    const res = await apiClient.get('/v1/me/preparation-profiles', {
      params: enrolledOnly ? { enrolled_only: true } : undefined,
    })
    const normalized = normalizePaginatedResponse<StudentProfileItem>(res.data)
    return {
      items: normalized.items,
      meta: res.data?.meta,
    }
  },

  /**
   * Enroll the authenticated student in a preparation profile.
   */
  async enrollProfile(
    profileId: number,
    setAsActive = false
  ): Promise<any> {
    const res = await apiClient.post('/v1/me/preparation-profiles', {
      preparation_profile_id: profileId,
      set_as_active: setAsActive,
    })
    return normalizeItemResponse<any>(res.data)
  },

  /**
   * Switch the active preparation profile context.
   */
  async setActiveProfile(profileId: number): Promise<any> {
    const res = await apiClient.patch(
      `/v1/me/preparation-profiles/${profileId}/active`
    )
    return normalizeItemResponse<any>(res.data)
  },

  /**
   * Archive an enrolled profile.
   */
  async archiveProfile(profileId: number): Promise<any> {
    const res = await apiClient.post(
      `/v1/me/preparation-profiles/${profileId}/archive`
    )
    return normalizeItemResponse<any>(res.data)
  },

  /**
   * List published contents corresponding to the active preparation profile.
   */
  async getContents(filters?: StudentContentFilters): Promise<StudentContentsResponse> {
    const res = await apiClient.get('/v1/me/contents', {
      params: filters,
    })
    const normalized = normalizePaginatedResponse<Content>(res.data)
    return {
      items: normalized.items,
      meta: res.data?.meta,
    }
  },

  /**
   * Retrieve a specific published content belonging to the active profile.
   */
  async getContent(id: number): Promise<Content> {
    const res = await apiClient.get(`/v1/me/contents/${id}`)
    return normalizeItemResponse<Content>(res.data)
  },

  /**
   * Get academic progress and catalog of competencies for the active profile.
   */
  async getCompetenciesProgress(): Promise<StudentCompetenciesProgress> {
    const res = await apiClient.get('/v1/me/progress/competencies')
    return normalizeItemResponse<StudentCompetenciesProgress>(res.data)
  },

  /**
   * Get academic progress and catalog of topics for the active profile.
   */
  async getTopicsProgress(): Promise<StudentTopicsProgress> {
    const res = await apiClient.get('/v1/me/progress/topics')
    return normalizeItemResponse<StudentTopicsProgress>(res.data)
  },
}
