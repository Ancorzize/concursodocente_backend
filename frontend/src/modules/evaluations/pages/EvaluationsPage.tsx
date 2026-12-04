import React, { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ClipboardCheck,
  Calendar,
  CheckCircle2,
  XCircle,
  Eye,
  RotateCcw,
  AlertCircle,
  Clock,
  Filter,
  Layers,
  ArrowRight,
  FileCheck,
  Sparkles,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react'
import { useStudentProfiles } from '../../../hooks/useStudentProfiles'
import { EvaluationDetailModal } from '../components/EvaluationDetailModal'
import { evaluationService } from '../services/evaluationService'
import type {
  PaginationMeta,
  StudentEvaluationItem,
} from '../types/evaluation.types'

export const EvaluationsPage: React.FC = () => {
  const { activeProfile, loading: profileLoading } = useStudentProfiles()

  const [evaluations, setEvaluations] = useState<StudentEvaluationItem[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Filtros
  const [attemptTypeFilter, setAttemptTypeFilter] = useState<
    'practice' | 'simulation' | undefined
  >(undefined)
  const [fromDate, setFromDate] = useState<string>('')
  const [toDate, setToDate] = useState<string>('')

  // Paginación
  const [pagination, setPagination] = useState<PaginationMeta>({
    current_page: 1,
    per_page: 10,
    total: 0,
    last_page: 1,
  })

  // Modal de detalle
  const [selectedEvaluation, setSelectedEvaluation] =
    useState<StudentEvaluationItem | null>(null)

  // Carga de historial
  const loadEvaluations = useCallback(
    async (
      page = 1,
      type = attemptTypeFilter,
      from = fromDate,
      to = toDate
    ) => {
      if (!activeProfile) return

      try {
        setLoading(true)
        setError(null)

        const res = await evaluationService.getEvaluationHistory({
          page,
          per_page: 10,
          attempt_type: type,
          from_date: from || undefined,
          to_date: to || undefined,
        })

        setEvaluations(res.items)
        setPagination(res.meta)
      } catch (err: any) {
        setError(
          err.response?.data?.message ??
            'No fue posible consultar el historial de evaluaciones.'
        )
      } finally {
        setLoading(false)
      }
    },
    [activeProfile, attemptTypeFilter, fromDate, toDate]
  )

  useEffect(() => {
    if (activeProfile) {
      loadEvaluations(1, attemptTypeFilter, fromDate, toDate)
    }
  }, [activeProfile, loadEvaluations, attemptTypeFilter, fromDate, toDate])

  const formatDate = (dateStr: string | null) => {
    if (!dateStr) return '-'
    const d = new Date(dateStr)
    return d.toLocaleDateString('es-CO', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
  }

  const formatDuration = (seconds: number | null) => {
    if (!seconds) return '-'
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    if (mins > 0) return `${mins}m ${secs}s`
    return `${secs}s`
  }

  const handleClearFilters = () => {
    setAttemptTypeFilter(undefined)
    setFromDate('')
    setToDate('')
    loadEvaluations(1, undefined, '', '')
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
                Perfil de preparación no configurado
              </h3>
              <p className="mt-1.5 text-sm text-amber-800 leading-relaxed">
                El historial consolidado de evaluaciones se organiza en torno a tu perfil de
                preparación activo. Selecciona o activa un perfil para acceder a tus resultados.
              </p>
              <div className="mt-5">
                <Link
                  to="/estudiante/perfil"
                  className="inline-flex items-center gap-2 px-5 py-2.5 bg-amber-700 hover:bg-amber-800 text-white font-semibold text-sm rounded-xl transition-colors shadow-sm"
                >
                  <span>Seleccionar Perfil</span>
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
            <ClipboardCheck className="w-3.5 h-3.5 text-amber-300" />
            <span>Registro Oficial de Resultados</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white">
            Mis Evaluaciones Académicas
          </h1>
          <p className="mt-1 text-slate-300 text-sm max-w-xl leading-relaxed">
            Consulta el historial consolidado de todas tus pruebas finalizadas, tanto prácticas
            libres como simulacros formales cronometrados.
          </p>
        </div>

        <div className="bg-white/10 backdrop-blur-md rounded-2xl p-4 border border-white/10 text-xs shrink-0 max-w-xs">
          <div className="text-indigo-200 font-medium">Perfil Activo:</div>
          <div className="font-bold text-white text-sm truncate mt-0.5">
            {activeProfile.name}
          </div>
          <div className="text-slate-300 text-[11px] truncate mt-0.5">
            {activeProfile.knowledge_area}
          </div>
        </div>
      </div>

      {/* Barra de Filtros */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-5 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          {/* Filtro por tipo de examen */}
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-slate-400" />
            <span className="text-xs font-bold text-slate-700 uppercase tracking-wider">
              Modalidad:
            </span>
            <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl text-xs font-medium">
              <button
                type="button"
                onClick={() => setAttemptTypeFilter(undefined)}
                className={`px-3 py-1.5 rounded-lg transition-colors ${
                  attemptTypeFilter === undefined
                    ? 'bg-white text-slate-900 shadow-sm font-semibold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Todas
              </button>
              <button
                type="button"
                onClick={() => setAttemptTypeFilter('simulation')}
                className={`px-3 py-1.5 rounded-lg transition-colors ${
                  attemptTypeFilter === 'simulation'
                    ? 'bg-indigo-600 text-white shadow-sm font-semibold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Simulacros Formales
              </button>
              <button
                type="button"
                onClick={() => setAttemptTypeFilter('practice')}
                className={`px-3 py-1.5 rounded-lg transition-colors ${
                  attemptTypeFilter === 'practice'
                    ? 'bg-indigo-600 text-white shadow-sm font-semibold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Prácticas Libres
              </button>
            </div>
          </div>

          {/* Rango de Fechas */}
          <div className="flex flex-wrap items-center gap-3 text-xs">
            <div className="flex items-center gap-1.5">
              <span className="text-slate-500 font-medium">Desde:</span>
              <input
                type="date"
                value={fromDate}
                onChange={(e) => setFromDate(e.target.value)}
                className="px-3 py-1.5 border border-slate-200 rounded-xl text-slate-700 text-xs focus:outline-none focus:ring-1 focus:ring-indigo-500"
              />
            </div>

            <div className="flex items-center gap-1.5">
              <span className="text-slate-500 font-medium">Hasta:</span>
              <input
                type="date"
                value={toDate}
                onChange={(e) => setToDate(e.target.value)}
                className="px-3 py-1.5 border border-slate-200 rounded-xl text-slate-700 text-xs focus:outline-none focus:ring-1 focus:ring-indigo-500"
              />
            </div>

            {(fromDate || toDate || attemptTypeFilter) && (
              <button
                type="button"
                onClick={handleClearFilters}
                className="text-xs text-indigo-600 hover:text-indigo-800 font-semibold px-2 py-1"
              >
                Limpiar filtros
              </button>
            )}

            <button
              type="button"
              onClick={() =>
                loadEvaluations(
                  pagination.current_page,
                  attemptTypeFilter,
                  fromDate,
                  toDate
                )
              }
              disabled={loading}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 bg-slate-50 hover:bg-slate-100 rounded-xl border border-slate-200 transition-colors"
            >
              <RotateCcw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              <span>Actualizar</span>
            </button>
          </div>
        </div>
      </div>

      {error && (
        <div className="p-4 bg-red-50 text-red-700 text-sm rounded-2xl border border-red-200 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-red-500" />
          <span>{error}</span>
        </div>
      )}

      {/* Tabla de Evaluaciones */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-600">
            <thead className="bg-slate-50 text-xs uppercase font-semibold text-slate-500 border-b border-slate-200">
              <tr>
                <th className="px-6 py-3.5">ID / Fecha</th>
                <th className="px-6 py-3.5">Modalidad</th>
                <th className="px-6 py-3.5">Evaluación / Prueba</th>
                <th className="px-6 py-3.5">Duración</th>
                <th className="px-6 py-3.5">Preguntas</th>
                <th className="px-6 py-3.5">Calificación</th>
                <th className="px-6 py-3.5 text-right">Detalle</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading && evaluations.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center text-slate-400">
                    <div className="w-6 h-6 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto mb-2" />
                    <span>Cargando evaluaciones...</span>
                  </td>
                </tr>
              ) : evaluations.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center text-slate-500">
                    <div className="max-w-sm mx-auto">
                      <Layers className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                      <p className="font-semibold text-slate-700">Sin evaluaciones registradas</p>
                      <p className="text-xs text-slate-400 mt-1">
                        No se encontraron registros con los filtros actuales. Completa sesiones
                        de práctica o simulacros para generar evaluaciones.
                      </p>
                    </div>
                  </td>
                </tr>
              ) : (
                evaluations.map((item) => {
                  const isSimulation = item.attempt_type === 'simulation'
                  const percentage = Math.round(item.percentage)

                  return (
                    <tr
                      key={item.id}
                      className="hover:bg-slate-50/70 transition-colors"
                    >
                      {/* ID / Fecha */}
                      <td className="px-6 py-4">
                        <div className="font-bold text-slate-900">
                          Eval #{item.id}
                        </div>
                        <div className="text-xs text-slate-400 flex items-center gap-1 mt-0.5">
                          <Calendar className="w-3 h-3" />
                          <span>{formatDate(item.evaluated_at || item.finished_at)}</span>
                        </div>
                      </td>

                      {/* Modalidad */}
                      <td className="px-6 py-4">
                        {isSimulation ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-indigo-50 text-indigo-700 border border-indigo-100">
                            <FileCheck className="w-3.5 h-3.5" />
                            <span>Simulacro</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-slate-100 text-slate-700 border border-slate-200">
                            <Sparkles className="w-3.5 h-3.5" />
                            <span>Práctica</span>
                          </span>
                        )}
                      </td>

                      {/* Prueba / Título */}
                      <td className="px-6 py-4">
                        <div className="font-semibold text-slate-800 text-sm line-clamp-1">
                          {item.simulation?.title || (isSimulation ? 'Simulacro Formal' : 'Práctica Libre')}
                        </div>
                        <div className="text-xs text-slate-400">
                          Intento #{item.attempt_id}
                        </div>
                      </td>

                      {/* Duración */}
                      <td className="px-6 py-4 text-xs">
                        <div className="flex items-center gap-1 text-slate-600">
                          <Clock className="w-3.5 h-3.5 text-slate-400" />
                          <span>{formatDuration(item.time_spent_seconds)}</span>
                        </div>
                      </td>

                      {/* Preguntas */}
                      <td className="px-6 py-4 text-xs font-medium text-slate-700">
                        {item.correct_answers} / {item.total_questions} aciertos
                      </td>

                      {/* Calificación y Estado */}
                      <td className="px-6 py-4">
                        <div className="font-bold text-slate-900 text-sm">
                          {percentage}%
                        </div>
                        <div>
                          {item.passed === true ? (
                            <span className="inline-flex items-center gap-1 px-2 py-0.2 rounded text-[11px] font-bold text-emerald-700 bg-emerald-50">
                              <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                              <span>Aprobado</span>
                            </span>
                          ) : item.passed === false ? (
                            <span className="inline-flex items-center gap-1 px-2 py-0.2 rounded text-[11px] font-bold text-rose-700 bg-rose-50">
                              <XCircle className="w-3 h-3 text-rose-600" />
                              <span>No Aprobado</span>
                            </span>
                          ) : (
                            <span className="text-[11px] text-slate-400">Calificado</span>
                          )}
                        </div>
                      </td>

                      {/* Acción */}
                      <td className="px-6 py-4 text-right">
                        <button
                          type="button"
                          onClick={() => setSelectedEvaluation(item)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold transition-colors"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>Detalle</span>
                        </button>
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Paginación */}
        {pagination.last_page > 1 && (
          <div className="px-6 py-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <div>
              Página <span className="font-semibold text-slate-700">{pagination.current_page}</span> de{' '}
              <span className="font-semibold text-slate-700">{pagination.last_page}</span> (
              {pagination.total} registros en total)
            </div>
            <div className="flex items-center gap-1">
              <button
                type="button"
                disabled={pagination.current_page <= 1 || loading}
                onClick={() =>
                  loadEvaluations(
                    pagination.current_page - 1,
                    attemptTypeFilter,
                    fromDate,
                    toDate
                  )
                }
                className="p-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                disabled={pagination.current_page >= pagination.last_page || loading}
                onClick={() =>
                  loadEvaluations(
                    pagination.current_page + 1,
                    attemptTypeFilter,
                    fromDate,
                    toDate
                  )
                }
                className="p-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>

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
export default EvaluationsPage
