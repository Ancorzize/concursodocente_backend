import React, { useEffect, useState } from 'react'
import {
  BookOpen,
  Plus,
  Search,
  Filter,
  CheckCircle2,
  XCircle,
  Eye,
  Edit2,
  Trash2,
  AlertCircle,
  Send,
  PowerOff,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  FolderTree,
} from 'lucide-react'
import { academicService } from '../../academic/services/academicService'
import type {
  OfficialSource,
  PaginationMeta,
  PreparationProfile,
  Topic,
} from '../../academic/types/academic.types'
import { ContentDetailModal } from '../components/ContentDetailModal'
import { ContentFormModal } from '../components/ContentFormModal'
import { contentService } from '../services/contentService'
import type {
  Content,
  ContentScopeType,
  ContentType,
} from '../types/contents.types'

export const ContentsPage: React.FC = () => {
  const [contents, setContents] = useState<Content[]>([])
  const [meta, setMeta] = useState<PaginationMeta | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [successMessage, setSuccessMessage] = useState<string | null>(null)

  // Catálogos
  const [topics, setTopics] = useState<Topic[]>([])
  const [profiles, setProfiles] = useState<PreparationProfile[]>([])
  const [officialSources, setOfficialSources] = useState<OfficialSource[]>([])

  // Filtros
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedContentType, setSelectedContentType] = useState<string>('')
  const [selectedScopeType, setSelectedScopeType] = useState<string>('')
  const [selectedStatus, setSelectedStatus] = useState<string>('')
  const [selectedProfileId, setSelectedProfileId] = useState<string>('')
  const [selectedTopicId, setSelectedTopicId] = useState<string>('')
  const [currentPage, setCurrentPage] = useState(1)

  // Modales
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [isDetailOpen, setIsDetailOpen] = useState(false)
  const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState(false)
  const [selectedContent, setSelectedContent] = useState<Content | null>(null)
  const [contentToDelete, setContentToDelete] = useState<Content | null>(null)
  const [actionLoading, setActionLoading] = useState(false)

  // Carga de catálogos una sola vez
  const loadCatalogs = async () => {
    try {
      const [topRes, profRes, sourcesRes] = await Promise.all([
        academicService.getTopics({ per_page: 100 }),
        academicService.getPreparationProfiles({ per_page: 100 }),
        academicService.getOfficialSources({ per_page: 100 }),
      ])
      setTopics(topRes.items)
      setProfiles(profRes.items)
      setOfficialSources(sourcesRes.items)
    } catch {
      // Ignorar errores menores de catálogos
    }
  }

  // Carga de contenidos con filtros
  const loadContents = async (page = currentPage) => {
    try {
      setLoading(true)
      setError(null)

      const filters: {
        page: number
        per_page: number
        search?: string
        content_type?: ContentType
        scope_type?: ContentScopeType
        is_published?: boolean
        preparation_profile_id?: number
        topic_id?: number
      } = {
        page,
        per_page: 10,
      }

      if (searchTerm.trim()) filters.search = searchTerm.trim()
      if (selectedContentType) filters.content_type = selectedContentType as ContentType
      if (selectedScopeType) filters.scope_type = selectedScopeType as ContentScopeType
      if (selectedStatus === 'published') filters.is_published = true
      if (selectedStatus === 'unpublished') filters.is_published = false
      if (selectedProfileId) filters.preparation_profile_id = Number(selectedProfileId)
      if (selectedTopicId) filters.topic_id = Number(selectedTopicId)

      const res = await contentService.getContents(filters)
      setContents(res.items)
      setMeta(res.meta ?? null)
      setCurrentPage(page)
    } catch (err: unknown) {
      const e = err as { response?: { data?: { message?: string } }; message?: string }
      setError(e.response?.data?.message || e.message || 'Error al cargar los contenidos educativos.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void loadCatalogs()
    void loadContents(1)
  }, [])

  const handleApplyFilters = (e: React.FormEvent) => {
    e.preventDefault()
    void loadContents(1)
  }

  const handleOpenCreateModal = () => {
    setSelectedContent(null)
    setIsFormOpen(true)
  }

  const handleOpenEditModal = async (content: Content) => {
    try {
      setActionLoading(true)
      const full = await contentService.getContent(content.id)
      setSelectedContent(full)
      setIsFormOpen(true)
    } catch {
      setSelectedContent(content)
      setIsFormOpen(true)
    } finally {
      setActionLoading(false)
    }
  }

  const handleOpenDetailModal = async (content: Content) => {
    try {
      setActionLoading(true)
      const full = await contentService.getContent(content.id)
      setSelectedContent(full)
      setIsDetailOpen(true)
    } catch {
      setSelectedContent(content)
      setIsDetailOpen(true)
    } finally {
      setActionLoading(false)
    }
  }

  const handleTogglePublish = async (content: Content) => {
    try {
      setActionLoading(true)
      setError(null)
      if (content.is_published) {
        await contentService.deactivateContent(content.id)
        setSuccessMessage(`El contenido "${content.title}" ha sido despublicado (oculto).`)
      } else {
        await contentService.publishContent(content.id)
        setSuccessMessage(`El contenido "${content.title}" ha sido publicado correctamente.`)
      }
      await loadContents(currentPage)
    } catch (err: unknown) {
      const e = err as { response?: { data?: { message?: string } }; message?: string }
      setError(e.response?.data?.message || e.message || 'Error al modificar estado de publicación.')
    } finally {
      setActionLoading(false)
    }
  }

  const handleOpenDeleteConfirm = (content: Content) => {
    setContentToDelete(content)
    setIsDeleteConfirmOpen(true)
  }

  const handleConfirmDelete = async () => {
    if (!contentToDelete) return

    try {
      setActionLoading(true)
      setError(null)
      await contentService.deleteContent(contentToDelete.id)
      setSuccessMessage(`Contenido "${contentToDelete.title}" eliminado correctamente.`)
      setIsDeleteConfirmOpen(false)
      setContentToDelete(null)
      await loadContents(1)
    } catch (err: unknown) {
      const e = err as { response?: { data?: { message?: string } }; message?: string }
      setError(e.response?.data?.message || e.message || 'Error al eliminar el contenido.')
    } finally {
      setActionLoading(false)
    }
  }

  const getTypeBadge = (type: string) => {
    switch (type) {
      case 'official_reference':
        return (
          <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-indigo-100 text-indigo-800 border border-indigo-200">
            Referencia Oficial
          </span>
        )
      case 'study_guide':
        return (
          <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800 border border-emerald-200">
            Guía de Estudio
          </span>
        )
      case 'summary':
        return (
          <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-sky-100 text-sky-800 border border-sky-200">
            Resumen Teórico
          </span>
        )
      case 'example':
        return (
          <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-amber-100 text-amber-800 border border-amber-200">
            Caso Práctico
          </span>
        )
      default:
        return (
          <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-slate-100 text-slate-800">
            {type}
          </span>
        )
    }
  }

  const getScopeBadge = (scope: string) => {
    return scope === 'common' ? (
      <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-slate-100 text-slate-700 border border-slate-200">
        Común
      </span>
    ) : (
      <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-purple-100 text-purple-800 border border-purple-200">
        Específico
      </span>
    )
  }

  return (
    <div className="space-y-6">
      {/* Encabezado */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-xs">
        <div>
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-indigo-50 text-indigo-600 rounded-xl">
              <BookOpen className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-slate-900">Contenidos Educativos</h1>
              <p className="text-sm text-slate-500">
                Administración y publicación de guías teóricas y material de estudio en Markdown.
              </p>
            </div>
          </div>
        </div>

        <button
          onClick={handleOpenCreateModal}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl shadow-xs transition"
        >
          <Plus className="w-4 h-4" />
          <span>Nuevo Contenido</span>
        </button>
      </div>

      {/* Alertas */}
      {error && (
        <div className="p-4 bg-red-50 border-l-4 border-red-500 rounded-xl flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
          <div className="flex-1 text-sm text-red-700">{error}</div>
          <button onClick={() => setError(null)} className="text-red-400 hover:text-red-600 font-bold">
            ×
          </button>
        </div>
      )}

      {successMessage && (
        <div className="p-4 bg-emerald-50 border-l-4 border-emerald-500 rounded-xl flex items-start gap-3">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
          <div className="flex-1 text-sm text-emerald-700">{successMessage}</div>
          <button onClick={() => setSuccessMessage(null)} className="text-emerald-400 hover:text-emerald-600 font-bold">
            ×
          </button>
        </div>
      )}

      {/* Barra de Filtros */}
      <form
        onSubmit={handleApplyFilters}
        className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-4"
      >
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div className="relative md:col-span-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
            <input
              type="text"
              placeholder="Buscar por título o texto..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-3 py-2 text-sm border border-slate-300 rounded-xl focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div>
            <select
              value={selectedContentType}
              onChange={(e) => setSelectedContentType(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl focus:ring-2 focus:ring-indigo-500"
            >
              <option value="">Todos los tipos de contenido</option>
              <option value="study_guide">Guía de Estudio</option>
              <option value="official_reference">Referencia Oficial</option>
              <option value="summary">Resumen Teórico</option>
              <option value="example">Caso / Ejemplo</option>
            </select>
          </div>

          <div>
            <select
              value={selectedScopeType}
              onChange={(e) => setSelectedScopeType(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl focus:ring-2 focus:ring-indigo-500"
            >
              <option value="">Todos los alcances</option>
              <option value="common">Común (Transversal)</option>
              <option value="specific">Específico (Por Perfil)</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 md:grid-cols-4 gap-3 pt-1">
          <div>
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-indigo-500"
            >
              <option value="">Todos los estados</option>
              <option value="published">Publicados</option>
              <option value="unpublished">Borradores / Ocultos</option>
            </select>
          </div>

          <div>
            <select
              value={selectedProfileId}
              onChange={(e) => setSelectedProfileId(e.target.value)}
              className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-indigo-500"
            >
              <option value="">Todos los perfiles de preparación</option>
              {profiles.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.code} - {p.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <select
              value={selectedTopicId}
              onChange={(e) => setSelectedTopicId(e.target.value)}
              className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-indigo-500"
            >
              <option value="">Todos los temas</option>
              {topics.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.code} - {t.name}
                </option>
              ))}
            </select>
          </div>

          <div className="flex gap-2">
            <button
              type="submit"
              className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-xl transition"
            >
              <Filter className="w-3.5 h-3.5" />
              <span>Filtrar</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setSearchTerm('')
                setSelectedContentType('')
                setSelectedScopeType('')
                setSelectedStatus('')
                setSelectedProfileId('')
                setSelectedTopicId('')
                void loadContents(1)
              }}
              title="Restablecer filtros"
              className="p-2 border border-slate-200 text-slate-600 hover:bg-slate-100 rounded-xl transition"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
          </div>
        </div>
      </form>

      {/* Tabla de Contenidos */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-slate-500">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600 mx-auto mb-2"></div>
            Cargando contenidos educativos...
          </div>
        ) : contents.length === 0 ? (
          <div className="p-12 text-center text-slate-400">
            <BookOpen className="w-12 h-12 mx-auto mb-3 opacity-40" />
            <p className="text-base font-semibold text-slate-600">No se encontraron contenidos</p>
            <p className="text-sm mt-1">
              {searchTerm || selectedContentType || selectedScopeType || selectedStatus
                ? 'Prueba ajustando los criterios de búsqueda o filtros.'
                : 'Comienza redactando el primer contenido teórico del concurso.'}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-slate-600">
              <thead className="border-b border-slate-200 bg-slate-50/80 text-xs font-semibold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-5 py-3.5">Título del Contenido</th>
                  <th className="px-4 py-3.5">Tipo y Alcance</th>
                  <th className="px-4 py-3.5">Tema Curricular</th>
                  <th className="px-4 py-3.5">Perfiles Vinculados</th>
                  <th className="px-4 py-3.5">Estado</th>
                  <th className="px-5 py-3.5 text-right">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {contents.map((c) => (
                  <tr key={c.id} className="hover:bg-slate-50/70 transition">
                    <td className="px-5 py-4 min-w-[240px]">
                      <p className="font-semibold text-slate-900 line-clamp-1">{c.title}</p>
                      {c.slug && (
                        <p className="text-[11px] font-mono text-slate-400 line-clamp-1">
                          /{c.slug}
                        </p>
                      )}
                    </td>

                    <td className="px-4 py-4 whitespace-nowrap">
                      <div className="flex flex-col gap-1 items-start">
                        {getTypeBadge(c.content_type)}
                        {getScopeBadge(c.scope_type)}
                      </div>
                    </td>

                    <td className="px-4 py-4">
                      {c.topic ? (
                        <div className="flex items-center gap-1 text-xs">
                          <FolderTree className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                          <span className="font-semibold text-slate-800">[{c.topic.code}]</span>
                          <span className="line-clamp-1 text-slate-600">{c.topic.name}</span>
                        </div>
                      ) : (
                        <span className="text-xs text-slate-400">Sin tema asignado</span>
                      )}
                    </td>

                    <td className="px-4 py-4 max-w-xs">
                      {c.preparation_profiles && c.preparation_profiles.length > 0 ? (
                        <div className="flex flex-wrap gap-1">
                          {c.preparation_profiles.slice(0, 2).map((p) => (
                            <span
                              key={p.id}
                              className="text-[10px] px-1.5 py-0.5 rounded bg-slate-100 text-slate-700 font-medium"
                            >
                              {p.code}
                            </span>
                          ))}
                          {c.preparation_profiles.length > 2 && (
                            <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-100 text-slate-500">
                              +{c.preparation_profiles.length - 2}
                            </span>
                          )}
                        </div>
                      ) : (
                        <span className="text-xs text-slate-400 italic">Transversal</span>
                      )}
                    </td>

                    <td className="px-4 py-4 whitespace-nowrap">
                      {c.is_published ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800">
                          <CheckCircle2 className="w-3.5 h-3.5" /> Publicado
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-100 text-slate-600">
                          <XCircle className="w-3.5 h-3.5" /> Borrador
                        </span>
                      )}
                    </td>

                    <td className="px-5 py-4 whitespace-nowrap text-right">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => handleOpenDetailModal(c)}
                          title="Ver detalle y Markdown"
                          className="p-1.5 text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition"
                        >
                          <Eye className="w-4 h-4" />
                        </button>

                        <button
                          type="button"
                          onClick={() => handleOpenEditModal(c)}
                          title="Editar contenido"
                          className="p-1.5 text-slate-500 hover:text-amber-600 hover:bg-amber-50 rounded-lg transition"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>

                        <button
                          type="button"
                          disabled={actionLoading}
                          onClick={() => handleTogglePublish(c)}
                          title={c.is_published ? 'Despublicar contenido' : 'Publicar contenido'}
                          className={`p-1.5 rounded-lg transition ${
                            c.is_published
                              ? 'text-emerald-600 hover:text-amber-600 hover:bg-amber-50'
                              : 'text-slate-400 hover:text-emerald-600 hover:bg-emerald-50'
                          }`}
                        >
                          {c.is_published ? (
                            <PowerOff className="w-4 h-4" />
                          ) : (
                            <Send className="w-4 h-4" />
                          )}
                        </button>

                        <button
                          type="button"
                          onClick={() => handleOpenDeleteConfirm(c)}
                          title="Eliminar contenido"
                          className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Paginación */}
        {meta && meta.last_page > 1 && (
          <div className="px-6 py-4 border-t border-slate-200 bg-slate-50 flex items-center justify-between text-xs text-slate-600">
            <div>
              Mostrando página <strong>{meta.current_page}</strong> de <strong>{meta.last_page}</strong> ({meta.total} contenidos totales)
            </div>

            <div className="flex items-center gap-2">
              <button
                disabled={currentPage <= 1 || loading}
                onClick={() => loadContents(currentPage - 1)}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 disabled:opacity-40 transition"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
                <span>Anterior</span>
              </button>

              <button
                disabled={currentPage >= meta.last_page || loading}
                onClick={() => loadContents(currentPage + 1)}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 disabled:opacity-40 transition"
              >
                <span>Siguiente</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Modal de Creación / Edición */}
      <ContentFormModal
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        content={selectedContent}
        topics={topics}
        profiles={profiles}
        officialSources={officialSources}
        onSaved={() => {
          setSuccessMessage(
            selectedContent
              ? 'Contenido educativo actualizado exitosamente.'
              : 'Contenido educativo creado exitosamente.'
          )
          void loadContents(currentPage)
        }}
      />

      {/* Modal de Detalle */}
      <ContentDetailModal
        isOpen={isDetailOpen}
        onClose={() => setIsDetailOpen(false)}
        content={selectedContent}
      />

      {/* Modal de Confirmación de Eliminación */}
      {isDeleteConfirmOpen && contentToDelete && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl max-w-md w-full overflow-hidden border border-slate-200 p-6 text-center space-y-4">
            <div className="w-12 h-12 bg-red-100 text-red-600 rounded-full flex items-center justify-center mx-auto">
              <Trash2 className="w-6 h-6" />
            </div>

            <h3 className="text-lg font-bold text-slate-900">¿Eliminar Contenido Educativo?</h3>

            <p className="text-sm text-slate-500 leading-relaxed">
              Estás a punto de eliminar el contenido{' '}
              <strong className="text-slate-800 font-semibold">
                "{contentToDelete.title}"
              </strong>
              . El registro se eliminará de forma lógica del catálogo administrativo.
            </p>

            <div className="pt-2 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setIsDeleteConfirmOpen(false)}
                className="px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 rounded-xl transition"
              >
                Cancelar
              </button>
              <button
                type="button"
                disabled={actionLoading}
                onClick={handleConfirmDelete}
                className="px-4 py-2 text-sm font-semibold text-white bg-red-600 hover:bg-red-700 rounded-xl transition shadow-xs disabled:opacity-50"
              >
                {actionLoading ? 'Eliminando...' : 'Sí, Eliminar'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
