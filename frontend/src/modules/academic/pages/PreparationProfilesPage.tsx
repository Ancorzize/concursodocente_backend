import { useEffect, useState } from 'react'
import {
  AlertCircle,
  Award,
  BookOpen,
  CheckCircle2,
  Edit2,
  FileBadge,
  GraduationCap,
  Layers,
  Loader2,
  Plus,
  RefreshCw,
  Search,
  Settings,
  X,
  XCircle,
} from 'lucide-react'
import { EmptyState } from '../../../components/common/EmptyState'
import { ErrorState } from '../../../components/common/ErrorState'
import { LoadingSpinner } from '../../../components/common/LoadingSpinner'
import { academicService } from '../services/academicService'
import type {
  AssessmentComponent,
  Competency,
  CreatePreparationProfileInput,
  PaginationMeta,
  PreparationProfile,
  TeachingPosition,
  Topic,
} from '../types/academic.types'

export function PreparationProfilesPage() {
  const [profiles, setProfiles] = useState<PreparationProfile[]>([])
  const [meta, setMeta] = useState<PaginationMeta | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Filters
  const [searchTerm, setSearchTerm] = useState('')
  const [knowledgeAreaFilter, setKnowledgeAreaFilter] = useState('')
  const [activeFilter, setActiveFilter] = useState('')
  const [page, setPage] = useState(1)

  // Create / Edit Profile Modal
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [editingProfile, setEditingProfile] = useState<PreparationProfile | null>(null)
  const [formSubmitting, setFormSubmitting] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)
  const [formCode, setFormCode] = useState('')
  const [formName, setFormName] = useState('')
  const [formArea, setFormArea] = useState('')
  const [formLevel, setFormLevel] = useState('Licenciatura / Profesional')
  const [formDesc, setFormDesc] = useState('')
  const [formIsActive, setFormIsActive] = useState(true)

  // Detail & Curricular Sync Modal
  const [selectedProfile, setSelectedProfile] = useState<PreparationProfile | null>(null)
  const [isDetailOpen, setIsDetailOpen] = useState(false)
  const [activeTab, setActiveTab] = useState<'positions' | 'components' | 'competencies' | 'topics'>('positions')
  const [detailLoading, setDetailLoading] = useState(false)

  // Catalogs for relationship syncing
  const [allPositions, setAllPositions] = useState<TeachingPosition[]>([])
  const [allComponents, setAllComponents] = useState<AssessmentComponent[]>([])
  const [allCompetencies, setAllCompetencies] = useState<Competency[]>([])
  const [allTopics, setAllTopics] = useState<Topic[]>([])
  const [syncSubmitting, setSyncSubmitting] = useState(false)
  const [syncMessage, setSyncMessage] = useState<string | null>(null)

  const loadProfiles = async () => {
    try {
      setLoading(true)
      setError(null)
      const res = await academicService.getPreparationProfiles({
        knowledge_area: knowledgeAreaFilter || undefined,
        is_active: activeFilter === 'true' ? true : activeFilter === 'false' ? false : undefined,
        page,
        per_page: 10,
      })
      setProfiles(res.items)
      setMeta(res.meta ?? null)
    } catch (err: any) {
      setError(err.response?.data?.message ?? 'Error al cargar los perfiles de preparación.')
    } finally {
      setLoading(false)
    }
  }

  const loadCatalogs = async () => {
    try {
      const [posRes, compRes, compyRes, topRes] = await Promise.all([
        academicService.getTeachingPositions({ per_page: 100 }),
        academicService.getAssessmentComponents({ per_page: 100 }),
        academicService.getCompetencies({ per_page: 100 }),
        academicService.getTopics({ per_page: 100 }),
      ])
      setAllPositions(posRes.items)
      setAllComponents(compRes ?? [])
      setAllCompetencies(compyRes.items)
      setAllTopics(topRes.items)
    } catch {
      // Ignorar
    }
  }

  useEffect(() => {
    void loadCatalogs()
  }, [])

  useEffect(() => {
    void loadProfiles()
  }, [knowledgeAreaFilter, activeFilter, page])

  const openCreateModal = () => {
    setEditingProfile(null)
    setFormCode('')
    setFormName('')
    setFormArea('')
    setFormLevel('Licenciatura / Profesional')
    setFormDesc('')
    setFormIsActive(true)
    setFormError(null)
    setIsFormOpen(true)
  }

  const openEditModal = (item: PreparationProfile) => {
    setEditingProfile(item)
    setFormCode(item.code)
    setFormName(item.name)
    setFormArea(item.knowledge_area)
    setFormLevel(item.education_level)
    setFormDesc(item.description ?? '')
    setFormIsActive(item.is_active)
    setFormError(null)
    setIsFormOpen(true)
  }

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!formCode.trim() || !formName.trim() || !formArea.trim() || !formLevel.trim()) {
      setFormError('Por favor completa todos los campos requeridos.')
      return
    }

    try {
      setFormSubmitting(true)
      setFormError(null)

      const payload: CreatePreparationProfileInput = {
        code: formCode.trim(),
        name: formName.trim(),
        knowledge_area: formArea.trim(),
        education_level: formLevel.trim(),
        description: formDesc.trim() || null,
        is_active: formIsActive,
      }

      if (editingProfile) {
        await academicService.updatePreparationProfile(editingProfile.id, payload)
      } else {
        await academicService.createPreparationProfile(payload)
      }

      setIsFormOpen(false)
      await loadProfiles()
    } catch (err: any) {
      setFormError(err.response?.data?.message ?? 'Error al guardar el perfil.')
    } finally {
      setFormSubmitting(false)
    }
  }

  const openDetailModal = async (profile: PreparationProfile) => {
    try {
      setDetailLoading(true)
      setIsDetailOpen(true)
      setSyncMessage(null)
      const detailed = await academicService.getPreparationProfile(profile.id)
      setSelectedProfile(detailed)
    } catch (err: any) {
      alert(err.response?.data?.message ?? 'Error al consultar el detalle del perfil.')
    } finally {
      setDetailLoading(false)
    }
  }

  const handleToggleActive = async (profile: PreparationProfile) => {
    const action = profile.is_active ? 'desactivar' : 'activar'
    if (!window.confirm(`¿Estás seguro de que deseas ${action} el perfil "${profile.name}"?`)) {
      return
    }

    try {
      await academicService.togglePreparationProfileActive(profile.id, !profile.is_active)
      await loadProfiles()
    } catch (err: any) {
      alert(err.response?.data?.message ?? `Error al ${action} el perfil.`)
    }
  }

  // Sync Positions
  const handleTogglePosition = async (positionId: number) => {
    if (!selectedProfile) return
    const currentIds = (selectedProfile.teaching_positions ?? []).map((p) => p.id)
    const newIds = currentIds.includes(positionId)
      ? currentIds.filter((id) => id !== positionId)
      : [...currentIds, positionId]

    try {
      setSyncSubmitting(true)
      const updated = await academicService.syncProfilePositions(selectedProfile.id, newIds)
      setSelectedProfile(updated)
      setSyncMessage('Empleos sincronizados correctamente.')
    } catch (err: any) {
      alert(err.response?.data?.message ?? 'Error al sincronizar empleos.')
    } finally {
      setSyncSubmitting(false)
    }
  }

  // Sync Components
  const handleToggleComponent = async (componentId: number) => {
    if (!selectedProfile) return
    const currentIds = (selectedProfile.assessment_components ?? []).map((c) => c.id)
    const newIds = currentIds.includes(componentId)
      ? currentIds.filter((id) => id !== componentId)
      : [...currentIds, componentId]

    try {
      setSyncSubmitting(true)
      const updated = await academicService.syncProfileComponents(selectedProfile.id, newIds)
      setSelectedProfile(updated)
      setSyncMessage('Componentes sincronizados correctamente.')
    } catch (err: any) {
      alert(err.response?.data?.message ?? 'Error al sincronizar componentes.')
    } finally {
      setSyncSubmitting(false)
    }
  }

  // Sync Competencies
  const handleToggleCompetency = async (competencyId: number) => {
    if (!selectedProfile) return
    const currentIds = (selectedProfile.competencies ?? []).map((c) => c.id)
    const newIds = currentIds.includes(competencyId)
      ? currentIds.filter((id) => id !== competencyId)
      : [...currentIds, competencyId]

    try {
      setSyncSubmitting(true)
      const updated = await academicService.syncProfileCompetencies(selectedProfile.id, newIds)
      setSelectedProfile(updated)
      setSyncMessage('Competencias sincronizadas correctamente.')
    } catch (err: any) {
      alert(err.response?.data?.message ?? 'Error al sincronizar competencias.')
    } finally {
      setSyncSubmitting(false)
    }
  }

  // Sync Topics
  const handleToggleTopic = async (topicId: number) => {
    if (!selectedProfile) return
    const currentTopics = selectedProfile.topics ?? []
    const isLinked = currentTopics.some((t) => t.id === topicId)

    const newAssignments = isLinked
      ? currentTopics.filter((t) => t.id !== topicId).map((t, idx) => ({ topic_id: t.id, display_order: idx + 1 }))
      : [...currentTopics.map((t, idx) => ({ topic_id: t.id, display_order: idx + 1 })), { topic_id: topicId, display_order: currentTopics.length + 1 }]

    try {
      setSyncSubmitting(true)
      const updated = await academicService.syncProfileTopics(selectedProfile.id, newAssignments)
      setSelectedProfile(updated)
      setSyncMessage('Temario sincronizado correctamente.')
    } catch (err: any) {
      alert(err.response?.data?.message ?? 'Error al sincronizar temas.')
    } finally {
      setSyncSubmitting(false)
    }
  }

  const filteredProfiles = profiles.filter((p) => {
    if (!searchTerm.trim()) return true
    const term = searchTerm.toLowerCase()
    return (
      p.code.toLowerCase().includes(term) ||
      p.name.toLowerCase().includes(term) ||
      p.knowledge_area.toLowerCase().includes(term)
    )
  })

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-semibold tracking-wider text-slate-500 uppercase">
            Gestión Académica
          </p>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Perfiles de Preparación
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Especialidades docentes, empleos OPEC vinculados y plan de estudios curricular.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-slate-800"
        >
          <Plus className="h-4 w-4" />
          <span>Nuevo perfil</span>
        </button>
      </div>

      {/* Filters Bar */}
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Buscar por código, nombre o área..."
            className="w-full rounded-lg border border-slate-200 bg-slate-50/50 pl-9 pr-3 py-2 text-sm text-slate-800 placeholder-slate-400 focus:border-slate-400 focus:bg-white focus:outline-hidden"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <input
            type="text"
            value={knowledgeAreaFilter}
            onChange={(e) => {
              setKnowledgeAreaFilter(e.target.value)
              setPage(1)
            }}
            placeholder="Filtrar por área..."
            className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 placeholder-slate-400 w-36"
          />

          <select
            value={activeFilter}
            onChange={(e) => {
              setActiveFilter(e.target.value)
              setPage(1)
            }}
            className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700"
          >
            <option value="">Todos</option>
            <option value="true">Activos</option>
            <option value="false">Inactivos</option>
          </select>

          <button
            type="button"
            onClick={loadProfiles}
            title="Refrescar lista"
            className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-100"
          >
            <RefreshCw className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Content State */}
      {loading ? (
        <LoadingSpinner message="Cargando perfiles de preparación..." />
      ) : error ? (
        <ErrorState message={error} onRetry={loadProfiles} />
      ) : filteredProfiles.length === 0 ? (
        <EmptyState
          title="No se encontraron perfiles de preparación"
          description={
            searchTerm || activeFilter
              ? 'No hay perfiles que coincidan con los filtros aplicados.'
              : 'Aún no se han configurado perfiles de preparación docente.'
          }
          icon={GraduationCap}
          action={{
            label: 'Crear primer perfil',
            onClick: openCreateModal,
          }}
        />
      ) : (
        /* Table */
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-slate-600">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-6 py-3.5">Código</th>
                  <th className="px-6 py-3.5">Denominación del perfil</th>
                  <th className="px-6 py-3.5">Área de conocimiento</th>
                  <th className="px-6 py-3.5">Nivel educativo</th>
                  <th className="px-6 py-3.5">Estado</th>
                  <th className="px-6 py-3.5 text-right">Estructura Curricular</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredProfiles.map((p) => (
                  <tr key={p.id} className="transition hover:bg-slate-50/70">
                    <td className="px-6 py-4 font-mono text-xs font-bold text-slate-900">
                      {p.code}
                    </td>
                    <td className="px-6 py-4">
                      <p className="font-semibold text-slate-900">{p.name}</p>
                      {p.description && (
                        <p className="text-xs text-slate-400 line-clamp-1">{p.description}</p>
                      )}
                    </td>
                    <td className="px-6 py-4 text-xs font-medium text-slate-800">
                      {p.knowledge_area}
                    </td>
                    <td className="px-6 py-4 text-xs text-slate-500">
                      {p.education_level}
                    </td>
                    <td className="px-6 py-4">
                      {p.is_active ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-700">
                          <CheckCircle2 className="h-3 w-3" />
                          Activo
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-500">
                          <XCircle className="h-3 w-3" />
                          Inactivo
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => void openDetailModal(p)}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-indigo-700 hover:bg-indigo-50"
                        >
                          <Settings className="h-3.5 w-3.5" />
                          <span>Curriculo</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => openEditModal(p)}
                          title="Editar perfil"
                          className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
                        >
                          <Edit2 className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleToggleActive(p)}
                          title={p.is_active ? 'Desactivar' : 'Activar'}
                          className={`rounded-lg p-1.5 text-xs font-semibold ${
                            p.is_active ? 'text-red-600 hover:bg-red-50' : 'text-emerald-600 hover:bg-emerald-50'
                          }`}
                        >
                          {p.is_active ? 'Desactivar' : 'Activar'}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {meta && meta.last_page > 1 && (
            <div className="flex items-center justify-between border-t border-slate-100 px-6 py-3 text-xs text-slate-500">
              <p>
                Página <span className="font-semibold text-slate-900">{meta.current_page}</span> de{' '}
                <span className="font-semibold text-slate-900">{meta.last_page}</span> (Total:{' '}
                {meta.total} perfiles)
              </p>
              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="rounded-md border border-slate-200 px-2.5 py-1 font-medium disabled:opacity-40"
                >
                  Anterior
                </button>
                <button
                  type="button"
                  disabled={page >= meta.last_page}
                  onClick={() => setPage((p) => p + 1)}
                  className="rounded-md border border-slate-200 px-2.5 py-1 font-medium disabled:opacity-40"
                >
                  Siguiente
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Curricular Management Modal */}
      {isDetailOpen && selectedProfile && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs">
          <div className="relative w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <span className="text-xs font-bold text-indigo-600 uppercase">
                  {selectedProfile.code} · {selectedProfile.knowledge_area}
                </span>
                <h3 className="text-lg font-bold text-slate-900">{selectedProfile.name}</h3>
              </div>
              <button
                type="button"
                onClick={() => setIsDetailOpen(false)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {syncSubmitting && (
              <div className="mt-3 flex items-center gap-2 rounded-lg bg-indigo-50 p-2.5 text-xs text-indigo-700">
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Actualizando estructura curricular en el servidor...</span>
              </div>
            )}

            {!syncSubmitting && syncMessage && (
              <div className="mt-3 flex items-center gap-2 rounded-lg bg-emerald-50 p-2.5 text-xs text-emerald-700">
                <CheckCircle2 className="h-4 w-4" />
                <span>{syncMessage}</span>
              </div>
            )}

            {/* Tabs */}
            <div className="mt-4 flex border-b border-slate-200 gap-2">
              <button
                type="button"
                onClick={() => {
                  setActiveTab('positions')
                  setSyncMessage(null)
                }}
                className={`flex items-center gap-1.5 px-3 py-2 text-xs font-semibold border-b-2 transition ${
                  activeTab === 'positions'
                    ? 'border-indigo-600 text-indigo-600'
                    : 'border-transparent text-slate-500 hover:text-slate-800'
                }`}
              >
                <FileBadge className="h-4 w-4" />
                <span>Empleos OPEC ({(selectedProfile.teaching_positions ?? []).length})</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setActiveTab('components')
                  setSyncMessage(null)
                }}
                className={`flex items-center gap-1.5 px-3 py-2 text-xs font-semibold border-b-2 transition ${
                  activeTab === 'components'
                    ? 'border-indigo-600 text-indigo-600'
                    : 'border-transparent text-slate-500 hover:text-slate-800'
                }`}
              >
                <Layers className="h-4 w-4" />
                <span>Componentes ({(selectedProfile.assessment_components ?? []).length})</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setActiveTab('competencies')
                  setSyncMessage(null)
                }}
                className={`flex items-center gap-1.5 px-3 py-2 text-xs font-semibold border-b-2 transition ${
                  activeTab === 'competencies'
                    ? 'border-indigo-600 text-indigo-600'
                    : 'border-transparent text-slate-500 hover:text-slate-800'
                }`}
              >
                <Award className="h-4 w-4" />
                <span>Competencias ({(selectedProfile.competencies ?? []).length})</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setActiveTab('topics')
                  setSyncMessage(null)
                }}
                className={`flex items-center gap-1.5 px-3 py-2 text-xs font-semibold border-b-2 transition ${
                  activeTab === 'topics'
                    ? 'border-indigo-600 text-indigo-600'
                    : 'border-transparent text-slate-500 hover:text-slate-800'
                }`}
              >
                <BookOpen className="h-4 w-4" />
                <span>Temario ({(selectedProfile.topics ?? []).length})</span>
              </button>
            </div>

            {/* Tab Content */}
            <div className="mt-4">
              {detailLoading ? (
                <div className="py-12 text-center text-xs text-slate-400">
                  <Loader2 className="h-6 w-6 animate-spin mx-auto text-indigo-600 mb-2" />
                  Cargando estructura curricular...
                </div>
              ) : activeTab === 'positions' ? (
                <div>
                  <p className="text-xs text-slate-500 mb-3">
                    Selecciona los empleos OPEC autorizados para este perfil de preparación.
                  </p>
                  <div className="max-h-72 overflow-y-auto space-y-2 pr-1">
                    {allPositions.map((pos) => {
                      const isLinked = (selectedProfile.teaching_positions ?? []).some((p) => p.id === pos.id)
                      return (
                        <div
                          key={pos.id}
                          onClick={() => void handleTogglePosition(pos.id)}
                          className={`flex items-center justify-between p-3 rounded-xl border text-xs cursor-pointer transition ${
                            isLinked
                              ? 'border-indigo-600 bg-indigo-50/50'
                              : 'border-slate-200 hover:bg-slate-50'
                          }`}
                        >
                          <div>
                            <p className="font-semibold text-slate-900">
                              OPEC {pos.opec_code} - {pos.title}
                            </p>
                            <p className="text-[11px] text-slate-500">
                              {pos.knowledge_area} · {pos.education_level}
                            </p>
                          </div>
                          <div>
                            <input
                              type="checkbox"
                              readOnly
                              checked={isLinked}
                              className="h-4 w-4 rounded text-indigo-600"
                            />
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </div>
              ) : activeTab === 'components' ? (
                <div>
                  <p className="text-xs text-slate-500 mb-3">
                    Configura los componentes evaluativos que integran las pruebas de este perfil.
                  </p>
                  <div className="max-h-72 overflow-y-auto space-y-2 pr-1">
                    {allComponents.map((comp) => {
                      const isLinked = (selectedProfile.assessment_components ?? []).some((c) => c.id === comp.id)
                      return (
                        <div
                          key={comp.id}
                          onClick={() => void handleToggleComponent(comp.id)}
                          className={`flex items-center justify-between p-3 rounded-xl border text-xs cursor-pointer transition ${
                            isLinked
                              ? 'border-indigo-600 bg-indigo-50/50'
                              : 'border-slate-200 hover:bg-slate-50'
                          }`}
                        >
                          <div>
                            <p className="font-semibold text-slate-900">
                              {comp.code} - {comp.name}
                            </p>
                            {comp.scope_type && (
                              <p className="text-[11px] text-slate-500">Ámbito: {comp.scope_type}</p>
                            )}
                          </div>
                          <div>
                            <input
                              type="checkbox"
                              readOnly
                              checked={isLinked}
                              className="h-4 w-4 rounded text-indigo-600"
                            />
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </div>
              ) : activeTab === 'competencies' ? (
                <div>
                  <p className="text-xs text-slate-500 mb-3">
                    Asocia las competencias pedagógicas, comunes y específicas evaluadas en este perfil.
                  </p>
                  <div className="max-h-72 overflow-y-auto space-y-2 pr-1">
                    {allCompetencies.map((compy) => {
                      const isLinked = (selectedProfile.competencies ?? []).some((c) => c.id === compy.id)
                      return (
                        <div
                          key={compy.id}
                          onClick={() => void handleToggleCompetency(compy.id)}
                          className={`flex items-center justify-between p-3 rounded-xl border text-xs cursor-pointer transition ${
                            isLinked
                              ? 'border-indigo-600 bg-indigo-50/50'
                              : 'border-slate-200 hover:bg-slate-50'
                          }`}
                        >
                          <div>
                            <p className="font-semibold text-slate-900">
                              {compy.code} - {compy.name}
                            </p>
                            <span className="text-[10px] uppercase font-bold text-indigo-600">
                              {compy.scope_type}
                            </span>
                          </div>
                          <div>
                            <input
                              type="checkbox"
                              readOnly
                              checked={isLinked}
                              className="h-4 w-4 rounded text-indigo-600"
                            />
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </div>
              ) : (
                <div>
                  <p className="text-xs text-slate-500 mb-3">
                    Asocia los temas y subtemas del temario de estudio para este perfil.
                  </p>
                  <div className="max-h-72 overflow-y-auto space-y-2 pr-1">
                    {allTopics.map((top) => {
                      const isLinked = (selectedProfile.topics ?? []).some((t) => t.id === top.id)
                      return (
                        <div
                          key={top.id}
                          onClick={() => void handleToggleTopic(top.id)}
                          className={`flex items-center justify-between p-3 rounded-xl border text-xs cursor-pointer transition ${
                            isLinked
                              ? 'border-indigo-600 bg-indigo-50/50'
                              : 'border-slate-200 hover:bg-slate-50'
                          }`}
                        >
                          <div>
                            <p className="font-semibold text-slate-900">
                              {top.code} - {top.name}
                            </p>
                            <p className="text-[11px] text-slate-500">
                              Nivel {top.depth} {top.competency ? `· ${top.competency.name}` : ''}
                            </p>
                          </div>
                          <div>
                            <input
                              type="checkbox"
                              readOnly
                              checked={isLinked}
                              className="h-4 w-4 rounded text-indigo-600"
                            />
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </div>
              )}
            </div>

            <div className="mt-6 flex justify-end border-t border-slate-100 pt-3">
              <button
                type="button"
                onClick={() => setIsDetailOpen(false)}
                className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Cerrar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Create / Edit Form Modal */}
      {isFormOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs">
          <div className="relative w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-lg font-bold text-slate-900">
                {editingProfile ? 'Editar Perfil de Preparación' : 'Nuevo Perfil de Preparación'}
              </h3>
              <button
                type="button"
                onClick={() => setIsFormOpen(false)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {formError && (
              <div className="mt-3 flex items-center gap-2 rounded-lg bg-red-50 p-2.5 text-xs text-red-700">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{formError}</span>
              </div>
            )}

            <form onSubmit={handleFormSubmit} className="mt-4 space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700">
                    Código de perfil *
                  </label>
                  <input
                    type="text"
                    required
                    value={formCode}
                    onChange={(e) => setFormCode(e.target.value)}
                    placeholder="Ej. PREP-TEC-INF"
                    className="mt-1 w-full rounded-lg border border-slate-200 p-2 text-xs focus:border-slate-400 focus:outline-hidden font-mono"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700">
                    Nivel de educación *
                  </label>
                  <input
                    type="text"
                    required
                    value={formLevel}
                    onChange={(e) => setFormLevel(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-200 p-2 text-xs focus:border-slate-400 focus:outline-hidden"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700">
                  Nombre de la especialidad docente *
                </label>
                <input
                  type="text"
                  required
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  placeholder="Ej. Tecnología e Informática"
                  className="mt-1 w-full rounded-lg border border-slate-200 p-2 text-xs focus:border-slate-400 focus:outline-hidden"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700">
                  Área de conocimiento curricular *
                </label>
                <input
                  type="text"
                  required
                  value={formArea}
                  onChange={(e) => setFormArea(e.target.value)}
                  placeholder="Ej. Ciencias de la Educación - Tecnología e Informática"
                  className="mt-1 w-full rounded-lg border border-slate-200 p-2 text-xs focus:border-slate-400 focus:outline-hidden"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700">Descripción</label>
                <textarea
                  rows={2}
                  value={formDesc}
                  onChange={(e) => setFormDesc(e.target.value)}
                  placeholder="Enfoque de preparación para el concurso docente..."
                  className="mt-1 w-full rounded-lg border border-slate-200 p-2 text-xs focus:border-slate-400 focus:outline-hidden"
                />
              </div>

              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="profileActive"
                  checked={formIsActive}
                  onChange={(e) => setFormIsActive(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 text-slate-900 focus:ring-slate-900"
                />
                <label htmlFor="profileActive" className="font-medium text-slate-700">
                  Perfil de preparación activo para matrícula de estudiantes
                </label>
              </div>

              <div className="mt-5 flex justify-end gap-2 border-t border-slate-100 pt-3">
                <button
                  type="button"
                  onClick={() => setIsFormOpen(false)}
                  className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={formSubmitting}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-slate-800 disabled:opacity-50"
                >
                  {formSubmitting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                  <span>{editingProfile ? 'Actualizar' : 'Crear'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
