import { useEffect, useState } from 'react'
import {
  AlertCircle,
  Briefcase,
  CheckCircle2,
  Edit2,
  Eye,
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
  CreateSelectionProcessInput,
  PaginationMeta,
  SelectionProcess,
} from '../types/academic.types'

export function SelectionProcessesPage() {
  const [items, setItems] = useState<SelectionProcess[]>([])
  const [meta, setMeta] = useState<PaginationMeta | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Filters
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState<string>('')
  const [activeFilter, setActiveFilter] = useState<string>('')
  const [page, setPage] = useState(1)

  // Modals state
  const [selectedItem, setSelectedItem] = useState<SelectionProcess | null>(null)
  const [isDetailOpen, setIsDetailOpen] = useState(false)
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [editingItem, setEditingItem] = useState<SelectionProcess | null>(null)
  const [formSubmitting, setFormSubmitting] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)

  // Form fields
  const [formCode, setFormCode] = useState('')
  const [formName, setFormName] = useState('')
  const [formEntity, setFormEntity] = useState('')
  const [formYear, setFormYear] = useState<number>(new Date().getFullYear())
  const [formStatus, setFormStatus] = useState('published')
  const [formDescription, setFormDescription] = useState('')
  const [formSchedule, setFormSchedule] = useState('')
  const [formIsActive, setFormIsActive] = useState(true)

  const loadData = async () => {
    try {
      setLoading(true)
      setError(null)
      const res = await academicService.getSelectionProcesses({
        status: statusFilter || undefined,
        is_active: activeFilter === 'true' ? true : activeFilter === 'false' ? false : undefined,
        page,
        per_page: 10,
      })
      setItems(res.items)
      setMeta(res.meta ?? null)
    } catch (err: any) {
      setError(err.response?.data?.message ?? 'Error al cargar las convocatorias.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void loadData()
  }, [statusFilter, activeFilter, page])

  const openCreateModal = () => {
    setEditingItem(null)
    setFormCode('')
    setFormName('')
    setFormEntity('CNSC - Comisión Nacional del Servicio Civil')
    setFormYear(new Date().getFullYear())
    setFormStatus('published')
    setFormDescription('')
    setFormSchedule('')
    setFormIsActive(true)
    setFormError(null)
    setIsFormOpen(true)
  }

  const openEditModal = (item: SelectionProcess) => {
    setEditingItem(item)
    setFormCode(item.code)
    setFormName(item.name)
    setFormEntity(item.issuing_entity)
    setFormYear(item.year)
    setFormStatus(item.status)
    setFormDescription(item.description ?? '')
    setFormSchedule(item.schedule_summary ?? '')
    setFormIsActive(item.is_active)
    setFormError(null)
    setIsFormOpen(true)
  }

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!formCode.trim() || !formName.trim() || !formEntity.trim()) {
      setFormError('Por favor completa todos los campos obligatorios.')
      return
    }

    try {
      setFormSubmitting(true)
      setFormError(null)

      const payload: CreateSelectionProcessInput = {
        code: formCode.trim(),
        name: formName.trim(),
        issuing_entity: formEntity.trim(),
        year: Number(formYear),
        status: formStatus.trim(),
        description: formDescription.trim() || null,
        schedule_summary: formSchedule.trim() || null,
        is_active: formIsActive,
      }

      if (editingItem) {
        await academicService.updateSelectionProcess(editingItem.id, payload)
      } else {
        await academicService.createSelectionProcess(payload)
      }

      setIsFormOpen(false)
      await loadData()
    } catch (err: any) {
      setFormError(
        err.response?.data?.message ??
          'Ocurrió un error al guardar la convocatoria. Revisa que el código sea único.'
      )
    } finally {
      setFormSubmitting(false)
    }
  }

  const handleToggleActive = async (item: SelectionProcess) => {
    const action = item.is_active ? 'desactivar' : 'activar'
    if (!window.confirm(`¿Estás seguro de que deseas ${action} la convocatoria "${item.name}"?`)) {
      return
    }

    try {
      await academicService.toggleSelectionProcessActive(item.id, !item.is_active)
      await loadData()
    } catch (err: any) {
      alert(err.response?.data?.message ?? `Error al ${action} la convocatoria.`)
    }
  }

  // Filter items in memory by search term if provided
  const filteredItems = items.filter((item) => {
    if (!searchTerm.trim()) return true
    const term = searchTerm.toLowerCase()
    return (
      item.code.toLowerCase().includes(term) ||
      item.name.toLowerCase().includes(term) ||
      item.issuing_entity.toLowerCase().includes(term)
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
            Convocatorias (Procesos de Selección)
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Administración de acuerdos y convocatorias docentes emitidas por la CNSC.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-slate-800"
        >
          <Plus className="h-4 w-4" />
          <span>Nueva convocatoria</span>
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
            placeholder="Buscar por código, nombre o entidad..."
            className="w-full rounded-lg border border-slate-200 bg-slate-50/50 pl-9 pr-3 py-2 text-sm text-slate-800 placeholder-slate-400 focus:border-slate-400 focus:bg-white focus:outline-hidden"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value)
              setPage(1)
            }}
            className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700"
          >
            <option value="">Todos los estados</option>
            <option value="published">Publicada</option>
            <option value="in_progress">En desarrollo</option>
            <option value="completed">Finalizada</option>
            <option value="draft">Borrador</option>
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
        <LoadingSpinner message="Cargando convocatorias..." />
      ) : error ? (
        <ErrorState message={error} onRetry={loadData} />
      ) : filteredItems.length === 0 ? (
        <EmptyState
          title="No se encontraron convocatorias"
          description={
            searchTerm || statusFilter || activeFilter
              ? 'No hay convocatorias que coincidan con los filtros aplicados.'
              : 'Aún no se han registrado convocatorias docentes en el sistema.'
          }
          icon={Briefcase}
          action={{
            label: 'Crear primera convocatoria',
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
                  <th className="px-6 py-3.5">Nombre / Proceso</th>
                  <th className="px-6 py-3.5">Entidad</th>
                  <th className="px-6 py-3.5">Año</th>
                  <th className="px-6 py-3.5">Estado</th>
                  <th className="px-6 py-3.5">Activo</th>
                  <th className="px-6 py-3.5 text-right">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredItems.map((item) => (
                  <tr key={item.id} className="transition hover:bg-slate-50/70">
                    <td className="px-6 py-4 font-mono text-xs font-bold text-slate-900">
                      {item.code}
                    </td>
                    <td className="px-6 py-4">
                      <p className="font-semibold text-slate-900">{item.name}</p>
                      {item.description && (
                        <p className="text-xs text-slate-400 line-clamp-1">
                          {item.description}
                        </p>
                      )}
                    </td>
                    <td className="px-6 py-4 text-xs">{item.issuing_entity}</td>
                    <td className="px-6 py-4 text-xs font-medium text-slate-700">
                      {item.year}
                    </td>
                    <td className="px-6 py-4">
                      <span className="inline-flex rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700 capitalize">
                        {item.status}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      {item.is_active ? (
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
                            setSelectedItem(item)
                            setIsDetailOpen(true)
                          }}
                          title="Ver detalle"
                          className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => openEditModal(item)}
                          title="Editar"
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

          {/* Pagination bar */}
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

      {/* Detail Modal */}
      {isDetailOpen && selectedItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs">
          <div className="relative w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <span className="text-xs font-bold text-indigo-600">
                  {selectedItem.code}
                </span>
                <h3 className="text-lg font-bold text-slate-900">{selectedItem.name}</h3>
              </div>
              <button
                type="button"
                onClick={() => setIsDetailOpen(false)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 space-y-3 text-xs text-slate-600">
              <div>
                <span className="font-semibold text-slate-800">Entidad emisora:</span>
                <p className="text-slate-600">{selectedItem.issuing_entity}</p>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <span className="font-semibold text-slate-800">Año:</span>
                  <p className="text-slate-600">{selectedItem.year}</p>
                </div>
                <div>
                  <span className="font-semibold text-slate-800">Estado:</span>
                  <p className="capitalize text-slate-600">{selectedItem.status}</p>
                </div>
              </div>
              {selectedItem.description && (
                <div>
                  <span className="font-semibold text-slate-800">Descripción:</span>
                  <p className="text-slate-600 whitespace-pre-line">{selectedItem.description}</p>
                </div>
              )}
              {selectedItem.schedule_summary && (
                <div>
                  <span className="font-semibold text-slate-800">Cronograma / Etapas:</span>
                  <p className="text-slate-600 whitespace-pre-line">{selectedItem.schedule_summary}</p>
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
          <div className="relative w-full max-w-xl rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-lg font-bold text-slate-900">
                {editingItem ? 'Editar Convocatoria' : 'Nueva Convocatoria'}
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
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700">
                    Código de convocatoria *
                  </label>
                  <input
                    type="text"
                    required
                    value={formCode}
                    onChange={(e) => setFormCode(e.target.value)}
                    placeholder="Ej. CNSC-DOC-2026"
                    className="mt-1 w-full rounded-lg border border-slate-200 p-2 text-xs focus:border-slate-400 focus:outline-hidden"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700">Año *</label>
                  <input
                    type="number"
                    required
                    min={2000}
                    max={2100}
                    value={formYear}
                    onChange={(e) => setFormYear(Number(e.target.value))}
                    className="mt-1 w-full rounded-lg border border-slate-200 p-2 text-xs focus:border-slate-400 focus:outline-hidden"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700">
                  Nombre del proceso de selección *
                </label>
                <input
                  type="text"
                  required
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  placeholder="Ej. Concurso Docente y Directivos Docentes Población Mayoritaria"
                  className="mt-1 w-full rounded-lg border border-slate-200 p-2 text-xs focus:border-slate-400 focus:outline-hidden"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700">
                    Entidad emisora *
                  </label>
                  <input
                    type="text"
                    required
                    value={formEntity}
                    onChange={(e) => setFormEntity(e.target.value)}
                    placeholder="Ej. CNSC"
                    className="mt-1 w-full rounded-lg border border-slate-200 p-2 text-xs focus:border-slate-400 focus:outline-hidden"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700">Estado *</label>
                  <select
                    value={formStatus}
                    onChange={(e) => setFormStatus(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-200 p-2 text-xs focus:border-slate-400 focus:outline-hidden"
                  >
                    <option value="published">published (Publicada)</option>
                    <option value="in_progress">in_progress (En curso)</option>
                    <option value="completed">completed (Finalizada)</option>
                    <option value="draft">draft (Borrador)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700">Descripción</label>
                <textarea
                  rows={2}
                  value={formDescription}
                  onChange={(e) => setFormDescription(e.target.value)}
                  placeholder="Descripción del proceso de selección..."
                  className="mt-1 w-full rounded-lg border border-slate-200 p-2 text-xs focus:border-slate-400 focus:outline-hidden"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700">
                  Resumen de cronograma / fases
                </label>
                <textarea
                  rows={2}
                  value={formSchedule}
                  onChange={(e) => setFormSchedule(e.target.value)}
                  placeholder="Fechas de inscripciones, pruebas escritas y resultados..."
                  className="mt-1 w-full rounded-lg border border-slate-200 p-2 text-xs focus:border-slate-400 focus:outline-hidden"
                />
              </div>

              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="formIsActive"
                  checked={formIsActive}
                  onChange={(e) => setFormIsActive(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 text-slate-900 focus:ring-slate-900"
                />
                <label htmlFor="formIsActive" className="font-medium text-slate-700">
                  Convocatoria activa en el catálogo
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
