import { useEffect, useState } from 'react'
import {
  AlertCircle,
  ExternalLink,
  Eye,
  Library,
  Loader2,
  Plus,
  RefreshCw,
  Search,
  ShieldAlert,
  X,
} from 'lucide-react'
import { EmptyState } from '../../../components/common/EmptyState'
import { ErrorState } from '../../../components/common/ErrorState'
import { LoadingSpinner } from '../../../components/common/LoadingSpinner'
import { academicService } from '../services/academicService'
import type {
  CreateOfficialSourceInput,
  DocumentType,
  OfficialSource,
  OfficialSourceScope,
  PaginationMeta,
  SelectionProcess,
  TeachingPosition,
} from '../types/academic.types'

const documentTypeLabels: Record<DocumentType, string> = {
  agreement: 'Acuerdo',
  technical_annex: 'Anexo Técnico',
  addendum: 'Adenda',
  amendment: 'Modificatorio',
  orientation_guide: 'Guía de Orientación',
  curricular_reference: 'Referente Curricular',
}

export function OfficialSourcesPage() {
  const [sources, setSources] = useState<OfficialSource[]>([])
  const [meta, setMeta] = useState<PaginationMeta | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Selection processes and teaching positions for assigning scopes
  const [selectionProcesses, setSelectionProcesses] = useState<SelectionProcess[]>([])
  const [positions, setPositions] = useState<TeachingPosition[]>([])

  // Filters
  const [searchTerm, setSearchTerm] = useState('')
  const [docTypeFilter, setDocTypeFilter] = useState<string>('')
  const [yearFilter, setYearFilter] = useState<string>('')
  const [page, setPage] = useState(1)

  // Create Source Modal
  const [isCreateOpen, setIsCreateOpen] = useState(false)
  const [createSubmitting, setCreateSubmitting] = useState(false)
  const [createError, setCreateError] = useState<string | null>(null)
  const [formTitle, setFormTitle] = useState('')
  const [formDocType, setFormDocType] = useState<DocumentType>('agreement')
  const [formEntity, setFormEntity] = useState('CNSC')
  const [formDocNumber, setFormDocNumber] = useState('')
  const [formDocYear, setFormDocYear] = useState<number>(new Date().getFullYear())
  const [formRefUrl, setFormRefUrl] = useState('')
  const [formPublishedAt, setFormPublishedAt] = useState('')
  const [formVersionLabel, setFormVersionLabel] = useState('v1.0')

  // Detail & Scopes Modal
  const [selectedSource, setSelectedSource] = useState<OfficialSource | null>(null)
  const [isDetailOpen, setIsDetailOpen] = useState(false)
  const [scopes, setScopes] = useState<OfficialSourceScope[]>([])
  const [scopesLoading, setScopesLoading] = useState(false)
  const [scopeActionError, setScopeActionError] = useState<string | null>(null)

  // Assign Scope Modal
  const [isAssignScopeOpen, setIsAssignScopeOpen] = useState(false)
  const [scopeProcessId, setScopeProcessId] = useState<number | ''>('')
  const [scopePositionId, setScopePositionId] = useState<number | ''>('')
  const [scopeEffectiveFrom, setScopeEffectiveFrom] = useState(
    new Date().toISOString().slice(0, 10)
  )
  const [scopeEffectiveUntil, setScopeEffectiveUntil] = useState('')
  const [scopeNotes, setScopeNotes] = useState('')
  const [assignSubmitting, setAssignSubmitting] = useState(false)

  // Revoke / Supersede Scope Sub-modal
  const [revokingScope, setRevokingScope] = useState<OfficialSourceScope | null>(null)
  const [revokeUntil, setRevokeUntil] = useState(new Date().toISOString().slice(0, 10))
  const [revokeNotes, setRevokeNotes] = useState('')
  const [revokeSubmitting, setRevokeSubmitting] = useState(false)

  const loadSources = async () => {
    try {
      setLoading(true)
      setError(null)
      const res = await academicService.getOfficialSources({
        document_type: docTypeFilter || undefined,
        document_year: yearFilter ? Number(yearFilter) : undefined,
        page,
        per_page: 10,
      })
      setSources(res.items)
      setMeta(res.meta ?? null)
    } catch (err: any) {
      setError(err.response?.data?.message ?? 'Error al cargar las fuentes oficiales.')
    } finally {
      setLoading(false)
    }
  }

  const loadSupportCatalogs = async () => {
    try {
      const [procsRes, posRes] = await Promise.all([
        academicService.getSelectionProcesses({ per_page: 100 }),
        academicService.getTeachingPositions({ per_page: 200 }),
      ])
      setSelectionProcesses(procsRes.items)
      setPositions(posRes.items)
    } catch {
      // Ignorar
    }
  }

  useEffect(() => {
    void loadSupportCatalogs()
  }, [])

  useEffect(() => {
    void loadSources()
  }, [docTypeFilter, yearFilter, page])

  const loadScopesForSource = async (sourceId: number) => {
    try {
      setScopesLoading(true)
      setScopeActionError(null)
      const res = await academicService.getOfficialSourceScopes({
        official_source_id: sourceId,
        per_page: 50,
      })
      setScopes(res.items)
    } catch (err: any) {
      setScopeActionError(err.response?.data?.message ?? 'Error al consultar alcances.')
    } finally {
      setScopesLoading(false)
    }
  }

  const openDetailModal = async (source: OfficialSource) => {
    setSelectedSource(source)
    setIsDetailOpen(true)
    await loadScopesForSource(source.id)
  }

  const handleCreateSourceSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!formTitle.trim() || !formEntity.trim() || !formVersionLabel.trim()) {
      setCreateError('Por favor completa todos los campos obligatorios.')
      return
    }

    try {
      setCreateSubmitting(true)
      setCreateError(null)

      const payload: CreateOfficialSourceInput = {
        title: formTitle.trim(),
        document_type: formDocType,
        issuing_entity: formEntity.trim(),
        document_number: formDocNumber.trim() || null,
        document_year: formDocYear ? Number(formDocYear) : null,
        reference_url: formRefUrl.trim() || null,
        published_at: formPublishedAt || null,
        version_label: formVersionLabel.trim(),
      }

      await academicService.createOfficialSource(payload)
      setIsCreateOpen(false)
      await loadSources()
    } catch (err: any) {
      setCreateError(err.response?.data?.message ?? 'Error al crear la fuente oficial.')
    } finally {
      setCreateSubmitting(false)
    }
  }

  const handleAssignScopeSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedSource || !scopeProcessId || !scopeEffectiveFrom) {
      setScopeActionError('Selecciona la convocatoria y la fecha de vigencia inicial.')
      return
    }

    try {
      setAssignSubmitting(true)
      setScopeActionError(null)

      await academicService.assignScope({
        official_source_id: selectedSource.id,
        selection_process_id: Number(scopeProcessId),
        teaching_position_id: scopePositionId ? Number(scopePositionId) : null,
        effective_from: scopeEffectiveFrom,
        effective_until: scopeEffectiveUntil || null,
        notes: scopeNotes.trim() || null,
      })

      setIsAssignScopeOpen(false)
      await loadScopesForSource(selectedSource.id)
    } catch (err: any) {
      setScopeActionError(err.response?.data?.message ?? 'Error al asignar el alcance.')
    } finally {
      setAssignSubmitting(false)
    }
  }

  const handleRevokeScopeSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!revokingScope || !revokeUntil) return

    try {
      setRevokeSubmitting(true)
      await academicService.revokeScope(revokingScope.id, {
        effective_until: revokeUntil,
        notes: revokeNotes.trim() || null,
      })
      setRevokingScope(null)
      if (selectedSource) {
        await loadScopesForSource(selectedSource.id)
      }
    } catch (err: any) {
      alert(err.response?.data?.message ?? 'Error al revocar el alcance.')
    } finally {
      setRevokeSubmitting(false)
    }
  }

  const filteredSources = sources.filter((item) => {
    if (!searchTerm.trim()) return true
    const term = searchTerm.toLowerCase()
    return (
      item.title.toLowerCase().includes(term) ||
      item.issuing_entity.toLowerCase().includes(term) ||
      (item.document_number && item.document_number.toLowerCase().includes(term))
    )
  })

  // Filter positions by selected process in scope modal
  const filteredPositionsForScope = positions.filter((pos) =>
    scopeProcessId ? pos.selection_process_id === Number(scopeProcessId) : true
  )

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-semibold tracking-wider text-slate-500 uppercase">
            Gestión Académica
          </p>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Fuentes Oficiales y Alcances Normativos
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Acuerdos, anexos técnicos y guías oficiales CNSC con registro inmutable y vigencias.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setFormTitle('')
            setFormDocType('agreement')
            setFormEntity('CNSC')
            setFormDocNumber('')
            setFormDocYear(new Date().getFullYear())
            setFormRefUrl('')
            setFormPublishedAt('')
            setFormVersionLabel('v1.0')
            setCreateError(null)
            setIsCreateOpen(true)
          }}
          className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-slate-800"
        >
          <Plus className="h-4 w-4" />
          <span>Nueva fuente oficial</span>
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
            placeholder="Buscar por título, entidad o número de acuerdo..."
            className="w-full rounded-lg border border-slate-200 bg-slate-50/50 pl-9 pr-3 py-2 text-sm text-slate-800 placeholder-slate-400 focus:border-slate-400 focus:bg-white focus:outline-hidden"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={docTypeFilter}
            onChange={(e) => {
              setDocTypeFilter(e.target.value)
              setPage(1)
            }}
            className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700"
          >
            <option value="">Todos los tipos</option>
            {Object.entries(documentTypeLabels).map(([key, label]) => (
              <option key={key} value={key}>
                {label}
              </option>
            ))}
          </select>

          <input
            type="number"
            value={yearFilter}
            onChange={(e) => {
              setYearFilter(e.target.value)
              setPage(1)
            }}
            placeholder="Año..."
            className="w-24 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 placeholder-slate-400"
          />

          <button
            type="button"
            onClick={loadSources}
            title="Refrescar lista"
            className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-100"
          >
            <RefreshCw className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Content State */}
      {loading ? (
        <LoadingSpinner message="Cargando fuentes oficiales..." />
      ) : error ? (
        <ErrorState message={error} onRetry={loadSources} />
      ) : filteredSources.length === 0 ? (
        <EmptyState
          title="No se encontraron fuentes oficiales"
          description={
            searchTerm || docTypeFilter || yearFilter
              ? 'No hay documentos normativos que coincidan con los filtros aplicados.'
              : 'Aún no se han registrado fuentes oficiales en el repositorio.'
          }
          icon={Library}
          action={{
            label: 'Crear primera fuente oficial',
            onClick: () => setIsCreateOpen(true),
          }}
        />
      ) : (
        /* Table */
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-slate-600">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-6 py-3.5">Tipo</th>
                  <th className="px-6 py-3.5">Título y número</th>
                  <th className="px-6 py-3.5">Entidad emisora</th>
                  <th className="px-6 py-3.5">Año</th>
                  <th className="px-6 py-3.5">Versión</th>
                  <th className="px-6 py-3.5">Enlace oficial</th>
                  <th className="px-6 py-3.5 text-right">Alcances</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredSources.map((item) => (
                  <tr key={item.id} className="transition hover:bg-slate-50/70">
                    <td className="px-6 py-4">
                      <span className="inline-flex rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-semibold text-indigo-700">
                        {documentTypeLabels[item.document_type] ?? item.document_type}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <p className="font-semibold text-slate-900">{item.title}</p>
                      {item.document_number && (
                        <p className="text-xs font-mono text-slate-500">
                          Doc: {item.document_number}
                        </p>
                      )}
                    </td>
                    <td className="px-6 py-4 text-xs">{item.issuing_entity}</td>
                    <td className="px-6 py-4 text-xs font-medium text-slate-700">
                      {item.document_year ?? '—'}
                    </td>
                    <td className="px-6 py-4">
                      <span className="font-mono text-xs text-slate-600 bg-slate-100 px-2 py-0.5 rounded-md">
                        {item.version_label}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      {item.reference_url ? (
                        <a
                          href={item.reference_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 hover:text-indigo-800"
                        >
                          <ExternalLink className="h-3.5 w-3.5" />
                          <span>Ver documento</span>
                        </a>
                      ) : (
                        <span className="text-xs text-slate-400">Sin URL</span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button
                        type="button"
                        onClick={() => void openDetailModal(item)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50"
                      >
                        <Eye className="h-3.5 w-3.5 text-slate-500" />
                        <span>Gestionar alcances</span>
                      </button>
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

      {/* Create Official Source Modal */}
      {isCreateOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs">
          <div className="relative w-full max-w-xl max-h-[90vh] overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-lg font-bold text-slate-900">
                Nueva Fuente Oficial / Documento Normativo
              </h3>
              <button
                type="button"
                onClick={() => setIsCreateOpen(false)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {createError && (
              <div className="mt-3 flex items-center gap-2 rounded-lg bg-red-50 p-3 text-xs text-red-700">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{createError}</span>
              </div>
            )}

            <form onSubmit={handleCreateSourceSubmit} className="mt-4 space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-700">
                  Título del documento oficial *
                </label>
                <input
                  type="text"
                  required
                  value={formTitle}
                  onChange={(e) => setFormTitle(e.target.value)}
                  placeholder="Ej. Acuerdo No. 0123 de 2026 - Concurso Docente"
                  className="mt-1 w-full rounded-lg border border-slate-200 p-2 text-xs focus:border-slate-400 focus:outline-hidden"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700">
                    Tipo de documento *
                  </label>
                  <select
                    required
                    value={formDocType}
                    onChange={(e) => setFormDocType(e.target.value as DocumentType)}
                    className="mt-1 w-full rounded-lg border border-slate-200 p-2 text-xs focus:border-slate-400 focus:outline-hidden"
                  >
                    {Object.entries(documentTypeLabels).map(([key, label]) => (
                      <option key={key} value={key}>
                        {label}
                      </option>
                    ))}
                  </select>
                </div>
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
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700">
                    Número de documento
                  </label>
                  <input
                    type="text"
                    value={formDocNumber}
                    onChange={(e) => setFormDocNumber(e.target.value)}
                    placeholder="Ej. 0123"
                    className="mt-1 w-full rounded-lg border border-slate-200 p-2 text-xs focus:border-slate-400 focus:outline-hidden"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700">Año</label>
                  <input
                    type="number"
                    min={1990}
                    max={2100}
                    value={formDocYear}
                    onChange={(e) => setFormDocYear(Number(e.target.value))}
                    className="mt-1 w-full rounded-lg border border-slate-200 p-2 text-xs focus:border-slate-400 focus:outline-hidden"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700">
                    Etiqueta versión *
                  </label>
                  <input
                    type="text"
                    required
                    value={formVersionLabel}
                    onChange={(e) => setFormVersionLabel(e.target.value)}
                    placeholder="Ej. v1.0"
                    className="mt-1 w-full rounded-lg border border-slate-200 p-2 text-xs focus:border-slate-400 focus:outline-hidden"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700">
                    Fecha de publicación oficial
                  </label>
                  <input
                    type="date"
                    value={formPublishedAt}
                    onChange={(e) => setFormPublishedAt(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-200 p-2 text-xs focus:border-slate-400 focus:outline-hidden"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700">
                    Enlace web de referencia (URL)
                  </label>
                  <input
                    type="url"
                    value={formRefUrl}
                    onChange={(e) => setFormRefUrl(e.target.value)}
                    placeholder="https://www.cnsc.gov.co/..."
                    className="mt-1 w-full rounded-lg border border-slate-200 p-2 text-xs focus:border-slate-400 focus:outline-hidden"
                  />
                </div>
              </div>

              <div className="mt-5 flex justify-end gap-2 border-t border-slate-100 pt-3">
                <button
                  type="button"
                  onClick={() => setIsCreateOpen(false)}
                  className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={createSubmitting}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-slate-800 disabled:opacity-50"
                >
                  {createSubmitting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                  <span>Guardar documento</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Scopes & Detail Modal */}
      {isDetailOpen && selectedSource && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs">
          <div className="relative w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <span className="text-xs font-semibold text-indigo-600 uppercase">
                  {documentTypeLabels[selectedSource.document_type]} · Versión {selectedSource.version_label}
                </span>
                <h3 className="text-lg font-bold text-slate-900">{selectedSource.title}</h3>
              </div>
              <button
                type="button"
                onClick={() => setIsDetailOpen(false)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Source Metadata Banner */}
            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4 rounded-xl border border-slate-100 bg-slate-50 p-3 text-xs text-slate-600">
              <div>
                <span className="text-slate-400 block">Emisor:</span>
                <span className="font-semibold text-slate-800">{selectedSource.issuing_entity}</span>
              </div>
              <div>
                <span className="text-slate-400 block">Año / Número:</span>
                <span className="font-semibold text-slate-800">
                  {selectedSource.document_year ?? '—'} / {selectedSource.document_number ?? '—'}
                </span>
              </div>
              <div>
                <span className="text-slate-400 block">Fecha publicación:</span>
                <span className="font-semibold text-slate-800">
                  {selectedSource.published_at ?? '—'}
                </span>
              </div>
              <div>
                <span className="text-slate-400 block">Enlace:</span>
                {selectedSource.reference_url ? (
                  <a
                    href={selectedSource.reference_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-medium text-indigo-600 hover:underline flex items-center gap-1"
                  >
                    <span>Abrir PDF/Web</span>
                    <ExternalLink className="h-3 w-3" />
                  </a>
                ) : (
                  <span>—</span>
                )}
              </div>
            </div>

            {/* Scopes Section */}
            <div className="mt-6">
              <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                <div>
                  <h4 className="text-sm font-bold text-slate-900">
                    Alcances normativos asignados
                  </h4>
                  <p className="text-xs text-slate-500">
                    Convocatorias y empleos donde este documento tiene vigencia jurídica.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setScopeProcessId(selectionProcesses[0]?.id ?? '')
                    setScopePositionId('')
                    setScopeEffectiveFrom(new Date().toISOString().slice(0, 10))
                    setScopeEffectiveUntil('')
                    setScopeNotes('')
                    setScopeActionError(null)
                    setIsAssignScopeOpen(true)
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white shadow-xs hover:bg-indigo-700"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Asignar alcance</span>
                </button>
              </div>

              {scopeActionError && (
                <div className="mt-3 rounded-lg bg-red-50 p-2.5 text-xs text-red-700">
                  {scopeActionError}
                </div>
              )}

              {scopesLoading ? (
                <div className="py-6 text-center text-xs text-slate-400">
                  <Loader2 className="h-4 w-4 animate-spin inline mr-1" />
                  Consultando alcances asignados...
                </div>
              ) : scopes.length === 0 ? (
                <div className="py-6 text-center text-xs text-slate-400 italic">
                  Esta fuente oficial aún no ha sido asignada a ninguna convocatoria o empleo.
                </div>
              ) : (
                <div className="mt-3 space-y-2">
                  {scopes.map((scope) => {
                    const statusStyles = {
                      active: 'bg-emerald-50 text-emerald-700 border-emerald-200',
                      superseded: 'bg-amber-50 text-amber-700 border-amber-200',
                      revoked: 'bg-red-50 text-red-700 border-red-200',
                    }[scope.status]

                    return (
                      <div
                        key={scope.id}
                        className="rounded-xl border border-slate-200 bg-white p-3.5 text-xs shadow-xs"
                      >
                        <div className="flex items-start justify-between">
                          <div>
                            <div className="flex items-center gap-2">
                              <span
                                className={`inline-flex rounded-full px-2 py-0.5 text-[10px] font-semibold border ${statusStyles}`}
                              >
                                {scope.status === 'active'
                                  ? 'Activo'
                                  : scope.status === 'superseded'
                                  ? 'Sustituido'
                                  : 'Revocado'}
                              </span>
                              <span className="font-semibold text-slate-900">
                                Convocatoria: {scope.selection_process?.code ?? `#${scope.selection_process_id}`}
                              </span>
                            </div>

                            {scope.teaching_position && (
                              <p className="mt-1 text-slate-600 font-medium">
                                Empleo específico: OPEC {scope.teaching_position.opec_code} -{' '}
                                {scope.teaching_position.title}
                              </p>
                            )}

                            <div className="mt-1.5 flex items-center gap-3 text-slate-500 text-[11px]">
                              <span>Vigencia desde: {scope.effective_from}</span>
                              {scope.effective_until && (
                                <span>Hasta: {scope.effective_until}</span>
                              )}
                            </div>

                            {scope.notes && (
                              <p className="mt-1 text-[11px] text-slate-500 italic">
                                Nota: {scope.notes}
                              </p>
                            )}
                          </div>

                          {scope.status === 'active' && (
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => {
                                  setRevokingScope(scope)
                                  setRevokeUntil(new Date().toISOString().slice(0, 10))
                                  setRevokeNotes('')
                                }}
                                className="rounded-md border border-red-200 bg-red-50 px-2 py-1 text-[11px] font-medium text-red-700 hover:bg-red-100"
                              >
                                Revocar vigencia
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    )
                  })}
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

      {/* Assign Scope Submodal */}
      {isAssignScopeOpen && selectedSource && (
        <div className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="relative w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-bold text-slate-900">
                Asignar Alcance a Convocatoria / Empleo
              </h3>
              <button
                type="button"
                onClick={() => setIsAssignScopeOpen(false)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleAssignScopeSubmit} className="mt-4 space-y-3.5 text-xs">
              <div>
                <label className="block font-semibold text-slate-700">
                  Convocatoria / Proceso de Selección *
                </label>
                <select
                  required
                  value={scopeProcessId}
                  onChange={(e) => {
                    setScopeProcessId(Number(e.target.value))
                    setScopePositionId('')
                  }}
                  className="mt-1 w-full rounded-lg border border-slate-200 p-2 text-xs focus:border-slate-400 focus:outline-hidden"
                >
                  <option value="">Selecciona la convocatoria...</option>
                  {selectionProcesses.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.code} - {p.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-700">
                  Empleo docente / OPEC específico (Opcional)
                </label>
                <select
                  value={scopePositionId}
                  onChange={(e) => setScopePositionId(e.target.value ? Number(e.target.value) : '')}
                  className="mt-1 w-full rounded-lg border border-slate-200 p-2 text-xs focus:border-slate-400 focus:outline-hidden"
                >
                  <option value="">Aplica a toda la convocatoria (General)</option>
                  {filteredPositionsForScope.map((pos) => (
                    <option key={pos.id} value={pos.id}>
                      OPEC {pos.opec_code} - {pos.title}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700">
                    Vigente desde *
                  </label>
                  <input
                    type="date"
                    required
                    value={scopeEffectiveFrom}
                    onChange={(e) => setScopeEffectiveFrom(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-200 p-2 text-xs focus:border-slate-400 focus:outline-hidden"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700">
                    Vigente hasta (Opcional)
                  </label>
                  <input
                    type="date"
                    value={scopeEffectiveUntil}
                    onChange={(e) => setScopeEffectiveUntil(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-200 p-2 text-xs focus:border-slate-400 focus:outline-hidden"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700">
                  Notas de alcance
                </label>
                <textarea
                  rows={2}
                  value={scopeNotes}
                  onChange={(e) => setScopeNotes(e.target.value)}
                  placeholder="Justificación jurídica o artículos aplicables..."
                  className="mt-1 w-full rounded-lg border border-slate-200 p-2 text-xs focus:border-slate-400 focus:outline-hidden"
                />
              </div>

              <div className="mt-5 flex justify-end gap-2 border-t border-slate-100 pt-3">
                <button
                  type="button"
                  onClick={() => setIsAssignScopeOpen(false)}
                  className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={assignSubmitting}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-indigo-700 disabled:opacity-50"
                >
                  {assignSubmitting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                  <span>Guardar alcance</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Revoke Scope Submodal */}
      {revokingScope && (
        <div className="fixed inset-0 z-70 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="relative w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
            <div className="flex items-center gap-2 text-red-600 border-b border-slate-100 pb-3">
              <ShieldAlert className="h-5 w-5" />
              <h3 className="text-base font-bold text-slate-900">
                Revocar vigencia de alcance
              </h3>
            </div>

            <form onSubmit={handleRevokeScopeSubmit} className="mt-4 space-y-3.5 text-xs">
              <div>
                <label className="block font-semibold text-slate-700">
                  Fecha final de vigencia *
                </label>
                <input
                  type="date"
                  required
                  value={revokeUntil}
                  onChange={(e) => setRevokeUntil(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-200 p-2 text-xs focus:border-slate-400 focus:outline-hidden"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700">
                  Motivo de revocación
                </label>
                <textarea
                  rows={2}
                  value={revokeNotes}
                  onChange={(e) => setRevokeNotes(e.target.value)}
                  placeholder="Ej. Derogado por resolución o cambio normativo..."
                  className="mt-1 w-full rounded-lg border border-slate-200 p-2 text-xs focus:border-slate-400 focus:outline-hidden"
                />
              </div>

              <div className="mt-5 flex justify-end gap-2 border-t border-slate-100 pt-3">
                <button
                  type="button"
                  onClick={() => setRevokingScope(null)}
                  className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={revokeSubmitting}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-red-600 px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-red-700 disabled:opacity-50"
                >
                  {revokeSubmitting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                  <span>Confirmar revocación</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
