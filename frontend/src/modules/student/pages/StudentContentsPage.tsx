import React, { useEffect, useState } from 'react'
import {
  BookOpen,
  Search,
  Filter,
  FolderTree,
  ChevronLeft,
  ChevronRight,
  ArrowLeft,
  RefreshCw,
  AlertCircle,
  FileText,
  Calendar,
  GraduationCap,
} from 'lucide-react'
import { useStudentProfiles } from '../../../hooks/useStudentProfiles'
import { ContentAttachmentsList } from '../../contents/components/ContentAttachmentsList'
import { MarkdownViewer } from '../../contents/components/MarkdownViewer'
import type { Content, ContentType } from '../../contents/types/contents.types'
import { studentService } from '../services/studentService'
import type {
  StudentCompetencyItem,
  StudentTopicItem,
} from '../types/student.types'

export const StudentContentsPage: React.FC = () => {
  const { activeProfile } = useStudentProfiles()

  const [contents, setContents] = useState<Content[]>([])
  const [meta, setMeta] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Catálogos curriculares del estudiante
  const [competencies, setCompetencies] = useState<StudentCompetencyItem[]>([])
  const [topics, setTopics] = useState<StudentTopicItem[]>([])

  // Filtros
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedType, setSelectedType] = useState<string>('')
  const [selectedCompetencyId, setSelectedCompetencyId] = useState<string>('')
  const [selectedTopicId, setSelectedTopicId] = useState<string>('')
  const [currentPage, setCurrentPage] = useState(1)

  // Estado de lectura
  const [readingContent, setReadingContent] = useState<Content | null>(null)
  const [readingLoading, setReadingLoading] = useState(false)

  // Carga de competencias y temas
  useEffect(() => {
    if (!activeProfile) return

    const loadCurriculum = async () => {
      try {
        const [compRes, topRes] = await Promise.all([
          studentService.getCompetenciesProgress(),
          studentService.getTopicsProgress(),
        ])
        setCompetencies(compRes.competencies ?? [])
        setTopics(topRes.topics ?? [])
      } catch {
        // Ignorar
      }
    }

    void loadCurriculum()
  }, [activeProfile?.id])

  // Carga de contenidos
  const loadContents = async (page = currentPage) => {
    if (!activeProfile) {
      setContents([])
      setLoading(false)
      return
    }

    try {
      setLoading(true)
      setError(null)

      const filters: {
        page: number
        per_page: number
        search?: string
        content_type?: ContentType
        topic_id?: number
      } = {
        page,
        per_page: 8,
      }

      if (searchTerm.trim()) filters.search = searchTerm.trim()
      if (selectedType) filters.content_type = selectedType as ContentType
      if (selectedTopicId) filters.topic_id = Number(selectedTopicId)

      const res = await studentService.getContents(filters)
      setContents(res.items)
      setMeta(res.meta ?? null)
      setCurrentPage(page)
    } catch (err: unknown) {
      const e = err as { response?: { data?: { message?: string } }; message?: string }
      setError(
        e.response?.data?.message ||
          e.message ||
          'Error al cargar el material de estudio para tu perfil.'
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void loadContents(1)
  }, [activeProfile?.id])

  const handleApplyFilters = (e: React.FormEvent) => {
    e.preventDefault()
    void loadContents(1)
  }

  const handleOpenReading = async (content: Content) => {
    try {
      setReadingLoading(true)
      const full = await studentService.getContent(content.id)
      setReadingContent(full)
    } catch (err: unknown) {
      const e = err as { response?: { data?: { message?: string } }; message?: string }
      setError(
        e.response?.data?.message ||
          e.message ||
          'No fue posible cargar el detalle del contenido seleccionado.'
      )
    } finally {
      setReadingLoading(false)
    }
  }

  const getTypeBadge = (type: string) => {
    switch (type) {
      case 'official_reference':
        return (
          <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-indigo-100 text-indigo-800">
            Referencia Oficial
          </span>
        )
      case 'study_guide':
        return (
          <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800">
            Guía de Estudio
          </span>
        )
      case 'summary':
        return (
          <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-sky-100 text-sky-800">
            Resumen Teórico
          </span>
        )
      case 'example':
        return (
          <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-100 text-amber-800">
            Caso Práctico
          </span>
        )
      default:
        return (
          <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-100 text-slate-700">
            {type}
          </span>
        )
    }
  }

  // Vista de lectura completa
  if (readingContent) {
    return (
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Barra superior de retorno */}
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={() => setReadingContent(null)}
            className="inline-flex items-center gap-2 px-3.5 py-2 text-sm font-semibold text-slate-700 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 transition shadow-xs"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Volver al Catálogo</span>
          </button>
        </div>

        {/* Encabezado del contenido */}
        <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-xs space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            {getTypeBadge(readingContent.content_type)}
            <span
              className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                readingContent.scope_type === 'common'
                  ? 'bg-slate-100 text-slate-700'
                  : 'bg-purple-100 text-purple-800'
              }`}
            >
              {readingContent.scope_type === 'common' ? 'Material Común' : 'Material Específico'}
            </span>
          </div>

          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 leading-tight">
            {readingContent.title}
          </h1>

          <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center gap-4 text-xs text-slate-500">
            {readingContent.topic && (
              <div className="flex items-center gap-1.5 font-medium text-slate-700">
                <FolderTree className="w-4 h-4 text-indigo-600" />
                <span>[{readingContent.topic.code}] {readingContent.topic.name}</span>
              </div>
            )}
            {readingContent.official_source && (
              <div>
                Fuente: <strong className="text-slate-800">{readingContent.official_source.title}</strong>
              </div>
            )}
            <div className="flex items-center gap-1 text-slate-400">
              <Calendar className="w-3.5 h-3.5" />
              <span>Actualizado: {readingContent.updated_at ? new Date(readingContent.updated_at).toLocaleDateString() : 'N/A'}</span>
            </div>
          </div>
        </div>

        {/* Cuerpo del contenido renderizado con MarkdownViewer */}
        <div className="bg-white p-6 sm:p-10 rounded-3xl border border-slate-200 shadow-xs">
          <MarkdownViewer content={readingContent.body_markdown} />
        </div>

        {/* Adjuntos del contenido */}
        {readingContent.attachments && readingContent.attachments.length > 0 && (
          <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-xs space-y-3">
            <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
              <FileText className="w-4 h-4 text-indigo-600" />
              <span>Anexos y Documentos de Estudio</span>
            </h3>
            <ContentAttachmentsList
              attachments={readingContent.attachments}
              canManage={false}
            />
          </div>
        )}
      </div>
    )
  }

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      {/* Encabezado */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-xs">
        <div>
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-indigo-50 text-indigo-600 rounded-xl">
              <BookOpen className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-slate-900">Material de Estudio</h1>
              <p className="text-sm text-slate-500">
                Guías teóricas, referencias normativas y casos prácticos oficiales para tu perfil docente.
              </p>
            </div>
          </div>
        </div>

        {activeProfile && (
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-indigo-50 border border-indigo-100 text-xs text-indigo-800 font-semibold self-start sm:self-center">
            <GraduationCap className="w-4 h-4 text-indigo-600" />
            <span>Perfil: {activeProfile.name}</span>
          </div>
        )}
      </div>

      {/* Alerta de Error */}
      {error && (
        <div className="p-4 bg-red-50 border-l-4 border-red-500 rounded-xl flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
          <div className="flex-1 text-sm text-red-700">{error}</div>
          <button onClick={() => setError(null)} className="text-red-400 hover:text-red-600 font-bold">
            ×
          </button>
        </div>
      )}

      {!activeProfile && (
        <div className="p-8 bg-amber-50 border border-amber-200 rounded-2xl text-center space-y-3">
          <GraduationCap className="w-12 h-12 text-amber-600 mx-auto" />
          <h3 className="text-lg font-bold text-amber-900">
            Selecciona un perfil de preparación para explorar el material
          </h3>
          <p className="text-sm text-amber-700 max-w-md mx-auto">
            Los contenidos teóricos se filtran según la especialidad y el temario de tu perfil activo.
          </p>
        </div>
      )}

      {/* Barra de Filtros */}
      {activeProfile && (
        <form
          onSubmit={handleApplyFilters}
          className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-4"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
            <div className="relative md:col-span-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              <input
                type="text"
                placeholder="Buscar por título o contenido..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-9 pr-3 py-2 text-sm border border-slate-300 rounded-xl focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div>
              <select
                value={selectedCompetencyId}
                onChange={(e) => {
                  setSelectedCompetencyId(e.target.value)
                  setSelectedTopicId('')
                }}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl focus:ring-2 focus:ring-indigo-500"
              >
                <option value="">Todas las competencias</option>
                {competencies.map((comp) => (
                  <option key={comp.competency_id} value={comp.competency_id}>
                    {comp.code ? `[${comp.code}] ` : ''}
                    {comp.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <select
                value={selectedTopicId}
                onChange={(e) => setSelectedTopicId(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl focus:ring-2 focus:ring-indigo-500"
              >
                <option value="">Todos los temas</option>
                {(selectedCompetencyId
                  ? topics.filter((t) => t.competency_id === Number(selectedCompetencyId))
                  : topics
                ).map((top) => (
                  <option key={top.topic_id} value={top.topic_id}>
                    {top.code ? `[${top.code}] ` : ''}
                    {top.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <select
                value={selectedType}
                onChange={(e) => setSelectedType(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl focus:ring-2 focus:ring-indigo-500"
              >
                <option value="">Todos los tipos</option>
                <option value="study_guide">Guías de Estudio</option>
                <option value="official_reference">Referencias Oficiales</option>
                <option value="summary">Resúmenes Teóricos</option>
                <option value="example">Casos Prácticos</option>
              </select>
            </div>
          </div>

          <div className="flex items-center justify-between pt-1">
            <div className="text-xs text-slate-400">
              {meta ? `${meta.total} contenidos disponibles en este perfil` : ''}
            </div>

            <div className="flex gap-2">
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-xl transition"
              >
                <Filter className="w-3.5 h-3.5" />
                <span>Aplicar Filtros</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setSearchTerm('')
                  setSelectedType('')
                  setSelectedCompetencyId('')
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
      )}

      {/* Listado de Contenidos */}
      {activeProfile && (
        <div className="space-y-4">
          {loading ? (
            <div className="p-12 text-center text-slate-500 bg-white rounded-2xl border border-slate-200">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600 mx-auto mb-2"></div>
              Cargando guías y material de estudio...
            </div>
          ) : contents.length === 0 ? (
            <div className="p-12 text-center text-slate-400 bg-white rounded-2xl border border-slate-200">
              <BookOpen className="w-12 h-12 mx-auto mb-3 opacity-40" />
              <p className="text-base font-semibold text-slate-600">
                No hay contenidos que coincidan con tu búsqueda
              </p>
              <p className="text-sm mt-1">Prueba restableciendo los filtros o buscando otros temas.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {contents.map((c) => (
                <div
                  key={c.id}
                  className="p-5 rounded-2xl border border-slate-200 bg-white hover:border-indigo-200 hover:shadow-xs transition flex flex-col justify-between gap-4"
                >
                  <div className="space-y-2.5">
                    <div className="flex flex-wrap items-center gap-2">
                      {getTypeBadge(c.content_type)}
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                          c.scope_type === 'common'
                            ? 'bg-slate-100 text-slate-700'
                            : 'bg-purple-100 text-purple-800'
                        }`}
                      >
                        {c.scope_type === 'common' ? 'Común' : 'Específico'}
                      </span>
                    </div>

                    <h3 className="text-base font-bold text-slate-900 leading-snug">
                      {c.title}
                    </h3>

                    {c.topic && (
                      <div className="flex items-center gap-1.5 text-xs text-slate-500 font-medium">
                        <FolderTree className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                        <span className="truncate">[{c.topic.code}] {c.topic.name}</span>
                      </div>
                    )}

                    {c.official_source && (
                      <p className="text-[11px] text-slate-400 truncate">
                        Fuente: {c.official_source.title}
                      </p>
                    )}
                  </div>

                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                    <span className="text-[11px] text-slate-400">
                      {c.attachments && c.attachments.length > 0
                        ? `${c.attachments.length} archivo(s) anexo(s)`
                        : 'Lectura teórica'}
                    </span>

                    <button
                      type="button"
                      disabled={readingLoading}
                      onClick={() => handleOpenReading(c)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl transition shadow-xs disabled:opacity-50"
                    >
                      <span>Estudiar</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Paginación */}
          {meta && meta.last_page > 1 && (
            <div className="p-4 bg-white rounded-2xl border border-slate-200 flex items-center justify-between text-xs text-slate-600">
              <div>
                Página <strong>{meta.current_page}</strong> de <strong>{meta.last_page}</strong> ({meta.total} contenidos)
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
      )}
    </div>
  )
}
