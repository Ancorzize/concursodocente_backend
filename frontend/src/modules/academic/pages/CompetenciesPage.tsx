import { useEffect, useState } from 'react'
import {
  AlertCircle,
  Award,
  CheckCircle2,
  Edit2,
  Eye,
  Library,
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
  Competency,
  CompetencyScopeType,
  CreateCompetencyInput,
  OfficialSource,
  PaginationMeta,
} from '../types/academic.types'

const scopeTypeLabels: Record<CompetencyScopeType, { label: string; style: string }> = {
  common: {
    label: 'Común / Transversal',
    style: 'bg-blue-50 text-blue-700 border-blue-200',
  },
  pedagogical_shared: {
    label: 'Pedagógica Compartida',
    style: 'bg-purple-50 text-purple-700 border-purple-200',
  },
  disciplinary_specific: {
    label: 'Específica Disciplinar',
    style: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  },
}

export function CompetenciesPage() {
  const [competencies, setCompetencies] = useState<Competency[]>([])
  const [officialSources, setOfficialSources] = useState<OfficialSource[]>([])
  const [meta, setMeta] = useState<PaginationMeta | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Filters
  const [searchTerm, setSearchTerm] = useState('')
  const [scopeFilter, setScopeFilter] = useState<string>('')
  const [activeFilter, setActiveFilter] = useState<string>('')
  const [page, setPage] = useState(1)

  // Modals
  const [selectedCompetency, setSelectedCompetency] = useState<Competency | null>(null)
  const [isDetailOpen, setIsDetailOpen] = useState(false)
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [editingCompetency, setEditingCompetency] = useState<Competency | null>(null)
  const [formSubmitting, setFormSubmitting] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)

  // Form fields
  const [formCode, setFormCode] = useState('')
  const [formName, setFormName] = useState('')
  const [formDesc, setFormDesc] = useState('')
  const [formScope, setFormScope] = useState<CompetencyScopeType>('pedagogical_shared')
  const [formSourceId, setFormSourceId] = useState<number | ''>('')
  const [formIsActive, setFormIsActive] = useState(true)

  const loadCompetencies = async () => {
    try {
      setLoading(true)
      setError(null)
      const res = await academicService.getCompetencies({
        scope_type: scopeFilter || undefined,
        is_active: activeFilter === 'true' ? true : activeFilter === 'false' ? false : undefined,
        page,
        per_page: 10,
      })
      setCompetencies(res.items)
      setMeta(res.meta ?? null)
    } catch (err: any) {
      setError(err.response?.data?.message ?? 'Error al cargar las competencias.')
    } finally {
      setLoading(false)
    }
  }

  const loadSources = async () => {
    try {
      const res = await academicService.getOfficialSources({ per_page: 100 })
      setOfficialSources(res.items)
    } catch {
      // Ignorar
    }
  }

  useEffect(() => {
    void loadSources()
  }, [])

  useEffect(() => {
    void loadCompetencies()
  }, [scopeFilter, activeFilter, page])

  const openCreateModal = () => {
    setEditingCompetency(null)
    setFormCode('')
    setFormName('')
    setFormDesc('')
    setFormScope('pedagogical_shared')
    setFormSourceId('')
    setFormIsActive(true)
    setFormError(null)
    setIsFormOpen(true)
  }

  const openEditModal = (item: Competency) => {
    setEditingCompetency(item)
    setFormCode(item.code)
    setFormName(item.name)
    setFormDesc(item.description ?? '')
    setFormScope(item.scope_type)
    setFormSourceId(item.official_source_id ?? '')
    setFormIsActive(item.is_active)
    setFormError(null)
    setIsFormOpen(true)
  }

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!formCode.trim() || !formName.trim() || !formScope) {
      setFormError('Por favor completa los campos requeridos.')
      return
    }

    try {
      setFormSubmitting(true)
      setFormError(null)

      const payload: CreateCompetencyInput = {
        code: formCode.trim(),
        name: formName.trim(),
        description: formDesc.trim() || null,
        scope_type: formScope,
        official_source_id: formSourceId ? Number(formSourceId) : null,
        is_active: formIsActive,
      }

      if (editingCompetency) {
        await academicService.updateCompetency(editingCompetency.id, payload)
      } else {
        await academicService.createCompetency(payload)
      }

      setIsFormOpen(false)
      await loadCompetencies()
    } catch (err: any) {
      setFormError(
        err.response?.data?.message ??
          'Error al guardar la competencia. Revisa que el código sea único.'
      )
    } finally {
      setFormSubmitting(false)
    }
  }

  const handleToggleActive = async (item: Competency) => {
    const action = item.is_active ? 'desactivar' : 'activar'
    if (!window.confirm(`¿Estás seguro de que deseas ${action} la competencia "${item.name}"?`)) {
      return
    }

    try {
      if (item.is_active) {
        await academicService.deactivateCompetency(item.id)
      } else {
        await academicService.updateCompetency(item.id, { is_active: true })
      }
      await loadCompetencies()
    } catch (err: any) {
      alert(err.response?.data?.message ?? `Error al ${action} la competencia.`)
    }
  }

  const filteredCompetencies = competencies.filter((c) => {
    if (!searchTerm.trim()) return true
    const term = searchTerm.toLowerCase()
    return c.code.toLowerCase().includes(term) || c.name.toLowerCase().includes(term)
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
            Competencias Evaluativas
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Catálogo de competencias comunes, pedagógicas y disciplinares según la guía CNSC.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-slate-800"
        >
          <Plus className="h-4 w-4" />
          <span>Nueva competencia</span>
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
            placeholder="Buscar por código o nombre..."
            className="w-full rounded-lg border border-slate-200 bg-slate-50/50 pl-9 pr-3 py-2 text-sm text-slate-800 placeholder-slate-400 focus:border-slate-400 focus:bg-white focus:outline-hidden"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={scopeFilter}
            onChange={(e) => {
              setScopeFilter(e.target.value)
              setPage(1)
            }}
            className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700"
          >
            <option value="">Todos los ámbitos</option>
            <option value="common">Común / Transversal</option>
            <option value="pedagogical_shared">Pedagógica Compartida</option>
            <option value="disciplinary_specific">Específica Disciplinar</option>
          </select>

          <select
            value={activeFilter}
            onChange={(e) => {
              setActiveFilter(e.target.value)
              setPage(1)
            }}
            className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700"
          >
            <option value="">Todas</option>
            <option value="true">Activas</option>
            <option value="false">Inactivas</option>
          </select>

          <button
            type="button"
            onClick={loadCompetencies}
            title="Refrescar lista"
            className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-100"
          >
            <RefreshCw className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Content State */}
      {loading ? (
        <LoadingSpinner message="Cargando competencias..." />
      ) : error ? (
        <ErrorState message={error} onRetry={loadCompetencies} />
      ) : filteredCompetencies.length === 0 ? (
        <EmptyState
          title="No se encontraron competencias"
          description={
            searchTerm || scopeFilter || activeFilter
              ? 'No hay competencias que coincidan con los filtros aplicados.'
              : 'Aún no se han registrado competencias evaluativas.'
          }
          icon={Award}
          action={{
            label: 'Crear primera competencia',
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
                  <th className="px-6 py-3.5">Competencia</th>
                  <th className="px-6 py-3.5">Ámbito curricular</th>
                  <th className="px-6 py-3.5">Estado</th>
                  <th className="px-6 py-3.5 text-right">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredCompetencies.map((c) => {
                  const scope = scopeTypeLabels[c.scope_type] ?? {
                    label: c.scope_type,
                    style: 'bg-slate-100 text-slate-700 border-slate-200',
                  }

                  return (
                    <tr key={c.id} className="transition hover:bg-slate-50/70">
                      <td className="px-6 py-4 font-mono text-xs font-bold text-slate-900">
                        {c.code}
                      </td>
                      <td className="px-6 py-4">
                        <p className="font-semibold text-slate-900">{c.name}</p>
                        {c.description && (
                          <p className="text-xs text-slate-400 line-clamp-1">{c.description}</p>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold border ${scope.style}`}
                        >
                          {scope.label}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        {c.is_active ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-medium text-emerald-700">
                            <CheckCircle2 className="h-3 w-3" />
                            Activa
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-500">
                            <XCircle className="h-3 w-3" />
                            Inactiva
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedCompetency(c)
                              setIsDetailOpen(true)
                            }}
                            title="Ver detalle"
                            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
                          >
                            <Eye className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => openEditModal(c)}
                            title="Editar"
                            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
                          >
                            <Edit2 className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => void handleToggleActive(c)}
                            title={c.is_active ? 'Desactivar' : 'Activar'}
                            className={`rounded-lg p-1.5 text-xs font-semibold ${
                              c.is_active ? 'text-red-600 hover:bg-red-50' : 'text-emerald-600 hover:bg-emerald-50'
                            }`}
                          >
                            {c.is_active ? 'Desactivar' : 'Activar'}
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>

          {meta && meta.last_page > 1 && (
            <div className="flex items-center justify-between border-t border-slate-100 px-6 py-3 text-xs text-slate-500">
              <p>
                Página <span className="font-semibold text-slate-900">{meta.current_page}</span> de{' '}
                <span className="font-semibold text-slate-900">{meta.last_page}</span> (Total:{' '}
                {meta.total} competencias)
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

      {/* Detail Modal */}
      {isDetailOpen && selectedCompetency && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs">
          <div className="relative w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <span className="text-xs font-mono font-bold text-indigo-600">
                  {selectedCompetency.code}
                </span>
                <h3 className="text-lg font-bold text-slate-900">{selectedCompetency.name}</h3>
              </div>
              <button
                type="button"
                onClick={() => setIsDetailOpen(false)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 space-y-3.5 text-xs text-slate-600">
              <div>
                <span className="font-semibold text-slate-800">Ámbito curricular:</span>
                <p className="mt-1">
                  <span
                    className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold border ${
                      scopeTypeLabels[selectedCompetency.scope_type]?.style
                    }`}
                  >
                    {scopeTypeLabels[selectedCompetency.scope_type]?.label ?? selectedCompetency.scope_type}
                  </span>
                </p>
              </div>

              {selectedCompetency.description && (
                <div>
                  <span className="font-semibold text-slate-800">Descripción:</span>
                  <p className="mt-0.5 text-slate-600 whitespace-pre-line">{selectedCompetency.description}</p>
                </div>
              )}

              {selectedCompetency.official_source && (
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                  <div className="flex items-center gap-1.5 text-slate-700 font-semibold mb-1">
                    <Library className="h-4 w-4 text-indigo-600" />
                    <span>Fuente oficial que fundamenta la competencia</span>
                  </div>
                  <p className="text-slate-900 font-medium">{selectedCompetency.official_source.title}</p>
                  <p className="text-[11px] text-slate-500">
                    {selectedCompetency.official_source.issuing_entity} · Versión{' '}
                    {selectedCompetency.official_source.version_label}
                  </p>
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
                {editingCompetency ? 'Editar Competencia' : 'Nueva Competencia'}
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
                    Código de competencia *
                  </label>
                  <input
                    type="text"
                    required
                    value={formCode}
                    onChange={(e) => setFormCode(e.target.value)}
                    placeholder="Ej. COMP-PED-01"
                    className="mt-1 w-full rounded-lg border border-slate-200 p-2 text-xs focus:border-slate-400 focus:outline-hidden font-mono"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700">
                    Ámbito curricular (Scope) *
                  </label>
                  <select
                    required
                    value={formScope}
                    onChange={(e) => setFormScope(e.target.value as CompetencyScopeType)}
                    className="mt-1 w-full rounded-lg border border-slate-200 p-2 text-xs focus:border-slate-400 focus:outline-hidden"
                  >
                    <option value="pedagogical_shared">Pedagógica Compartida</option>
                    <option value="common">Común / Transversal</option>
                    <option value="disciplinary_specific">Específica Disciplinar</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700">
                  Denominación de la competencia *
                </label>
                <input
                  type="text"
                  required
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  placeholder="Ej. Evaluación del Aprendizaje y Seguimiento Formativo"
                  className="mt-1 w-full rounded-lg border border-slate-200 p-2 text-xs focus:border-slate-400 focus:outline-hidden"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700">
                  Fuente oficial de referencia (Opcional)
                </label>
                <select
                  value={formSourceId}
                  onChange={(e) => setFormSourceId(e.target.value ? Number(e.target.value) : '')}
                  className="mt-1 w-full rounded-lg border border-slate-200 p-2 text-xs focus:border-slate-400 focus:outline-hidden"
                >
                  <option value="">Sin fuente oficial asignada</option>
                  {officialSources.map((source) => (
                    <option key={source.id} value={source.id}>
                      {source.title} ({source.issuing_entity} - {source.version_label})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-700">Descripción</label>
                <textarea
                  rows={3}
                  value={formDesc}
                  onChange={(e) => setFormDesc(e.target.value)}
                  placeholder="Definición y criterios evaluativos de la competencia..."
                  className="mt-1 w-full rounded-lg border border-slate-200 p-2 text-xs focus:border-slate-400 focus:outline-hidden"
                />
              </div>

              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="competencyActive"
                  checked={formIsActive}
                  onChange={(e) => setFormIsActive(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 text-slate-900 focus:ring-slate-900"
                />
                <label htmlFor="competencyActive" className="font-medium text-slate-700">
                  Competencia activa para formulación de preguntas y prácticas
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
                  <span>{editingCompetency ? 'Actualizar' : 'Crear'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
