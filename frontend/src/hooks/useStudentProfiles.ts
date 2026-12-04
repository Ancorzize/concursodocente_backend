import { useCallback, useEffect, useState } from 'react'
import apiClient from '../services/api'
import { normalizePaginatedResponse } from '../utils/apiResponse'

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
  enrollment?: {
    id: number
    status: 'active' | 'archived'
    is_active_context: boolean
    created_at?: string
    updated_at?: string
  } | null
}

export function useStudentProfiles() {
  const [profiles, setProfiles] = useState<StudentProfileItem[]>([])
  const [activeProfile, setActiveProfile] = useState<StudentProfileItem | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchProfiles = useCallback(async () => {
    try {
      setLoading(true)
      setError(null)
      const res = await apiClient.get<{
        status: string
        data: StudentProfileItem[]
        meta?: { active_profile_id: number | null }
      }>('/v1/me/preparation-profiles')

      const items = normalizePaginatedResponse<StudentProfileItem>(res.data).items
      setProfiles(items)

      const active = items.find((p) => p.is_active_context) ?? null
      setActiveProfile(active)
    } catch (err: any) {
      setError(
        err.response?.data?.message ??
          'No fue posible consultar tus perfiles de preparación.'
      )
    } finally {
      setLoading(false)
    }
  }, [])

  const setActive = useCallback(
    async (profileId: number) => {
      try {
        await apiClient.patch(`/v1/me/preparation-profiles/${profileId}/active`)
        await fetchProfiles()
        return true
      } catch (err: any) {
        throw new Error(
          err.response?.data?.message ??
            'Error al seleccionar el perfil de preparación activo.'
        )
      }
    },
    [fetchProfiles]
  )

  const enroll = useCallback(
    async (profileId: number, setAsActive = false) => {
      try {
        await apiClient.post('/v1/me/preparation-profiles', {
          preparation_profile_id: profileId,
          set_as_active: setAsActive,
        })
        await fetchProfiles()
        return true
      } catch (err: any) {
        throw new Error(
          err.response?.data?.message ??
            'Error al inscribirte en el perfil de preparación.'
        )
      }
    },
    [fetchProfiles]
  )

  const archive = useCallback(
    async (profileId: number) => {
      try {
        await apiClient.post(`/v1/me/preparation-profiles/${profileId}/archive`)
        await fetchProfiles()
        return true
      } catch (err: any) {
        throw new Error(
          err.response?.data?.message ??
            'Error al archivar la inscripción al perfil.'
        )
      }
    },
    [fetchProfiles]
  )

  useEffect(() => {
    void fetchProfiles()
  }, [fetchProfiles])

  return {
    profiles,
    activeProfile,
    loading,
    error,
    refreshProfiles: fetchProfiles,
    setActiveProfile: setActive,
    enrollProfile: enroll,
    archiveProfile: archive,
  }
}
