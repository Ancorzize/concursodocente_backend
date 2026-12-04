import { useState } from 'react'
import { CheckCircle2, GraduationCap, Loader2, X } from 'lucide-react'
import type { StudentProfileItem } from '../../hooks/useStudentProfiles'

interface ProfileSwitcherModalProps {
  isOpen: boolean
  onClose: () => void
  profiles: StudentProfileItem[]
  activeProfile: StudentProfileItem | null
  onSelect: (profileId: number) => Promise<boolean>
}

export function ProfileSwitcherModal({
  isOpen,
  onClose,
  profiles,
  activeProfile,
  onSelect,
}: ProfileSwitcherModalProps) {
  const [submittingId, setSubmittingId] = useState<number | null>(null)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  if (!isOpen) return null

  const handleSelect = async (profileId: number) => {
    if (activeProfile?.id === profileId) {
      onClose()
      return
    }

    try {
      setSubmittingId(profileId)
      setErrorMessage(null)
      await onSelect(profileId)
      onClose()
    } catch (err: any) {
      setErrorMessage(err.message ?? 'Error al cambiar de perfil.')
    } finally {
      setSubmittingId(null)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="relative w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-100 pb-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
              <GraduationCap className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-base font-semibold text-slate-900">
                Perfil de preparación
              </h3>
              <p className="text-xs text-slate-500">
                Selecciona tu perfil de estudio activo
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {errorMessage && (
          <div className="mt-4 rounded-lg bg-red-50 p-3 text-xs font-medium text-red-700">
            {errorMessage}
          </div>
        )}

        <div className="mt-4 space-y-2.5 max-h-80 overflow-y-auto pr-1">
          {profiles.length === 0 ? (
            <div className="py-6 text-center text-sm text-slate-500">
              No hay perfiles disponibles en este momento.
            </div>
          ) : (
            profiles.map((profile) => {
              const isActive = activeProfile?.id === profile.id
              const isSubmitting = submittingId === profile.id

              return (
                <button
                  key={profile.id}
                  type="button"
                  disabled={isSubmitting}
                  onClick={() => void handleSelect(profile.id)}
                  className={`w-full flex items-center justify-between rounded-xl border p-3.5 text-left transition ${
                    isActive
                      ? 'border-indigo-600 bg-indigo-50/50 ring-1 ring-indigo-600'
                      : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50'
                  }`}
                >
                  <div className="pr-3">
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-semibold text-slate-900">
                        {profile.name}
                      </p>
                      {isActive && (
                        <span className="inline-flex items-center rounded-full bg-indigo-100 px-2 py-0.5 text-xs font-medium text-indigo-700">
                          Activo
                        </span>
                      )}
                    </div>
                    <p className="mt-0.5 text-xs text-slate-500">
                      {profile.knowledge_area} · {profile.education_level}
                    </p>
                  </div>

                  <div>
                    {isSubmitting ? (
                      <Loader2 className="h-5 w-5 animate-spin text-indigo-600" />
                    ) : isActive ? (
                      <CheckCircle2 className="h-5 w-5 text-indigo-600" />
                    ) : (
                      <span className="text-xs font-medium text-slate-400 hover:text-slate-600">
                        Seleccionar
                      </span>
                    )}
                  </div>
                </button>
              )
            })
          )}
        </div>

        <div className="mt-5 flex justify-end border-t border-slate-100 pt-3">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Cerrar
          </button>
        </div>
      </div>
    </div>
  )
}
