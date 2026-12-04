import apiClient from '../../../services/api'
import {
  normalizeItemResponse,
  normalizePaginatedResponse,
} from '../../../utils/apiResponse'
import type {
  Content,
  ContentFilters,
  ContentsResponse,
  CreateContentInput,
  UpdateContentInput,
} from '../types/contents.types'

export const contentService = {
  /**
   * List contents with pagination and filters.
   */
  async getContents(filters?: ContentFilters): Promise<ContentsResponse> {
    const res = await apiClient.get('/v1/admin/contents', {
      params: filters,
    })
    return normalizePaginatedResponse<Content>(res.data)
  },

  /**
   * Retrieve a specific content with topic, official source, preparation profiles and attachments.
   */
  async getContent(id: number): Promise<Content> {
    const res = await apiClient.get(`/v1/admin/contents/${id}`)
    return normalizeItemResponse<Content>(res.data)
  },

  /**
   * Create a new content.
   */
  async createContent(input: CreateContentInput): Promise<Content> {
    const res = await apiClient.post('/v1/admin/contents', input)
    return normalizeItemResponse<Content>(res.data)
  },

  /**
   * Update an existing content.
   */
  async updateContent(id: number, input: UpdateContentInput): Promise<Content> {
    const res = await apiClient.put(`/v1/admin/contents/${id}`, input)
    return normalizeItemResponse<Content>(res.data)
  },

  /**
   * Publish a content item.
   */
  async publishContent(id: number): Promise<Content> {
    const res = await apiClient.post(`/v1/admin/contents/${id}/publish`)
    return normalizeItemResponse<Content>(res.data)
  },

  /**
   * Deactivate (unpublish) a content item.
   */
  async deactivateContent(id: number): Promise<Content> {
    const res = await apiClient.post(`/v1/admin/contents/${id}/deactivate`)
    return normalizeItemResponse<Content>(res.data)
  },

  /**
   * Soft delete a content item.
   */
  async deleteContent(id: number): Promise<void> {
    await apiClient.delete(`/v1/admin/contents/${id}`)
  },
}
