import { useEffect, useState } from 'react'
import {
  AlertCircle,
  Award,
  CheckCircle2,
  Edit2,
  Eye,
  FileBadge,
  Loader2,
  Plus,
  RefreshCw,
  Search,
  X,
  XCircle,
} from 'lucide-react'
import { EmptyState } from '../../../components/common/EmptyState'
import { ErrorState } from '../../../components/common/ErrorState'
import { LoadingSpinner } from '../../../components/common/LoadingSpinner'
import { academicService } from '../services/academicService'
import type {
  CreateTeachingPositionInput,
  PaginationMeta,
  SelectionProcess,
  TeachingPosition,
  TeachingPositionTest,
} from '../types/academic.types'

export function TeachingPositionsPage() {
  const [items, setItems] = useState<TeachingPosition[]>([])
  const [selectionProcesses, setSelectionProcesses] = useState<SelectionProcess[]>([])
  const [meta, setMeta] = useState<PaginationMeta | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Filters
  const [searchTerm, setSearchTerm] = useState('')
  const [processFilter, setProcessFilter] = useState<string>('')
  const [activeFilter, setActiveFilter] = useState<string>('')
  const [page, setPage] = useState(1)

  // Modals
  const [selectedItem, setSelectedItem] = useState<TeachingPosition | null>(null)
  const [isDetailOpen, setIsDetailOpen] = useState(false)
  const [configuredTests, setConfiguredTests] = useState<TeachingPositionTest[]>([])
  const [testsLoading, setTestsLoading] = useState(false)

  const [isFormOpen, setIsFormOpen] = useState(false)
  const [editingItem, setEditingItem] = useState<TeachingPosition | null>(null)
  const [formSubmitting, setFormSubmitting] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)

  // Form fields
  const [formProcessId, setFormProcessId] = useState<number | ''>('')
  const [formOpecCode, setFormOpecCode] = useState('')
  const [formTitle, setFormTitle] = useState('')
  const [formEducationLevel, setFormEducationLevel] = useState('Licenciatura / Profesional')
  const [formKnowledgeArea, setFormKnowledgeArea] = useState('')
  const [formEducationReqs, setFormEducationReqs] = useState('')
  const [formExperienceReqs, setFormExperienceReqs] = useState('')
  const [formFunctions, setFormFunctions] = useState('')
  const [formIsActive, setFormIsActive] = useState(true)

  // Load selection processes for select dropdown
  const loadSelectionProcesses = async () => {
    try {
      const res = await academicService.getSelectionProcesses({ per_page: 100 })
      setSelectionProcesses(res.items)
    } catch {
      // Ignorar
    }
  }

  const loadData = async () => {
    try {
      setLoading(true)
      setError(null)
      const res = await academicService.getTeachingPositions({
        selection_process_id: processFilter ? Number(processFilter) : undefined,
        is_active: activeFilter === 'true' ? true : activeFilter === 'false' ? false : undefined,
        page,
        per_page: 10,
      })
      setItems(res.items)
      setMeta(res.meta ?? null)
    } catch (err: any) {
      setError(err.response?.data?.message ?? 'Error al cargar los empleos docentes / OPEC.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void loadSelectionProcesses()
  }, [])

  useEffect(() => {
    void loadData()
  }, [processFilter, activeFilter, page])

  const openDetailModal = async (item: TeachingPosition) => {
    setSelectedItem(item)
    setIsDetailOpen(true)
    setConfiguredTests([])

    try {
      setTestsLoading(true)
      const tests = await academicService.getTeachingPositionTests(item.id)
      setConfiguredTests(tests)
    } catch {
      // Fallback
    } finally {
      setTestsLoading(false)
    }
  }

  const openCreateModal = () => {
    setEditingItem(null)
    setFormProcessId(selectionProcesses[0]?.id ?? '')
    setFormOpecCode('')
    setFormTitle('')
    setFormEducationLevel('Licenciatura / Profesional')
    setFormKnowledgeArea('')
    setFormEducationReqs('')
    setFormExperienceReqs('')
    setFormFunctions('')
    setFormIsActive(true)
    setFormError(null)
    setIsFormOpen(true)
  }

  const openEditModal = (item: TeachingPosition) => {
    setEditingItem(item)
    setFormProcessId(item.selection_process_id)
    setFormOpecCode(item.opec_code)
    setFormTitle(item.title)
    setFormEducationLevel(item.education_level)
    setFormKnowledgeArea(item.knowledge_area)
    setFormEducationReqs(item.education_requirements ?? '')
    setFormExperienceReqs(item.experience_requirements ?? '')
    setFormFunctions(item.functions_summary ?? '')
    setFormIsActive(item.is_active)
    setFormError(null)
    setIsFormOpen(true)
  }

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!formProcessId || !formOpecCode.trim() || !formTitle.trim() || !formKnowledgeArea.trim()) {
      setFormError('Por favor completa todos los campos obligatorios.')
      return
    }

    try {
      setFormSubmitting(true)
      setFormError(null)

      const payload: CreateTeachingPositionInput = {
        selection_process_id: Number(formProcessId),
        opec_code: formOpecCode.trim(),
        title: formTitle.trim(),
        education_level: formEducationLevel.trim(),
        knowledge_area: formKnowledgeArea.trim(),
        education_requirements: formEducationReqs.trim() || null,
        experience_requirements: formExperienceReqs.trim() || null,
        functions_summary: formFunctions.trim() || null,
        is_active: formIsActive,
      }

      if (editingItem) {
        await academicService.updateTeachingPosition(editingItem.id, payload)
      } else {
        await academicService.createTeachingPosition(payload)
      }

      setIsFormOpen(false)
      await loadData()
    } catch (err: any) {
      setFormError(
        err.response?.data?.message ??
          'Ocurrió un error al guardar el empleo. Revisa que el código OPEC sea único para este proceso.'
      )
    } finally {
      setFormSubmitting(false)
    }
  }

  const handleToggleActive = async (item: TeachingPosition) => {
    const action = item.is_active ? 'desactivar' : 'activar'
    if (!window.confirm(`¿Estás seguro de que deseas ${action} el empleo OPEC "${item.opec_code}"?`)) {
      return
    }

    try {
      await academicService.toggleTeachingPositionActive(item.id, !item.is_active)
      await loadData()
    } catch (err: any) {
      alert(err.response?.data?.message ?? `Error al ${action} el empleo.`)
    }
  }

  const filteredItems = items.filter((item) => {
    if (!searchTerm.trim()) return true
    const term = searchTerm.toLowerCase()
    return (
      item.opec_code.toLowerCase().includes(term) ||
      item.title.toLowerCase().includes(term) ||
      item.knowledge_area.toLowerCase().includes(term)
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
            Empleos Docentes / OPEC
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Cargos, perfiles de requisito, áreas de conocimiento y pruebas configuradas.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-slate-800"
        >
          <Plus className="h-4 w-4" />
          <span>Nuevo empleo / OPEC</span>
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
            placeholder="Buscar por OPEC, título o área..."
            className="w-full rounded-lg border border-slate-200 bg-slate-50/50 pl-9 pr-3 py-2 text-sm text-slate-800 placeholder-slate-400 focus:border-slate-400 focus:bg-white focus:outline-hidden"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={processFilter}
            onChange={(e) => {
              setProcessFilter(e.target.value)
              setPage(1)
            }}
            className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 max-w-[220px]"
          >
            <option value="">Todas las convocatorias</option>
            {selectionProcesses.map((proc) => (
              <option key={proc.id} value={proc.id}>
                {proc.code} - {proc.name}
              </option>
            ))}
          </select>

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
            onClick={loadData}
            title="Refrescar lista"
            className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-100"
          >
            <RefreshCw className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Content State */}
      {loading ? (
        <LoadingSpinner message="Cargando empleos docentes..." />
      ) : error ? (
        <ErrorState message={error} onRetry={loadData} />
      ) : filteredItems.length === 0 ? (
        <EmptyState
          title="No se encontraron empleos docentes"
          description={
            searchTerm || processFilter || activeFilter
              ? 'No hay empleos que coincidan con los filtros aplicados.'
              : 'Aún no se han configurado empleos u ofertas públicas de empleo (OPEC).'
          }
          icon={FileBadge}
          action={{
            label: 'Crear primer empleo',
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
                  <th className="px-6 py-3.5">OPEC</th>
                  <th className="px-6 py-3.5">Denominación / Cargo</th>
                  <th className="px-6 py-3.5">Área de conocimiento</th>
                  <th className="px-6 py-3.5">Nivel educativo</th>
                  <th className="px-6 py-3.5">Estado</th>
                  <th className="px-6 py-3.5 text-right">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredItems.map((item) => (
                  <tr key={item.id} className="transition hover:bg-slate-50/70">
                    <td className="px-6 py-4 font-mono text-xs font-bold text-slate-900">
                      {item.opec_code}
                    </td>
                    <td className="px-6 py-4">
                      <p className="font-semibold text-slate-900">{item.title}</p>
                      {item.functions_summary && (
                        <p className="text-xs text-slate-400 line-clamp-1">
                          {item.functions_summary}
                        </p>
                      )}
                    </td>
                    <td className="px-6 py-4 text-xs font-medium text-slate-800">
                      {item.knowledge_area}
                    </td>
                    <td className="px-6 py-4 text-xs text-slate-500">
                      {item.education_level}
                    </td>
                    <td className="px-6 py-4">
                      {item.is_active ? (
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
                          onClick={() => void openDetailModal(item)}
                          title="Ver detalle y pruebas"
                          className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => openEditModal(item)}
                          title="Editar empleo"
                          className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
                        >
                          <Edit2 className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleToggleActive(item)}
                          title={item.is_active ? 'Desactivar' : 'Activar'}
                          className={`rounded-lg p-1.5 text-xs font-semibold ${
                            item.is_active
                              ? 'text-red-600 hover:bg-red-50'
                              : 'text-emerald-600 hover:bg-emerald-50'
                          }`}
                        >
                          {item.is_active ? 'Desactivar' : 'Activar'}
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
                {meta.total} registros)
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

      {/* Detail Modal with Tests Inspection */}
      {isDetailOpen && selectedItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs">
          <div className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <span className="text-xs font-bold text-indigo-600 font-mono">
                  OPEC: {selectedItem.opec_code}
                </span>
                <h3 className="text-lg font-bold text-slate-900">{selectedItem.title}</h3>
              </div>
              <button
                type="button"
                onClick={() => setIsDetailOpen(false)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 space-y-4 text-xs text-slate-600">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <span className="font-semibold text-slate-800">Área de conocimiento:</span>
                  <p>{selectedItem.knowledge_area}</p>
                </div>
                <div>
                  <span className="font-semibold text-slate-800">Nivel de formación:</span>
                  <p>{selectedItem.education_level}</p>
                </div>
              </div>

              {selectedItem.education_requirements && (
                <div>
                  <span className="font-semibold text-slate-800">Requisitos de estudio:</span>
                  <p className="mt-0.5 whitespace-pre-line text-slate-600">
                    {selectedItem.education_requirements}
                  </p>
                </div>
              )}

              {selectedItem.experience_requirements && (
                <div>
                  <span className="font-semibold text-slate-800">Requisitos de experiencia:</span>
                  <p className="mt-0.5 whitespace-pre-line text-slate-600">
                    {selectedItem.experience_requirements}
                  </p>
                </div>
              )}

              {selectedItem.functions_summary && (
                <div>
                  <span className="font-semibold text-slate-800">Resumen de funciones:</span>
                  <p className="mt-0.5 whitespace-pre-line text-slate-600">
                    {selectedItem.functions_summary}
                  </p>
                </div>
              )}

              {/* Assessment Tests Configured */}
              <div className="border-t border-slate-200 pt-4">
                <div className="flex items-center gap-2 mb-2">
                  <Award className="h-4 w-4 text-indigo-600" />
                  <span className="font-bold text-slate-900 text-sm">
                    Pruebas evaluativas configuradas
                  </span>
                </div>

                {testsLoading ? (
                  <div className="py-4 text-center text-slate-400">
                    <Loader2 className="h-4 w-4 animate-spin inline mr-1" />
                    Consultando pruebas asociadas...
                  </div>
                ) : configuredTests.length === 0 ? (
                  <p className="text-slate-400 italic py-2">
                    No se han configurado pruebas específicas para este empleo docente.
                  </p>
                ) : (
                  <div className="space-y-2 mt-2">
                    {configuredTests.map((t) => (
                      <div
                        key={t.id}
                        className="rounded-lg border border-slate-200 bg-slate-50/70 p-3 flex items-center justify-between"
                      >
                        <div>
                          <p className="font-semibold text-slate-800">
                            {t.assessment_test?.name ?? `Prueba #${t.assessment_test_id}`}
                          </p>
                          <p className="text-[11px] text-slate-500">
                            Ponderación: {t.weight}% · {t.is_eliminatory ? 'Eliminatoria' : 'Clasificatoria'}
                            {t.minimum_passing_score && ` · Mínimo: ${t.minimum_passing_score} pts`}
                          </p>
                        </div>
                        <span className="rounded-full bg-slate-200 px-2 py-0.5 text-[10px] font-semibold text-slate-700">
                          {t.is_active ? 'Activa' : 'Inactiva'}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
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
          <div className="relative w-full max-w-xl max-h-[90vh] overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-lg font-bold text-slate-900">
                {editingItem ? 'Editar Empleo / OPEC' : 'Nuevo Empleo / OPEC'}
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
              <div className="mt-3 flex items-center gap-2 rounded-lg bg-red-50 p-3 text-xs text-red-700">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{formError}</span>
              </div>
            )}

            <form onSubmit={handleFormSubmit} className="mt-4 space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-700">
                  Convocatoria / Proceso de Selección *
                </label>
                <select
                  required
                  value={formProcessId}
                  onChange={(e) => setFormProcessId(Number(e.target.value))}
                  className="mt-1 w-full rounded-lg border border-slate-200 p-2 text-xs focus:border-slate-400 focus:outline-hidden"
                >
                  <option value="">Selecciona la convocatoria...</option>
                  {selectionProcesses.map((proc) => (
                    <option key={proc.id} value={proc.id}>
                      {proc.code} - {proc.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700">
                    Código OPEC *
                  </label>
                  <input
                    type="text"
                    required
                    value={formOpecCode}
                    onChange={(e) => setFormOpecCode(e.target.value)}
                    placeholder="Ej. OPEC-214589"
                    className="mt-1 w-full rounded-lg border border-slate-200 p-2 text-xs focus:border-slate-400 focus:outline-hidden font-mono"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700">
                    Área de conocimiento *
                  </label>
                  <input
                    type="text"
                    required
                    value={formKnowledgeArea}
                    onChange={(e) => setFormKnowledgeArea(e.target.value)}
                    placeholder="Ej. Tecnología e Informática"
                    className="mt-1 w-full rounded-lg border border-slate-200 p-2 text-xs focus:border-slate-400 focus:outline-hidden"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700">
                  Denominación del empleo / Cargo *
                </label>
                <input
                  type="text"
                  required
                  value={formTitle}
                  onChange={(e) => setFormTitle(e.target.value)}
                  placeholder="Ej. Docente de Aula - Tecnología e Informática"
                  className="mt-1 w-full rounded-lg border border-slate-200 p-2 text-xs focus:border-slate-400 focus:outline-hidden"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700">
                  Nivel de educación requerido *
                </label>
                <input
                  type="text"
                  required
                  value={formEducationLevel}
                  onChange={(e) => setFormEducationLevel(e.target.value)}
                  placeholder="Ej. Licenciatura en Informática o carreras afines"
                  className="mt-1 w-full rounded-lg border border-slate-200 p-2 text-xs focus:border-slate-400 focus:outline-hidden"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700">
                  Requisitos específicos de estudio
                </label>
                <textarea
                  rows={2}
                  value={formEducationReqs}
                  onChange={(e) => setFormEducationReqs(e.target.value)}
                  placeholder="Títulos aceptados según manual de funciones..."
                  className="mt-1 w-full rounded-lg border border-slate-200 p-2 text-xs focus:border-slate-400 focus:outline-hidden"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700">
                  Requisitos de experiencia
                </label>
                <textarea
                  rows={2}
                  value={formExperienceReqs}
                  onChange={(e) => setFormExperienceReqs(e.target.value)}
                  placeholder="Meses de experiencia docente o profesional..."
                  className="mt-1 w-full rounded-lg border border-slate-200 p-2 text-xs focus:border-slate-400 focus:outline-hidden"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700">
                  Resumen de funciones
                </label>
                <textarea
                  rows={2}
                  value={formFunctions}
                  onChange={(e) => setFormFunctions(e.target.value)}
                  placeholder="Propósito principal y funciones del cargo..."
                  className="mt-1 w-full rounded-lg border border-slate-200 p-2 text-xs focus:border-slate-400 focus:outline-hidden"
                />
              </div>

              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="positionIsActive"
                  checked={formIsActive}
                  onChange={(e) => setFormIsActive(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 text-slate-900 focus:ring-slate-900"
                />
                <label htmlFor="positionIsActive" className="font-medium text-slate-700">
                  Empleo docente activo para inscripción y simulacros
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
                  <span>{editingItem ? 'Actualizar' : 'Crear'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
