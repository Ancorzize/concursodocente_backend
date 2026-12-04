import type {
  OfficialSource,
  PaginationMeta,
  PreparationProfile,
  Topic,
} from '../../academic/types/academic.types'

export type ContentType = 'official_reference' | 'study_guide' | 'summary' | 'example'

export type ContentScopeType = 'common' | 'specific'

export interface ContentAttachment {
  id: number
  title: string
  file_name: string
  mime_type: string
  size_bytes: number
  created_at?: string
}

export interface Content {
  id: number
  topic_id: number
  title: string
  slug: string
  content_type: ContentType
  scope_type: ContentScopeType
  body_markdown: string
  official_source_id: number | null
  is_published: boolean
  display_order: number
  topic?: Topic
  official_source?: OfficialSource
  preparation_profiles?: PreparationProfile[]
  attachments?: ContentAttachment[]
  created_at?: string
  updated_at?: string
}

export interface CreateContentInput {
  topic_id: number
  title: string
  slug?: string | null
  content_type: ContentType
  scope_type: ContentScopeType
  body_markdown: string
  official_source_id?: number | null
  is_published?: boolean
  display_order?: number
  preparation_profile_ids?: number[]
}

export type UpdateContentInput = Partial<CreateContentInput>

export interface ContentFilters {
  topic_id?: number
  preparation_profile_id?: number
  content_type?: ContentType
  scope_type?: ContentScopeType
  is_published?: boolean
  search?: string
  page?: number
  per_page?: number
}

export interface ContentsResponse {
  items: Content[]
  meta?: PaginationMeta
}
