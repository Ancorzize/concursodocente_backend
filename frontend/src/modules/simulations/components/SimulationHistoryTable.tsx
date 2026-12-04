import React from 'react'
import {
  Calendar,
  CheckCircle2,
  Clock,
  Play,
  RotateCcw,
  Eye,
  AlertCircle,
  Filter,
  FileCheck,
  ChevronLeft,
  ChevronRight,
  XCircle,
} from 'lucide-react'
import type {
  AttemptStatus,
  PaginationMeta,
  SimulationAttempt,
} from '../types/simulation.types'

interface SimulationHistoryTableProps {
  attempts: SimulationAttempt[]
  loading: boolean
  error: string | null
  onResumeAttempt: (attempt: SimulationAttempt) => void
  onViewResults: (attempt: SimulationAttempt) => void
  onRefresh: () => void
  pagination: PaginationMeta
  onPageChange: (page: number) => void
  statusFilter: string | undefined
  onStatusFilterChange: (status: string | undefined) => void
}

export const SimulationHistoryTable: React.FC<SimulationHistoryTableProps> = ({
  attempts,
  loading,
  error,
  onResumeAttempt,
  onViewResults,
  onRefresh,
  pagination,
  onPageChange,
  statusFilter,
  onStatusFilterChange,
}) => {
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

  const getStatusBadge = (status: AttemptStatus) => {
    switch (status) {
      case 'completed':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>Completado</span>
          </span>
        )
      case 'in_progress':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-indigo-50 text-indigo-700 border border-indigo-200 animate-pulse">
            <Clock className="w-3.5 h-3.5" />
            <span>En Curso</span>
          </span>
        )
      case 'abandoned':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-slate-100 text-slate-600 border border-slate-200">
            <AlertCircle className="w-3.5 h-3.5" />
            <span>Abandonado</span>
          </span>
        )
      default:
        return null
    }
  }

  return (
    <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
      {/* Barra de Filtros */}
      <div className="p-4 sm:p-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-slate-400" />
          <span className="text-sm font-semibold text-slate-700">Estado:</span>
          <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl text-xs font-medium">
            <button
              type="button"
              onClick={() => onStatusFilterChange(undefined)}
              className={`px-3 py-1 rounded-lg transition-colors ${
                statusFilter === undefined
                  ? 'bg-white text-slate-900 shadow-sm font-semibold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Todos
            </button>
            <button
              type="button"
              onClick={() => onStatusFilterChange('in_progress')}
              className={`px-3 py-1 rounded-lg transition-colors ${
                statusFilter === 'in_progress'
                  ? 'bg-indigo-600 text-white shadow-sm font-semibold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              En Curso
            </button>
            <button
              type="button"
              onClick={() => onStatusFilterChange('completed')}
              className={`px-3 py-1 rounded-lg transition-colors ${
                statusFilter === 'completed'
                  ? 'bg-emerald-600 text-white shadow-sm font-semibold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Completados
            </button>
          </div>
        </div>

        <button
          type="button"
          onClick={onRefresh}
          disabled={loading}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 bg-slate-50 hover:bg-slate-100 rounded-lg border border-slate-200 transition-colors self-start sm:self-auto"
        >
          <RotateCcw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Actualizar</span>
        </button>
      </div>

      {error && (
        <div className="p-4 bg-red-50 text-red-700 text-sm border-b border-red-100 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-red-500" />
          <span>{error}</span>
        </div>
      )}

      {/* Tabla de Intentos */}
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm text-slate-600">
          <thead className="bg-slate-50 text-xs uppercase font-semibold text-slate-500 border-b border-slate-200">
            <tr>
              <th className="px-6 py-3.5">ID / Fecha</th>
              <th className="px-6 py-3.5">Simulacro</th>
              <th className="px-6 py-3.5">Avance</th>
              <th className="px-6 py-3.5">Estado</th>
              <th className="px-6 py-3.5">Resultado</th>
              <th className="px-6 py-3.5 text-right">Acción</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {loading && attempts.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-6 py-12 text-center text-slate-400">
                  <div className="w-6 h-6 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto mb-2" />
                  <span>Cargando historial de simulacros...</span>
                </td>
              </tr>
            ) : attempts.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-6 py-12 text-center text-slate-500">
                  <div className="max-w-sm mx-auto">
                    <FileCheck className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                    <p className="font-semibold text-slate-700">Sin simulacros registrados</p>
                    <p className="text-xs text-slate-400 mt-1">
                      Aún no has presentado simulacros formales en este perfil. Explora el
                      catálogo superior para comenzar.
                    </p>
                  </div>
                </td>
              </tr>
            ) : (
              attempts.map((attempt) => {
                const isCompleted = attempt.status === 'completed'
                const isInProgress = attempt.status === 'in_progress'

                const answered = attempt.answered_count ?? 0
                const total = attempt.total_questions ?? '-'

                const evaluation = attempt.evaluation

                return (
                  <tr
                    key={attempt.id}
                    className="hover:bg-slate-50/70 transition-colors"
                  >
                    {/* ID / Fecha */}
                    <td className="px-6 py-4">
                      <div className="font-bold text-slate-900">
                        Intento #{attempt.id}
                      </div>
                      <div className="text-xs text-slate-400 flex items-center gap-1 mt-0.5">
                        <Calendar className="w-3 h-3" />
                        <span>{formatDate(attempt.started_at || attempt.created_at)}</span>
                      </div>
                    </td>

                    {/* Simulacro */}
                    <td className="px-6 py-4">
                      <div className="font-semibold text-slate-800 text-sm line-clamp-1">
                        {attempt.simulation?.title || `Simulacro #${attempt.simulation_id}`}
                      </div>
                      <div className="text-xs text-slate-400">
                        Límite:{' '}
                        {attempt.time_limit_seconds
                          ? `${Math.round(attempt.time_limit_seconds / 60)} min`
                          : 'Sin límite'}
                      </div>
                    </td>

                    {/* Progreso */}
                    <td className="px-6 py-4 text-xs font-medium text-slate-700">
                      {total !== '-' ? `${answered} de ${total} resp.` : '-'}
                    </td>

                    {/* Estado */}
                    <td className="px-6 py-4">
                      {getStatusBadge(attempt.status)}
                    </td>

                    {/* Calificación y Aprobación */}
                    <td className="px-6 py-4">
                      {evaluation ? (
                        <div className="space-y-1">
                          <div className="font-bold text-slate-900 text-sm">
                            {Math.round(evaluation.percentage)}%
                          </div>
                          <div>
                            {evaluation.passed === true ? (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-bold bg-emerald-50 text-emerald-700">
                                <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                                <span>Aprobado</span>
                              </span>
                            ) : evaluation.passed === false ? (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-bold bg-rose-50 text-rose-700">
                                <XCircle className="w-3 h-3 text-rose-600" />
                                <span>No Aprobado</span>
                              </span>
                            ) : (
                              <span className="text-[11px] text-slate-500">Evaluado</span>
                            )}
                          </div>
                        </div>
                      ) : (
                        <span className="text-slate-400 text-xs">Sin evaluar</span>
                      )}
                    </td>

                    {/* Acciones */}
                    <td className="px-6 py-4 text-right">
                      {isInProgress && (
                        <button
                          type="button"
                          onClick={() => onResumeAttempt(attempt)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-semibold shadow-sm transition-all"
                        >
                          <Play className="w-3.5 h-3.5 fill-current" />
                          <span>Reanudar</span>
                        </button>
                      )}

                      {isCompleted && (
                        <button
                          type="button"
                          onClick={() => onViewResults(attempt)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold transition-colors"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>Resultados</span>
                        </button>
                      )}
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
            {pagination.total} registros)
          </div>
          <div className="flex items-center gap-1">
            <button
              type="button"
              disabled={pagination.current_page <= 1 || loading}
              onClick={() => onPageChange(pagination.current_page - 1)}
              className="p-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              disabled={pagination.current_page >= pagination.last_page || loading}
              onClick={() => onPageChange(pagination.current_page + 1)}
              className="p-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
