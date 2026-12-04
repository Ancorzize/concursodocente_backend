import React, { useEffect, useState } from 'react'
import {
  GraduationCap,
  CheckCircle2,
  AlertCircle,
  Archive,
  ArrowRight,
  BookOpen,
  Layers,
  Sparkles,
  RefreshCw,
  FolderTree,
  Award,
} from 'lucide-react'
import { useStudentProfiles, type StudentProfileItem } from '../../../hooks/useStudentProfiles'
import { studentService } from '../services/studentService'
import type {
  StudentCompetencyItem,
  StudentTopicItem,
} from '../types/student.types'

export const StudentProfilesPage: React.FC = () => {
  const {
    profiles,
    activeProfile,
    loading: profilesLoading,
    error: profilesError,
    setActiveProfile,
    enrollProfile,
    archiveProfile,
    refreshProfiles,
  } = useStudentProfiles()

  const [competencies, setCompetencies] = useState<StudentCompetencyItem[]>([])
  const [topics, setTopics] = useState<StudentTopicItem[]>([])
  const [curriculumLoading, setCurriculumLoading] = useState(false)

  const [actionLoadingId, setActionLoadingId] = useState<number | null>(null)
  const [feedbackSuccess, setFeedbackSuccess] = useState<string | null>(null)
  const [feedbackError, setFeedbackError] = useState<string | null>(null)

  // Modal para confirmar archivado
  const [profileToArchive, setProfileToArchive] = useState<StudentProfileItem | null>(null)

  // Cargar competencias y temas del perfil activo
  useEffect(() => {
    if (!activeProfile) {
      setCompetencies([])
      setTopics([])
      return
    }

    const loadCurriculum = async () => {
      try {
        setCurriculumLoading(true)
        const [compRes, topRes] = await Promise.all([
          studentService.getCompetenciesProgress(),
          studentService.getTopicsProgress(),
        ])
        setCompetencies(compRes.competencies ?? [])
        setTopics(topRes.topics ?? [])
      } catch {
        // Si el estudiante no tiene progreso registrado, las listas quedan vacías
      } finally {
        setCurriculumLoading(false)
      }
    }

    void loadCurriculum()
  }, [activeProfile?.id])

  // Cambiar perfil activo
  const handleSwitchActive = async (profileId: number) => {
    try {
      setActionLoadingId(profileId)
      setFeedbackError(null)
      await setActiveProfile(profileId)
      setFeedbackSuccess('Perfil de preparación seleccionado como activo.')
    } catch (err: unknown) {
      const e = err as { message?: string }
      setFeedbackError(e.message || 'Error al cambiar el perfil activo.')
    } finally {
      setActionLoadingId(null)
    }
  }

  // Inscribirse en un perfil disponible
  const handleEnroll = async (profileId: number, setAsActive = true) => {
    try {
      setActionLoadingId(profileId)
      setFeedbackError(null)
      await enrollProfile(profileId, setAsActive)
      setFeedbackSuccess(
        setAsActive
          ? 'Inscripción realizada exitosamente y perfil establecido como activo.'
          : 'Inscripción realizada correctamente.'
      )
    } catch (err: unknown) {
      const e = err as { message?: string }
      setFeedbackError(e.message || 'Error al inscribirse en el perfil.')
    } finally {
      setActionLoadingId(null)
    }
  }

  // Archivar perfil
  const handleConfirmArchive = async () => {
    if (!profileToArchive) return

    try {
      setActionLoadingId(profileToArchive.id)
      setFeedbackError(null)
      await archiveProfile(profileToArchive.id)
      setFeedbackSuccess(`Perfil "${profileToArchive.name}" archivado correctamente.`)
      setProfileToArchive(null)
    } catch (err: unknown) {
      const e = err as { message?: string }
      setFeedbackError(e.message || 'Error al archivar el perfil.')
    } finally {
      setActionLoadingId(null)
    }
  }

  const enrolledProfiles = profiles.filter((p) => p.is_enrolled)
  const availableProfiles = profiles.filter((p) => !p.is_enrolled)

  return (
    <div className="space-y-8 max-w-6xl mx-auto">
      {/* Encabezado */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-xs">
        <div>
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-indigo-50 text-indigo-600 rounded-xl">
              <GraduationCap className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-slate-900">Mi Perfil de Preparación</h1>
              <p className="text-sm text-slate-500">
                Selecciona tu especialidad activa, inscríbete en nuevos perfiles y explora el currículo oficial.
              </p>
            </div>
          </div>
        </div>

        <button
          onClick={() => void refreshProfiles()}
          className="inline-flex items-center gap-2 px-3 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl transition self-start sm:self-center"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Actualizar</span>
        </button>
      </div>

      {/* Alertas */}
      {(feedbackError || profilesError) && (
        <div className="p-4 bg-red-50 border-l-4 border-red-500 rounded-xl flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
          <div className="flex-1 text-sm text-red-700">{feedbackError || profilesError}</div>
          <button onClick={() => setFeedbackError(null)} className="text-red-400 hover:text-red-600 font-bold">
            ×
          </button>
        </div>
      )}

      {feedbackSuccess && (
        <div className="p-4 bg-emerald-50 border-l-4 border-emerald-500 rounded-xl flex items-start gap-3">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
          <div className="flex-1 text-sm text-emerald-700">{feedbackSuccess}</div>
          <button onClick={() => setFeedbackSuccess(null)} className="text-emerald-400 hover:text-emerald-600 font-bold">
            ×
          </button>
        </div>
      )}

      {/* CONTEXTO ACTIVO DE PREPARACIÓN */}
      <div className="bg-gradient-to-br from-indigo-900 via-indigo-800 to-slate-900 text-white rounded-3xl p-6 sm:p-8 shadow-xl relative overflow-hidden">
        <div className="absolute right-0 top-0 translate-x-8 -translate-y-8 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-500 text-white shadow-xs">
              <CheckCircle2 className="w-3.5 h-3.5" />
              Perfil Activo de Estudio
            </span>
            {activeProfile && (
              <span className="font-mono text-xs px-2.5 py-1 rounded-full bg-white/10 text-indigo-200 border border-white/10">
                {activeProfile.code}
              </span>
            )}
          </div>

          {activeProfile ? (
            <div className="space-y-3">
              <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                {activeProfile.name}
              </h2>

              <p className="text-sm text-indigo-100 max-w-2xl leading-relaxed">
                {activeProfile.description ||
                  'Especialidad configurada para orientar tus simulacros, guías teóricas y evaluaciones en el Concurso Docente.'}
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-2 text-xs text-indigo-200">
                <div className="flex items-center gap-1.5 bg-white/10 px-3 py-1.5 rounded-lg">
                  <Layers className="w-4 h-4 text-indigo-300" />
                  <span>Área: <strong>{activeProfile.knowledge_area}</strong></span>
                </div>
                <div className="flex items-center gap-1.5 bg-white/10 px-3 py-1.5 rounded-lg">
                  <GraduationCap className="w-4 h-4 text-indigo-300" />
                  <span>Nivel: <strong>{activeProfile.education_level}</strong></span>
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-3 py-4">
              <h2 className="text-2xl font-bold text-amber-200">
                No tienes un perfil de preparación activo
              </h2>
              <p className="text-sm text-indigo-100 max-w-xl">
                Para acceder al material de estudio, prácticas libres y simulacros, debes seleccionar o inscribirte en un perfil de preparación a continuación.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* DETALLE CURRICULAR DEL PERFIL ACTIVO (Competencias y Temas) */}
      {activeProfile && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-5">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-indigo-600" />
                <span>Estructura Curricular del Perfil Activo</span>
              </h3>
              <p className="text-xs text-slate-500">
                Competencias y temas evaluados oficialmente en este perfil.
              </p>
            </div>
          </div>

          {curriculumLoading ? (
            <div className="py-8 text-center text-slate-400 text-sm">
              <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-indigo-600 mx-auto mb-2"></div>
              Cargando competencias y temario curricular...
            </div>
          ) : competencies.length === 0 ? (
            <div className="p-6 bg-slate-50 rounded-xl text-center text-slate-400 text-xs">
              No hay competencias o temas asignados todavía a este perfil.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {competencies.map((comp) => {
                const compTopics = topics.filter((t) => t.competency_id === comp.competency_id)
                return (
                  <div
                    key={comp.competency_id}
                    className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 space-y-3"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        {comp.code && (
                          <span className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-indigo-50 text-indigo-700 font-bold border border-indigo-100 mb-1 inline-block">
                            {comp.code}
                          </span>
                        )}
                        <h4 className="text-sm font-bold text-slate-900">{comp.name}</h4>
                      </div>
                      <span className="text-[11px] text-slate-400 font-medium">
                        {compTopics.length} temas
                      </span>
                    </div>

                    {/* Temas de la competencia */}
                    <div className="space-y-1.5 max-h-36 overflow-y-auto pr-1">
                      {compTopics.map((top) => (
                        <div
                          key={top.topic_id}
                          className="flex items-center gap-2 text-xs text-slate-600 bg-white p-2 rounded-lg border border-slate-100"
                        >
                          <FolderTree className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                          <span className="font-mono text-[10px] text-slate-400">
                            {top.code ? `[${top.code}]` : ''}
                          </span>
                          <span className="truncate flex-1">{top.name}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      )}

      {/* SECCIÓN 1: MIS PERFILES INSCRITOS */}
      <div className="space-y-4">
        <div>
          <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <Award className="w-5 h-5 text-indigo-600" />
            <span>Mis Perfiles de Preparación Inscritos ({enrolledProfiles.length})</span>
          </h3>
          <p className="text-xs text-slate-500">
            Perfiles donde te encuentras vinculado. Puedes alternar libremente cuál es tu perfil activo.
          </p>
        </div>

        {profilesLoading ? (
          <div className="p-8 text-center text-slate-400 text-sm">
            Cargando tus perfiles inscritos...
          </div>
        ) : enrolledProfiles.length === 0 ? (
          <div className="p-8 bg-white border border-slate-200 rounded-2xl text-center text-slate-400">
            <p className="font-medium text-slate-600">Aún no estás inscrito en ningún perfil</p>
            <p className="text-xs mt-1">Explora el catálogo disponible a continuación para iniciar.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {enrolledProfiles.map((p) => {
              const isActive = p.is_active_context
              const isArchived = p.enrollment_status === 'archived'
              const isLoading = actionLoadingId === p.id

              return (
                <div
                  key={p.id}
                  className={`p-5 rounded-2xl border transition bg-white flex flex-col justify-between gap-4 ${
                    isActive
                      ? 'border-indigo-600 ring-2 ring-indigo-500/20 shadow-md'
                      : 'border-slate-200 hover:border-slate-300 shadow-xs'
                  }`}
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-xs font-bold text-slate-500">
                        {p.code}
                      </span>
                      {isActive ? (
                        <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-600 bg-emerald-50 px-2.5 py-0.5 rounded-full">
                          <CheckCircle2 className="w-3.5 h-3.5" /> Perfil Activo
                        </span>
                      ) : isArchived ? (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-400 bg-slate-100 px-2.5 py-0.5 rounded-full">
                          <Archive className="w-3.5 h-3.5" /> Archivado
                        </span>
                      ) : (
                        <span className="text-xs text-indigo-600 font-semibold bg-indigo-50 px-2 py-0.5 rounded-full">
                          Inscrito
                        </span>
                      )}
                    </div>

                    <h4 className="text-base font-bold text-slate-900">{p.name}</h4>
                    <p className="text-xs text-slate-500 line-clamp-2">
                      {p.description || 'Sin descripción detallada.'}
                    </p>

                    <div className="flex flex-wrap items-center gap-2 pt-1 text-[11px] text-slate-500">
                      <span className="px-2 py-0.5 bg-slate-100 rounded-md">
                        {p.knowledge_area}
                      </span>
                      <span className="px-2 py-0.5 bg-slate-100 rounded-md">
                        {p.education_level}
                      </span>
                    </div>
                  </div>

                  {/* Acciones del perfil */}
                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                    {!isActive ? (
                      <button
                        type="button"
                        disabled={isLoading}
                        onClick={() => void handleSwitchActive(p.id)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl transition shadow-xs disabled:opacity-50"
                      >
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>{isLoading ? 'Activando...' : 'Seleccionar como Activo'}</span>
                      </button>
                    ) : (
                      <span className="text-xs font-bold text-emerald-700 flex items-center gap-1">
                        <CheckCircle2 className="w-4 h-4" /> Contexto en uso
                      </span>
                    )}

                    {!isActive && !isArchived && (
                      <button
                        type="button"
                        disabled={isLoading}
                        onClick={() => setProfileToArchive(p)}
                        title="Archivar perfil"
                        className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition text-xs flex items-center gap-1"
                      >
                        <Archive className="w-3.5 h-3.5" />
                        <span>Archivar</span>
                      </button>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>

      {/* SECCIÓN 2: CATÁLOGO DE PERFILES DISPONIBLES */}
      {availableProfiles.length > 0 && (
        <div className="space-y-4 pt-4 border-t border-slate-200">
          <div>
            <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-indigo-600" />
              <span>Otros Perfiles Disponibles para Inscripción ({availableProfiles.length})</span>
            </h3>
            <p className="text-xs text-slate-500">
              Explora e inscríbete en especialidades docentes adicionales ofertadas en el concurso.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {availableProfiles.map((p) => {
              const isLoading = actionLoadingId === p.id
              return (
                <div
                  key={p.id}
                  className="p-5 rounded-2xl border border-slate-200 bg-white hover:border-indigo-200 hover:shadow-xs transition flex flex-col justify-between gap-4"
                >
                  <div className="space-y-2">
                    <span className="font-mono text-xs font-bold text-slate-400">
                      {p.code}
                    </span>
                    <h4 className="text-base font-bold text-slate-900">{p.name}</h4>
                    <p className="text-xs text-slate-500 line-clamp-2">{p.description}</p>
                    <div className="flex flex-wrap items-center gap-2 pt-1 text-[11px] text-slate-500">
                      <span className="px-2 py-0.5 bg-slate-100 rounded-md">
                        {p.knowledge_area}
                      </span>
                      <span className="px-2 py-0.5 bg-slate-100 rounded-md">
                        {p.education_level}
                      </span>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-slate-100 flex items-center justify-end">
                    <button
                      type="button"
                      disabled={isLoading}
                      onClick={() => void handleEnroll(p.id, true)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 rounded-xl transition disabled:opacity-50"
                    >
                      <span>{isLoading ? 'Inscribiendo...' : 'Inscribirme y Activar'}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* Modal de Confirmación de Archivado */}
      {profileToArchive && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl max-w-md w-full overflow-hidden border border-slate-200 p-6 text-center space-y-4">
            <div className="w-12 h-12 bg-slate-100 text-slate-600 rounded-full flex items-center justify-center mx-auto">
              <Archive className="w-6 h-6" />
            </div>

            <h3 className="text-lg font-bold text-slate-900">¿Archivar Perfil de Preparación?</h3>

            <p className="text-sm text-slate-500 leading-relaxed">
              El perfil{' '}
              <strong className="text-slate-800 font-semibold">"{profileToArchive.name}"</strong>{' '}
              se marcará como archivado. Tu historial y evaluaciones se mantendrán a salvo y podrás reactivarlo en cualquier momento.
            </p>

            <div className="pt-2 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setProfileToArchive(null)}
                className="px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 rounded-xl transition"
              >
                Cancelar
              </button>
              <button
                type="button"
                disabled={Boolean(actionLoadingId)}
                onClick={handleConfirmArchive}
                className="px-4 py-2 text-sm font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-xl transition shadow-xs disabled:opacity-50"
              >
                {actionLoadingId ? 'Archivando...' : 'Sí, Archivar'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
