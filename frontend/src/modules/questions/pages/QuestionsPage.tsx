import React, { useEffect, useState, useMemo } from 'react'
import {
  FileQuestion,
  Plus,
  Search,
  Filter,
  CheckCircle2,
  XCircle,
  Eye,
  Edit2,
  Trash2,
  AlertCircle,
  PowerOff,
  Power,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  FolderTree,
  GitBranch,
} from 'lucide-react'
import { academicService } from '../../academic/services/academicService'
import type {
  AssessmentComponent,
  Competency,
  OfficialSource,
  PaginationMeta,
  PreparationProfile,
  SelectionProcess,
  TeachingPosition,
  Topic,
} from '../../academic/types/academic.types'
import { QuestionDetailModal } from '../components/QuestionDetailModal'
import { QuestionFormModal } from '../components/QuestionFormModal'
import { questionService } from '../services/questionService'
import type {
  Question,
  QuestionFilters,
  QuestionScopeType,
} from '../types/questions.types'

export const QuestionsPage: React.FC = () => {
  const [questions, setQuestions] = useState<Question[]>([])
  const [meta, setMeta] = useState<PaginationMeta | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [successMessage, setSuccessMessage] = useState<string | null>(null)

  // Catálogos
  const [competencies, setCompetencies] = useState<Competency[]>([])
  const [topics, setTopics] = useState<Topic[]>([])
  const [profiles, setProfiles] = useState<PreparationProfile[]>([])
  const [components, setComponents] = useState<AssessmentComponent[]>([])
  const [selectionProcesses, setSelectionProcesses] = useState<SelectionProcess[]>([])
  const [teachingPositions, setTeachingPositions] = useState<TeachingPosition[]>([])
  const [officialSources, setOfficialSources] = useState<OfficialSource[]>([])

  // Filtros
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedCompetencyId, setSelectedCompetencyId] = useState<string>('')
  const [selectedTopicId, setSelectedTopicId] = useState<string>('')
  const [selectedProfileId, setSelectedProfileId] = useState<string>('')
  const [selectedScope, setSelectedScope] = useState<string>('')
  const [selectedDifficulty, setSelectedDifficulty] = useState<string>('')
  const [selectedStatus, setSelectedStatus] = useState<string>('')
  const [currentPage, setCurrentPage] = useState(1)

  // Modales
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [isDetailOpen, setIsDetailOpen] = useState(false)
  const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState(false)
  const [selectedQuestion, setSelectedQuestion] = useState<Question | null>(null)
  const [questionToDelete, setQuestionToDelete] = useState<Question | null>(null)
  const [actionLoading, setActionLoading] = useState(false)

  // Cargar catálogos una vez
  const loadCatalogs = async () => {
    try {
      const [compRes, topRes, profRes, compyRes, procRes, posRes, srcRes] = await Promise.all([
        academicService.getCompetencies({ per_page: 100 }),
        academicService.getTopics({ per_page: 100 }),
        academicService.getPreparationProfiles({ per_page: 100 }),
        academicService.getAssessmentComponents({ per_page: 100 }),
        academicService.getSelectionProcesses({ per_page: 100 }),
        academicService.getTeachingPositions({ per_page: 100 }),
        academicService.getOfficialSources({ per_page: 100 }),
      ])
      setCompetencies(compRes.items)
      setTopics(topRes.items)
      setProfiles(profRes.items)
      setComponents(compyRes ?? [])
      setSelectionProcesses(procRes.items)
      setTeachingPositions(posRes.items)
      setOfficialSources(srcRes.items)
    } catch {
      // Ignorar errores menores de catálogos
    }
  }

  // Cargar preguntas con filtros de backend
  const loadQuestions = async (page = currentPage) => {
    try {
      setLoading(true)
      setError(null)

      const filters: QuestionFilters = {
        page,
        per_page: 10,
      }

      if (searchTerm.trim()) filters.search = searchTerm.trim()
      if (selectedCompetencyId) filters.competency_id = Number(selectedCompetencyId)
      if (selectedTopicId) filters.topic_id = Number(selectedTopicId)
      if (selectedProfileId) filters.preparation_profile_id = Number(selectedProfileId)
      if (selectedScope) filters.scope_type = selectedScope as QuestionScopeType
      if (selectedDifficulty) filters.difficulty = selectedDifficulty
      if (selectedStatus === 'active') filters.is_active = true
      if (selectedStatus === 'inactive') filters.is_active = false

      const res = await questionService.getQuestions(filters)
      setQuestions(res.items)
      setMeta(res.meta ?? null)
      setCurrentPage(page)
    } catch (err: unknown) {
      const e = err as { response?: { data?: { message?: string } }; message?: string }
      setError(e.response?.data?.message || e.message || 'Error al cargar el banco de preguntas.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void loadCatalogs()
    void loadQuestions(1)
  }, [])

  // Temas filtrados en el dropdown de filtros según la competencia elegida
  const filteredTopicsForFilter = useMemo(() => {
    if (!selectedCompetencyId) return topics
    return topics.filter((t) => t.competency_id === Number(selectedCompetencyId))
  }, [topics, selectedCompetencyId])

  const handleApplyFilters = (e: React.FormEvent) => {
    e.preventDefault()
    void loadQuestions(1)
  }

  const handleOpenCreateModal = () => {
    setSelectedQuestion(null)
    setIsFormOpen(true)
  }

  const handleOpenEditModal = async (question: Question) => {
    try {
      setActionLoading(true)
      const full = await questionService.getQuestion(question.id)
      setSelectedQuestion(full)
      setIsFormOpen(true)
    } catch {
      setSelectedQuestion(question)
      setIsFormOpen(true)
    } finally {
      setActionLoading(false)
    }
  }

  const handleOpenDetailModal = async (question: Question) => {
    try {
      setActionLoading(true)
      const full = await questionService.getQuestion(question.id)
      setSelectedQuestion(full)
      setIsDetailOpen(true)
    } catch {
      setSelectedQuestion(question)
      setIsDetailOpen(true)
    } finally {
      setActionLoading(false)
    }
  }

  const handleToggleActive = async (question: Question) => {
    try {
      setActionLoading(true)
      setError(null)
      if (question.is_active) {
        await questionService.deactivateQuestion(question.id)
        setSuccessMessage(`Pregunta #${question.id} desactivada correctamente.`)
      } else {
        await questionService.activateQuestion(question.id)
        setSuccessMessage(`Pregunta #${question.id} activada exitosamente para prácticas y simulacros.`)
      }
      await loadQuestions(currentPage)
    } catch (err: unknown) {
      const e = err as { response?: { data?: { message?: string } }; message?: string }
      setError(
        e.response?.data?.message || e.message || 'Error al modificar el estado de la pregunta.'
      )
    } finally {
      setActionLoading(false)
    }
  }

  const handleOpenDeleteConfirm = (question: Question) => {
    setQuestionToDelete(question)
    setIsDeleteConfirmOpen(true)
  }

  const handleConfirmDelete = async () => {
    if (!questionToDelete) return

    try {
      setActionLoading(true)
      setError(null)
      await questionService.deleteQuestion(questionToDelete.id)
      setSuccessMessage(`Pregunta #${questionToDelete.id} eliminada correctamente del banco.`)
      setIsDeleteConfirmOpen(false)
      setQuestionToDelete(null)
      await loadQuestions(1)
    } catch (err: unknown) {
      const e = err as { response?: { data?: { message?: string } }; message?: string }
      setError(e.response?.data?.message || e.message || 'Error al eliminar la pregunta.')
    } finally {
      setActionLoading(false)
    }
  }

  const getDifficultyBadge = (diff?: string | null) => {
    switch (diff?.toLowerCase()) {
      case 'baja':
        return (
          <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-100 text-emerald-800">
            Baja
          </span>
        )
      case 'media':
        return (
          <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-sky-100 text-sky-800">
            Media
          </span>
        )
      case 'alta':
        return (
          <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-amber-100 text-amber-800">
            Alta
          </span>
        )
      default:
        return (
          <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-slate-100 text-slate-600">
            {diff || 'N/A'}
          </span>
        )
    }
  }

  return (
    <div className="space-y-6">
      {/* Encabezado */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-xs">
        <div>
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-indigo-50 text-indigo-600 rounded-xl">
              <FileQuestion className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-slate-900">Banco de Preguntas</h1>
              <p className="text-sm text-slate-500">
                Ítems de evaluación, justificaciones pedagógicas y control de versiones por snapshoting.
              </p>
            </div>
          </div>
        </div>

        <button
          onClick={handleOpenCreateModal}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl shadow-xs transition"
        >
          <Plus className="w-4 h-4" />
          <span>Nueva Pregunta</span>
        </button>
      </div>

      {/* Alertas de Feedback */}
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
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
          <div className="relative md:col-span-2">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
            <input
              type="text"
              placeholder="Buscar por enunciado o justificación..."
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
                setSelectedTopicId('') // Reset tema
              }}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl focus:ring-2 focus:ring-indigo-500"
            >
              <option value="">Todas las competencias</option>
              {competencies.map((comp) => (
                <option key={comp.id} value={comp.id}>
                  [{comp.code}] {comp.name}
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
              <option value="">Todos los temas curriculares</option>
              {filteredTopicsForFilter.map((top) => (
                <option key={top.id} value={top.id}>
                  [{top.code}] {top.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-3 pt-1">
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
              value={selectedScope}
              onChange={(e) => setSelectedScope(e.target.value)}
              className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-indigo-500"
            >
              <option value="">Todos los alcances</option>
              <option value="common">Común</option>
              <option value="specific">Específico</option>
            </select>
          </div>

          <div>
            <select
              value={selectedDifficulty}
              onChange={(e) => setSelectedDifficulty(e.target.value)}
              className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-indigo-500"
            >
              <option value="">Todas las dificultades</option>
              <option value="baja">Baja</option>
              <option value="media">Media</option>
              <option value="alta">Alta</option>
            </select>
          </div>

          <div>
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-indigo-500"
            >
              <option value="">Todos los estados</option>
              <option value="active">Activas</option>
              <option value="inactive">Inactivas</option>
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
                setSelectedCompetencyId('')
                setSelectedTopicId('')
                setSelectedProfileId('')
                setSelectedScope('')
                setSelectedDifficulty('')
                setSelectedStatus('')
                void loadQuestions(1)
              }}
              title="Restablecer filtros"
              className="p-2 border border-slate-200 text-slate-600 hover:bg-slate-100 rounded-xl transition"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
          </div>
        </div>
      </form>

      {/* Tabla del Banco de Preguntas */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-slate-500">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600 mx-auto mb-2"></div>
            Cargando preguntas de evaluación...
          </div>
        ) : questions.length === 0 ? (
          <div className="p-12 text-center text-slate-400">
            <FileQuestion className="w-12 h-12 mx-auto mb-3 opacity-40" />
            <p className="text-base font-semibold text-slate-600">No se encontraron preguntas</p>
            <p className="text-sm mt-1">
              {searchTerm || selectedCompetencyId || selectedTopicId || selectedProfileId
                ? 'Prueba ajustando los filtros de búsqueda.'
                : 'Registra la primera pregunta en el banco de evaluación.'}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-slate-600">
              <thead className="border-b border-slate-200 bg-slate-50/80 text-xs font-semibold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-5 py-3.5">Enunciado / Pregunta</th>
                  <th className="px-4 py-3.5">Competencia y Tema</th>
                  <th className="px-4 py-3.5">Alcance / Dificultad</th>
                  <th className="px-3 py-3.5 text-center">Versión</th>
                  <th className="px-4 py-3.5">Estado</th>
                  <th className="px-5 py-3.5 text-right">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {questions.map((q) => (
                  <tr key={q.id} className="hover:bg-slate-50/70 transition">
                    <td className="px-5 py-4 max-w-md">
                      <div className="flex items-center gap-1.5 mb-1 font-mono text-[10px] text-slate-400">
                        <span className="font-bold text-slate-600">ID #{q.id}</span>
                        <span>·</span>
                        <span>{q.options?.length || 0} opciones</span>
                      </div>
                      <p className="font-semibold text-slate-900 line-clamp-2 leading-snug">
                        {q.statement}
                      </p>
                    </td>

                    <td className="px-4 py-4 max-w-xs">
                      {q.competency && (
                        <p className="text-xs font-semibold text-slate-800 line-clamp-1">
                          [{q.competency.code}] {q.competency.name}
                        </p>
                      )}
                      {q.topic && (
                        <div className="flex items-center gap-1 text-[11px] text-slate-500 mt-0.5 line-clamp-1">
                          <FolderTree className="w-3 h-3 text-indigo-500 shrink-0" />
                          <span>[{q.topic.code}] {q.topic.name}</span>
                        </div>
                      )}
                    </td>

                    <td className="px-4 py-4 whitespace-nowrap">
                      <div className="flex flex-col gap-1 items-start">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border ${
                            q.scope_type === 'common'
                              ? 'bg-slate-100 text-slate-700 border-slate-200'
                              : 'bg-purple-100 text-purple-800 border-purple-200'
                          }`}
                        >
                          {q.scope_type === 'common' ? 'Común' : 'Específico'}
                        </span>
                        {getDifficultyBadge(q.difficulty)}
                      </div>
                    </td>

                    <td className="px-3 py-4 text-center whitespace-nowrap">
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md font-mono text-xs font-bold bg-indigo-50 text-indigo-700 border border-indigo-100">
                        <GitBranch className="w-3 h-3" />
                        v{q.version}
                      </span>
                    </td>

                    <td className="px-4 py-4 whitespace-nowrap">
                      {q.is_active ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800">
                          <CheckCircle2 className="w-3.5 h-3.5" /> Activa
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-100 text-slate-600">
                          <XCircle className="w-3.5 h-3.5" /> Inactiva
                        </span>
                      )}
                    </td>

                    <td className="px-5 py-4 whitespace-nowrap text-right">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => handleOpenDetailModal(q)}
                          title="Ver detalle de la pregunta"
                          className="p-1.5 text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition"
                        >
                          <Eye className="w-4 h-4" />
                        </button>

                        <button
                          type="button"
                          onClick={() => handleOpenEditModal(q)}
                          title="Editar pregunta"
                          className="p-1.5 text-slate-500 hover:text-amber-600 hover:bg-amber-50 rounded-lg transition"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>

                        <button
                          type="button"
                          disabled={actionLoading}
                          onClick={() => handleToggleActive(q)}
                          title={q.is_active ? 'Desactivar pregunta' : 'Activar pregunta'}
                          className={`p-1.5 rounded-lg transition ${
                            q.is_active
                              ? 'text-emerald-600 hover:text-amber-600 hover:bg-amber-50'
                              : 'text-slate-400 hover:text-emerald-600 hover:bg-emerald-50'
                          }`}
                        >
                          {q.is_active ? (
                            <PowerOff className="w-4 h-4" />
                          ) : (
                            <Power className="w-4 h-4" />
                          )}
                        </button>

                        <button
                          type="button"
                          onClick={() => handleOpenDeleteConfirm(q)}
                          title="Eliminar pregunta"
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
              Mostrando página <strong>{meta.current_page}</strong> de <strong>{meta.last_page}</strong> ({meta.total} preguntas registradas)
            </div>

            <div className="flex items-center gap-2">
              <button
                disabled={currentPage <= 1 || loading}
                onClick={() => loadQuestions(currentPage - 1)}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 disabled:opacity-40 transition"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
                <span>Anterior</span>
              </button>

              <button
                disabled={currentPage >= meta.last_page || loading}
                onClick={() => loadQuestions(currentPage + 1)}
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
      <QuestionFormModal
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        question={selectedQuestion}
        competencies={competencies}
        topics={topics}
        profiles={profiles}
        components={components}
        selectionProcesses={selectionProcesses}
        teachingPositions={teachingPositions}
        officialSources={officialSources}
        onSaved={() => {
          setSuccessMessage(
            selectedQuestion
              ? 'Pregunta actualizada exitosamente en el banco.'
              : 'Pregunta creada y registrada exitosamente en el banco.'
          )
          void loadQuestions(currentPage)
        }}
      />

      {/* Modal de Detalle */}
      <QuestionDetailModal
        isOpen={isDetailOpen}
        onClose={() => setIsDetailOpen(false)}
        question={selectedQuestion}
      />

      {/* Modal de Confirmación de Eliminación */}
      {isDeleteConfirmOpen && questionToDelete && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl max-w-md w-full overflow-hidden border border-slate-200 p-6 text-center space-y-4">
            <div className="w-12 h-12 bg-red-100 text-red-600 rounded-full flex items-center justify-center mx-auto">
              <Trash2 className="w-6 h-6" />
            </div>

            <h3 className="text-lg font-bold text-slate-900">¿Eliminar Pregunta del Banco?</h3>

            <p className="text-sm text-slate-500 leading-relaxed">
              Estás a punto de eliminar la pregunta{' '}
              <strong className="text-slate-800 font-semibold">#{questionToDelete.id}</strong>:{' '}
              <span className="italic">"{questionToDelete.statement.slice(0, 100)}..."</span>.
              La pregunta y sus opciones de respuesta se eliminarán lógicamente del banco.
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
