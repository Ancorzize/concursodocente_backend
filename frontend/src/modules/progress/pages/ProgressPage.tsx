import React, { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  TrendingUp,
  BarChart2,
  Layers,
  BookOpen,
  Sparkles,
  Clock,
  RotateCcw,
  AlertCircle,
  ArrowRight,
  Eye,
  Calendar,
  CheckCircle2,
  XCircle,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react'
import { useStudentProfiles } from '../../../hooks/useStudentProfiles'
import { EvaluationDetailModal } from '../../evaluations/components/EvaluationDetailModal'
import type {
  EvaluationFilters,
  PaginationMeta,
  StudentEvaluationItem,
} from '../../evaluations/types/evaluation.types'
import { ProgressCompetenciesSection } from '../components/ProgressCompetenciesSection'
import { ProgressOverviewSection } from '../components/ProgressOverviewSection'
import { ProgressRecommendationsSection } from '../components/ProgressRecommendationsSection'
import { ProgressTopicsSection } from '../components/ProgressTopicsSection'
import { progressService } from '../services/progressService'
import type {
  ProgressCompetenciesResponse,
  ProgressOverviewResponse,
  ProgressRecommendationsResponse,
  ProgressTopicsResponse,
} from '../types/progress.types'

type ProgressTab =
  | 'overview'
  | 'competencies'
  | 'topics'
  | 'recommendations'
  | 'history'

export const ProgressPage: React.FC = () => {
  const { activeProfile, loading: profileLoading } = useStudentProfiles()

  const [activeTab, setActiveTab] = useState<ProgressTab>('overview')

  // Estados de datos
  const [overviewData, setOverviewData] = useState<ProgressOverviewResponse | null>(null)
  const [competenciesData, setCompetenciesData] =
    useState<ProgressCompetenciesResponse | null>(null)
  const [topicsData, setTopicsData] = useState<ProgressTopicsResponse | null>(null)
  const [recommendationsData, setRecommendationsData] =
    useState<ProgressRecommendationsResponse | null>(null)

  // Estado del historial de evaluaciones
  const [historyItems, setHistoryItems] = useState<StudentEvaluationItem[]>([])
  const [historyPagination, setHistoryPagination] = useState<PaginationMeta>({
    current_page: 1,
    per_page: 10,
    total: 0,
    last_page: 1,
  })
  const [historyFilters, setHistoryFilters] = useState<EvaluationFilters>({})
  const [selectedEvaluation, setSelectedEvaluation] =
    useState<StudentEvaluationItem | null>(null)

  // Estados de carga y error
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const loadTabData = useCallback(
    async (tab: ProgressTab) => {
      if (!activeProfile) return

      try {
        setLoading(true)
        setError(null)

        if (tab === 'overview') {
          const res = await progressService.getOverview()
          setOverviewData(res)
        } else if (tab === 'competencies') {
          const res = await progressService.getCompetencies()
          setCompetenciesData(res)
        } else if (tab === 'topics') {
          const res = await progressService.getTopics()
          setTopicsData(res)
        } else if (tab === 'recommendations') {
          const res = await progressService.getRecommendations()
          setRecommendationsData(res)
        } else if (tab === 'history') {
          const res = await progressService.getHistory(historyFilters)
          setHistoryItems(res.items)
          setHistoryPagination(res.meta)
        }
      } catch (err: any) {
        setError(
          err.response?.data?.message ??
            'No fue posible consultar la información de progreso académico.'
        )
      } finally {
        setLoading(false)
      }
    },
    [activeProfile, historyFilters]
  )

  useEffect(() => {
    if (activeProfile) {
      loadTabData(activeTab)
    }
  }, [activeProfile, activeTab, loadTabData])

  const formatDate = (dateStr: string | null) => {
    if (!dateStr) return '-'
    const d = new Date(dateStr)
    return d.toLocaleDateString('es-CO', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    })
  }

  if (profileLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="w-8 h-8 border-3 border-indigo-600 border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  if (!activeProfile) {
    return (
      <div className="max-w-4xl mx-auto py-8">
        <div className="bg-amber-50 border border-amber-200 rounded-3xl p-6 sm:p-8 text-amber-900 shadow-sm">
          <div className="flex items-start gap-4">
            <div className="p-3 bg-amber-100 rounded-2xl text-amber-700 shrink-0">
              <AlertCircle className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-amber-900">
                Perfil de preparación no seleccionado
              </h3>
              <p className="mt-1.5 text-sm text-amber-800 leading-relaxed">
                El seguimiento de progreso académico se calcula a partir de las competencias y
                temas asociados a tu perfil activo. Configura tu perfil para visualizar tus
                estadísticas y recomendaciones.
              </p>
              <div className="mt-5">
                <Link
                  to="/estudiante/perfil"
                  className="inline-flex items-center gap-2 px-5 py-2.5 bg-amber-700 hover:bg-amber-800 text-white font-semibold text-sm rounded-xl transition-colors shadow-sm"
                >
                  <span>Seleccionar Perfil Activo</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-6xl mx-auto space-y-8 pb-12">
      {/* Cabecera Principal */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 rounded-3xl p-6 sm:p-8 text-white shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-white/10 text-indigo-200 text-xs font-semibold rounded-full mb-3">
            <TrendingUp className="w-3.5 h-3.5 text-amber-300" />
            <span>Monitoreo de Aprendizaje</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white">
            Mi Progreso Académico
          </h1>
          <p className="mt-1 text-slate-300 text-sm max-w-xl leading-relaxed">
            Analiza tu evolución por competencias, identifica temas prioritarios de estudio y
            consulta las recomendaciones generadas para tu perfil.
          </p>
        </div>

        <div className="bg-white/10 backdrop-blur-md rounded-2xl p-4 border border-white/10 text-xs shrink-0 max-w-xs">
          <div className="text-indigo-200 font-medium">Perfil Activo:</div>
          <div className="font-bold text-white text-sm truncate mt-0.5">
            {activeProfile.name}
          </div>
          <div className="text-slate-300 text-[11px] truncate mt-0.5">
            {activeProfile.knowledge_area} • {activeProfile.education_level}
          </div>
        </div>
      </div>

      {/* Navegación por Pestañas */}
      <div className="flex flex-wrap items-center gap-2 p-1.5 bg-white border border-slate-200 rounded-2xl shadow-sm text-xs font-semibold">
        <button
          type="button"
          onClick={() => setActiveTab('overview')}
          className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl transition-all ${
            activeTab === 'overview'
              ? 'bg-indigo-600 text-white shadow-sm'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
          }`}
        >
          <BarChart2 className="w-4 h-4" />
          <span>Resumen General</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('competencies')}
          className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl transition-all ${
            activeTab === 'competencies'
              ? 'bg-indigo-600 text-white shadow-sm'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
          }`}
        >
          <Layers className="w-4 h-4" />
          <span>Competencias</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('topics')}
          className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl transition-all ${
            activeTab === 'topics'
              ? 'bg-indigo-600 text-white shadow-sm'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
          }`}
        >
          <BookOpen className="w-4 h-4" />
          <span>Temas Curriculares</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('recommendations')}
          className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl transition-all ${
            activeTab === 'recommendations'
              ? 'bg-indigo-600 text-white shadow-sm'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
          }`}
        >
          <Sparkles className="w-4 h-4" />
          <span>Recomendaciones</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('history')}
          className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl transition-all ${
            activeTab === 'history'
              ? 'bg-indigo-600 text-white shadow-sm'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
          }`}
        >
          <Clock className="w-4 h-4" />
          <span>Historial de Actividad</span>
        </button>

        <button
          type="button"
          onClick={() => loadTabData(activeTab)}
          disabled={loading}
          className="ml-auto p-2 text-slate-500 hover:text-slate-900 hover:bg-slate-50 rounded-xl transition-colors"
          title="Actualizar datos"
        >
          <RotateCcw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
        </button>
      </div>

      {error && (
        <div className="p-4 bg-red-50 text-red-700 text-sm rounded-2xl border border-red-200 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-red-500" />
          <span>{error}</span>
        </div>
      )}

      {/* Contenido según pestaña */}
      {loading && !overviewData && !competenciesData && !topicsData && !recommendationsData ? (
        <div className="bg-white rounded-3xl p-12 text-center border border-slate-200 text-slate-400">
          <div className="w-8 h-8 border-3 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto mb-2" />
          <p className="text-sm">Consultando indicadores de progreso...</p>
        </div>
      ) : (
        <>
          {activeTab === 'overview' && overviewData && (
            <ProgressOverviewSection data={overviewData} />
          )}

          {activeTab === 'competencies' && competenciesData && (
            <ProgressCompetenciesSection data={competenciesData} />
          )}

          {activeTab === 'topics' && topicsData && (
            <ProgressTopicsSection data={topicsData} />
          )}

          {activeTab === 'recommendations' && recommendationsData && (
            <ProgressRecommendationsSection data={recommendationsData} />
          )}

          {activeTab === 'history' && (
            <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden space-y-4">
              <div className="p-5 border-b border-slate-100 flex items-center justify-between">
                <div>
                  <h3 className="text-base font-bold text-slate-900">
                    Historial de Evaluaciones y Sesiones
                  </h3>
                  <p className="text-xs text-slate-500">
                    Registro de calificaciones obtenidas en tus pruebas.
                  </p>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm text-slate-600">
                  <thead className="bg-slate-50 text-xs uppercase font-semibold text-slate-500 border-b border-slate-200">
                    <tr>
                      <th className="px-6 py-3.5">ID / Fecha</th>
                      <th className="px-6 py-3.5">Modalidad</th>
                      <th className="px-6 py-3.5">Prueba</th>
                      <th className="px-6 py-3.5">Preguntas</th>
                      <th className="px-6 py-3.5">Calificación</th>
                      <th className="px-6 py-3.5 text-right">Acción</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {historyItems.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="px-6 py-10 text-center text-slate-400 text-xs">
                          No hay evaluaciones registradas en este perfil.
                        </td>
                      </tr>
                    ) : (
                      historyItems.map((item) => (
                        <tr key={item.id} className="hover:bg-slate-50/70">
                          <td className="px-6 py-4">
                            <div className="font-bold text-slate-900 text-xs">
                              Eval #{item.id}
                            </div>
                            <div className="text-[11px] text-slate-400 flex items-center gap-1 mt-0.5">
                              <Calendar className="w-3 h-3" />
                              <span>{formatDate(item.evaluated_at || item.finished_at)}</span>
                            </div>
                          </td>

                          <td className="px-6 py-4 text-xs font-semibold">
                            {item.attempt_type === 'simulation' ? (
                              <span className="text-indigo-600">Simulacro Formal</span>
                            ) : (
                              <span className="text-slate-600">Práctica Libre</span>
                            )}
                          </td>

                          <td className="px-6 py-4 text-xs text-slate-800">
                            {item.simulation?.title || 'Práctica Libre'}
                          </td>

                          <td className="px-6 py-4 text-xs">
                            {item.correct_answers} / {item.total_questions}
                          </td>

                          <td className="px-6 py-4">
                            <div className="font-bold text-slate-900 text-xs">
                              {Math.round(item.percentage)}%
                            </div>
                            {item.passed === true ? (
                              <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700">
                                <CheckCircle2 className="w-3 h-3" />
                                <span>Aprobado</span>
                              </span>
                            ) : item.passed === false ? (
                              <span className="inline-flex items-center gap-1 text-[10px] font-bold text-rose-700">
                                <XCircle className="w-3 h-3" />
                                <span>No Aprobado</span>
                              </span>
                            ) : null}
                          </td>

                          <td className="px-6 py-4 text-right">
                            <button
                              type="button"
                              onClick={() => setSelectedEvaluation(item)}
                              className="inline-flex items-center gap-1 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold transition-colors"
                            >
                              <Eye className="w-3.5 h-3.5" />
                              <span>Detalle</span>
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>

              {historyPagination.last_page > 1 && (
                <div className="px-6 py-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                  <div>
                    Página {historyPagination.current_page} de {historyPagination.last_page}
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      disabled={historyPagination.current_page <= 1}
                      onClick={() => {
                        const newPage = historyPagination.current_page - 1
                        setHistoryFilters((prev) => ({ ...prev, page: newPage }))
                        progressService.getHistory({ ...historyFilters, page: newPage }).then((r) => {
                          setHistoryItems(r.items)
                          setHistoryPagination(r.meta)
                        })
                      }}
                      className="p-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 disabled:opacity-40"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      disabled={historyPagination.current_page >= historyPagination.last_page}
                      onClick={() => {
                        const newPage = historyPagination.current_page + 1
                        setHistoryFilters((prev) => ({ ...prev, page: newPage }))
                        progressService.getHistory({ ...historyFilters, page: newPage }).then((r) => {
                          setHistoryItems(r.items)
                          setHistoryPagination(r.meta)
                        })
                      }}
                      className="p-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 disabled:opacity-40"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </>
      )}

      {/* Modal de Detalle */}
      {selectedEvaluation && (
        <EvaluationDetailModal
          evaluation={selectedEvaluation}
          onClose={() => setSelectedEvaluation(null)}
        />
      )}
    </div>
  )
}
export default ProgressPage
