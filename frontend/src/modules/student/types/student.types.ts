import type { Content, ContentType } from '../../contents/types/contents.types'

export interface StudentEnrollment {
  id: number
  status: 'active' | 'archived'
  is_active_context: boolean
  created_at?: string
  updated_at?: string
}

export interface StudentProfileItem {
  id: number
  code: string
  name: string
  knowledge_area: string
  education_level: string
  description?: string | null
  is_active: boolean
  is_enrolled: boolean
  is_active_context: boolean
  enrollment_status?: 'active' | 'archived' | null
  enrollment?: StudentEnrollment | null
}

export interface StudentProfilesMeta {
  total_available: number
  total_enrolled: number
  active_profile_id: number | null
}

export interface StudentProfilesResponse {
  items: StudentProfileItem[]
  meta?: StudentProfilesMeta
}

export interface StudentContentFilters {
  topic_id?: number
  content_type?: ContentType
  search?: string
  page?: number
  per_page?: number
}

export interface StudentContentsResponse {
  items: Content[]
  meta?: {
    active_profile: {
      id: number
      code: string
      name: string
    }
    current_page: number
    per_page: number
    total: number
    last_page: number
  }
}

export interface StudentCompetencyItem {
  competency_id: number
  code: string | null
  name: string
  total_questions_evaluated: number
  correct_answers: number
  incorrect_answers: number
  attempts_count: number
  accuracy_percentage: number
  average_score: number
  status: 'not_started' | 'in_progress' | 'mastered'
}

export interface StudentCompetenciesProgress {
  active_profile: {
    id: number
    code: string
    name: string
    knowledge_area: string
    education_level: string
  }
  total_competencies: number
  evaluated_competencies: number
  competencies: StudentCompetencyItem[]
}

export interface StudentTopicItem {
  topic_id: number
  competency_id: number
  code: string | null
  name: string
  depth: number
  total_questions_evaluated: number
  correct_answers: number
  attempts_count: number
  accuracy_percentage: number
  average_score: number
  status: 'not_started' | 'in_progress' | 'mastered'
}

export interface StudentTopicsProgress {
  active_profile: {
    id: number
    code: string
    name: string
    knowledge_area: string
    education_level: string
  }
  total_topics: number
  evaluated_topics: number
  topics: StudentTopicItem[]
}
