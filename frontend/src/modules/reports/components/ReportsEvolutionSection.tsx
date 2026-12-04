import React, { useState } from 'react'
import {
  TrendingUp,
  TrendingDown,
  Calendar,
  Clock,
  Sparkles,
  FileCheck,
  CheckCircle2,
  XCircle,
  Filter,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
} from 'lucide-react'
import type {
  PaginationMeta,
  StudentReportFilters,
  StudentReportHistoryItem,
  StudentReportHistoryResponse,
} from '../types/reports.types'

interface ReportsEvolutionSectionProps {
  historyData: StudentReportHistoryResponse
  meta: PaginationMeta
  onFilterChange: (filters: StudentReportFilters) => void
  loading: boolean
}

export const ReportsEvolutionSection: React.FC<ReportsEvolutionSectionProps> = ({
  historyData,
  meta,
  onFilterChange,
  loading,
}) => {
  const [attemptType, setAttemptType] = useState<'practice' | 'simulation' | undefined>(
    undefined
  )
  const [fromDate, setFromDate] = useState('')
  const [toDate, setToDate] = useState('')

  const { comparison_summary, history } = historyData
  const { practice, simulation } = comparison_summary

  const handleApplyFilters = () => {
    onFilterChange({
      attempt_type: attemptType,
      from_date: fromDate || undefined,
      to_date: toDate || undefined,
      page: 1,
    })
  }

  const handleClear = () => {
    setAttemptType(undefined)
    setFromDate('')
    setToDate('')
    onFilterChange({ page: 1 })
  }

  const formatDate = (dateStr: string | null) => {
    if (!dateStr) return '-'
    const d = new Date(dateStr)
    return d.toLocaleDateString('es-CO', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    })
  }

  const formatDuration = (seconds: number | null) => {
    if (!seconds) return '-'
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    if (mins > 0) return `${mins}m ${secs}s`
    return `${secs}s`
  }

  // Orden cronológico para visualización temporal
  const chronologicalHistory = [...history].reverse()

  return (
    <div className="space-y-8">
      {/* Resumen de Tendencias y Comparación */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Práctica Libre */}
        <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-amber-500" />
              <h3 className="font-bold text-slate-900 text-base">
                Evolución en Prácticas Libres
              </h3>
            </div>
            {practice && (
              <span className="text-xs text-slate-500 font-medium">
                {practice.total_evaluations} prácticas
              </span>
            )}
          </div>

          {practice ? (
            <div className="space-y-4">
              <div className="grid grid-cols-3 gap-3 text-center">
                <div className="p-3 bg-slate-50 rounded-2xl border border-slate-100">
                  <div className="text-[10px] text-slate-400 font-semibold uppercase">
                    Inicial
                  </div>
                  <div className="text-lg font-extrabold text-slate-800 mt-0.5">
                    {practice.initial_score.toFixed(1)}%
                  </div>
                </div>

                <div className="p-3 bg-slate-50 rounded-2xl border border-slate-100">
                  <div className="text-[10px] text-slate-400 font-semibold uppercase">
                    Última
                  </div>
                  <div className="text-lg font-extrabold text-slate-800 mt-0.5">
                    {practice.latest_score.toFixed(1)}%
                  </div>
                </div>

                <div className="p-3 bg-slate-50 rounded-2xl border border-slate-100">
                  <div className="text-[10px] text-slate-400 font-semibold uppercase">
                    Variación
                  </div>
                  <div
                    className={`text-lg font-extrabold flex items-center justify-center gap-0.5 mt-0.5 ${
                      practice.evolution_delta >= 0 ? 'text-emerald-600' : 'text-rose-600'
                    }`}
                  >
                    {practice.evolution_delta >= 0 ? (
                      <TrendingUp className="w-4 h-4" />
                    ) : (
                      <TrendingDown className="w-4 h-4" />
                    )}
                    <span>
                      {practice.evolution_delta >= 0 ? '+' : ''}
                      {practice.evolution_delta.toFixed(1)}%
                    </span>
                  </div>
                </div>
              </div>

              <p className="text-xs text-slate-500 leading-relaxed">
                {practice.evolution_delta >= 0
                  ? `Has incrementado tu desempeño en prácticas en ${practice.evolution_delta}% desde tu primer intento.`
                  : `Se observa una ligera disminución de ${Math.abs(practice.evolution_delta)}% en las prácticas recientes. Refuerza los conceptos clave.`}
              </p>
            </div>
          ) : (
            <div className="p-6 bg-slate-50 rounded-2xl text-center text-xs text-slate-400">
              No hay prácticas finalizadas para computar la evolución.
            </div>
          )}
        </div>

        {/* Simulacros Formales */}
        <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <FileCheck className="w-5 h-5 text-indigo-600" />
              <h3 className="font-bold text-slate-900 text-base">
                Evolución en Simulacros
              </h3>
            </div>
            {simulation && (
              <span className="text-xs text-slate-500 font-medium">
                {simulation.total_evaluations} exámenes ({simulation.passed_count ?? 0} aprobados)
              </span>
            )}
          </div>

          {simulation ? (
            <div className="space-y-4">
              <div className="grid grid-cols-3 gap-3 text-center">
                <div className="p-3 bg-slate-50 rounded-2xl border border-slate-100">
                  <div className="text-[10px] text-slate-400 font-semibold uppercase">
                    Inicial
                  </div>
                  <div className="text-lg font-extrabold text-slate-800 mt-0.5">
                    {simulation.initial_score.toFixed(1)}%
                  </div>
                </div>

                <div className="p-3 bg-slate-50 rounded-2xl border border-slate-100">
                  <div className="text-[10px] text-slate-400 font-semibold uppercase">
                    Última
                  </div>
                  <div className="text-lg font-extrabold text-slate-800 mt-0.5">
                    {simulation.latest_score.toFixed(1)}%
                  </div>
                </div>

                <div className="p-3 bg-slate-50 rounded-2xl border border-slate-100">
                  <div className="text-[10px] text-slate-400 font-semibold uppercase">
                    Variación
                  </div>
                  <div
                    className={`text-lg font-extrabold flex items-center justify-center gap-0.5 mt-0.5 ${
                      simulation.evolution_delta >= 0 ? 'text-emerald-600' : 'text-rose-600'
                    }`}
                  >
                    {simulation.evolution_delta >= 0 ? (
                      <TrendingUp className="w-4 h-4" />
                    ) : (
                      <TrendingDown className="w-4 h-4" />
                    )}
                    <span>
                      {simulation.evolution_delta >= 0 ? '+' : ''}
                      {simulation.evolution_delta.toFixed(1)}%
                    </span>
                  </div>
                </div>
              </div>

              <p className="text-xs text-slate-500 leading-relaxed">
                {simulation.evolution_delta >= 0
                  ? `Tu nivel en simulacros oficiales ha progresado positivamente en ${simulation.evolution_delta}%.`
                  : `Se registra una variación de ${simulation.evolution_delta}%. Continúa entrenando con pruebas completas.`}
              </p>
            </div>
          ) : (
            <div className="p-6 bg-slate-50 rounded-2xl text-center text-xs text-slate-400">
              No hay simulacros oficiales evaluados para este perfil aún.
            </div>
          )}
        </div>
      </div>

      {/* Visualización Gráfica de Evaluaciones Recientes */}
      {chronologicalHistory.length > 0 && (
        <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 space-y-4">
          <h3 className="font-bold text-slate-900 text-sm sm:text-base flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-indigo-600" />
            <span>Tendencia Cronológica de Calificaciones</span>
          </h3>

          <div className="space-y-2 pt-2">
            <div className="flex items-end gap-2 h-40 pt-4 pb-2 border-b border-slate-100 overflow-x-auto">
              {chronologicalHistory.map((item, idx) => {
                const heightPct = Math.max(8, Math.min(100, Math.round(item.percentage)))
                const isSimulation = item.attempt_type === 'simulation'
                const isPassed = item.passed === true

                return (
                  <div
                    key={item.id}
                    className="flex flex-col items-center flex-1 min-w-[36px] max-w-[64px] h-full justify-end group relative"
                  >
                    {/* Tooltip con datos reales */}
                    <div className="opacity-0 group-hover:opacity-100 transition-opacity absolute -top-12 bg-slate-900 text-white text-[10px] rounded-lg py-1 px-2 whitespace-nowrap pointer-events-none z-10 shadow-lg">
                      {isSimulation ? 'Simulacro' : 'Práctica'}: {item.percentage}% ({formatDate(item.evaluated_at)})
                    </div>

                    <div
                      className={`w-full rounded-t-xl transition-all duration-300 group-hover:opacity-80 ${
                        isSimulation
                          ? isPassed
                            ? 'bg-emerald-500'
                            : 'bg-indigo-600'
                          : 'bg-amber-400'
                      }`}
                      style={{ height: `${heightPct}%` }}
                    />
                    <span className="text-[10px] font-bold text-slate-600 mt-1">
                      #{idx + 1}
                    </span>
                  </div>
                )
              })}
            </div>

            <div className="flex flex-wrap items-center justify-between text-xs text-slate-500 pt-2">
              <div className="flex items-center gap-4">
                <span className="flex items-center gap-1.5">
                  <div className="w-3 h-3 rounded bg-amber-400" />
                  <span>Práctica Libre</span>
                </span>
                <span className="flex items-center gap-1.5">
                  <div className="w-3 h-3 rounded bg-indigo-600" />
                  <span>Simulacro</span>
                </span>
                <span className="flex items-center gap-1.5">
                  <div className="w-3 h-3 rounded bg-emerald-500" />
                  <span>Simulacro Aprobado</span>
                </span>
              </div>
              <span className="text-slate-400 text-[11px]">
                {chronologicalHistory.length} evaluaciones en la serie actual
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Controles de Filtros para la Tabla Histórica */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-5 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-slate-400" />
            <span className="text-xs font-bold text-slate-700 uppercase tracking-wider">
              Modalidad:
            </span>
            <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl text-xs font-medium">
              <button
                type="button"
                onClick={() => setAttemptType(undefined)}
                className={`px-3 py-1.5 rounded-lg transition-all ${
                  attemptType === undefined
                    ? 'bg-white text-slate-900 shadow-sm font-bold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Todas
              </button>
              <button
                type="button"
                onClick={() => setAttemptType('simulation')}
                className={`px-3 py-1.5 rounded-lg transition-all ${
                  attemptType === 'simulation'
                    ? 'bg-indigo-600 text-white shadow-sm font-bold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Simulacros
              </button>
              <button
                type="button"
                onClick={() => setAttemptType('practice')}
                className={`px-3 py-1.5 rounded-lg transition-all ${
                  attemptType === 'practice'
                    ? 'bg-amber-600 text-white shadow-sm font-bold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Prácticas
              </button>
            </div>
          </div>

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

            <button
              type="button"
              onClick={handleApplyFilters}
              disabled={loading}
              className="px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-xl transition-colors"
            >
              Filtrar
            </button>

            {(fromDate || toDate || attemptType) && (
              <button
                type="button"
                onClick={handleClear}
                className="text-xs text-indigo-600 hover:text-indigo-800 font-semibold px-2 py-1"
              >
                Limpiar
              </button>
            )}

            <button
              type="button"
              onClick={handleApplyFilters}
              disabled={loading}
              className="p-1.5 text-slate-500 hover:text-slate-900 hover:bg-slate-50 rounded-xl border border-slate-200"
              title="Actualizar"
            >
              <RotateCcw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>
      </div>

      {/* Tabla Histórica */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-600">
            <thead className="bg-slate-50 uppercase font-bold text-slate-500 border-b border-slate-200">
              <tr>
                <th className="px-6 py-3.5">ID / Fecha</th>
                <th className="px-6 py-3.5">Modalidad</th>
                <th className="px-6 py-3.5">Prueba</th>
                <th className="px-6 py-3.5">Duración</th>
                <th className="px-6 py-3.5">Preguntas</th>
                <th className="px-6 py-3.5">Calificación</th>
                <th className="px-6 py-3.5">Estado</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {history.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-10 text-center text-slate-400">
                    No se encontraron evaluaciones con los filtros indicados.
                  </td>
                </tr>
              ) : (
                history.map((item: StudentReportHistoryItem) => {
                  const isSim = item.attempt_type === 'simulation'
                  const pct = Math.round(item.percentage)

                  return (
                    <tr key={item.id} className="hover:bg-slate-50/70">
                      <td className="px-6 py-3.5">
                        <div className="font-bold text-slate-900">
                          #{item.id}
                        </div>
                        <div className="text-[10px] text-slate-400 flex items-center gap-1">
                          <Calendar className="w-3 h-3" />
                          <span>{formatDate(item.evaluated_at)}</span>
                        </div>
                      </td>

                      <td className="px-6 py-3.5 font-semibold">
                        {isSim ? (
                          <span className="text-indigo-600">Simulacro</span>
                        ) : (
                          <span className="text-amber-600">Práctica</span>
                        )}
                      </td>

                      <td className="px-6 py-3.5 font-bold text-slate-800">
                        {item.simulation_title || (isSim ? 'Simulacro Formal' : 'Práctica Libre')}
                      </td>

                      <td className="px-6 py-3.5">
                        <div className="flex items-center gap-1 text-slate-500">
                          <Clock className="w-3 h-3 text-slate-400" />
                          <span>{formatDuration(item.time_spent_seconds)}</span>
                        </div>
                      </td>

                      <td className="px-6 py-3.5 font-medium">
                        {item.correct_answers} / {item.total_questions}
                      </td>

                      <td className="px-6 py-3.5 font-extrabold text-slate-900 text-sm">
                        {pct}%
                      </td>

                      <td className="px-6 py-3.5">
                        {item.passed === true ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold text-emerald-700 bg-emerald-50">
                            <CheckCircle2 className="w-3 h-3" />
                            <span>Aprobado</span>
                          </span>
                        ) : item.passed === false ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold text-rose-700 bg-rose-50">
                            <XCircle className="w-3 h-3" />
                            <span>No Aprobado</span>
                          </span>
                        ) : (
                          <span className="text-[10px] text-slate-400">Evaluado</span>
                        )}
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>

        {meta.last_page > 1 && (
          <div className="px-6 py-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <div>
              Página {meta.current_page} de {meta.last_page} ({meta.total} registros)
            </div>
            <div className="flex items-center gap-1">
              <button
                type="button"
                disabled={meta.current_page <= 1}
                onClick={() =>
                  onFilterChange({
                    attempt_type: attemptType,
                    from_date: fromDate || undefined,
                    to_date: toDate || undefined,
                    page: meta.current_page - 1,
                  })
                }
                className="p-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 disabled:opacity-40"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                disabled={meta.current_page >= meta.last_page}
                onClick={() =>
                  onFilterChange({
                    attempt_type: attemptType,
                    from_date: fromDate || undefined,
                    to_date: toDate || undefined,
                    page: meta.current_page + 1,
                  })
                }
                className="p-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 disabled:opacity-40"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
