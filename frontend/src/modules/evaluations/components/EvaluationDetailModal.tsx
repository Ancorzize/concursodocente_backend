import React from 'react'
import {
  X,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Clock,
  Calendar,
  Layers,
  BookOpen,
  Target,
  FileCheck,
  Sparkles,
} from 'lucide-react'
import type { StudentEvaluationItem } from '../types/evaluation.types'

interface EvaluationDetailModalProps {
  evaluation: StudentEvaluationItem | null
  onClose: () => void
}

export const EvaluationDetailModal: React.FC<EvaluationDetailModalProps> = ({
  evaluation,
  onClose,
}) => {
  if (!evaluation) return null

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
    if (mins > 0) return `${mins} min ${secs} s`
    return `${secs} s`
  }

  const isSimulation = evaluation.attempt_type === 'simulation'
  const isPassed = evaluation.passed === true
  const isFailed = evaluation.passed === false
  const percentage = Math.round(evaluation.percentage)

  const competencyBreakdowns =
    evaluation.breakdowns?.filter(
      (b) => b.dimension_type === 'competency' || b.dimension_type === 'Competencia'
    ) ?? []

  const topicBreakdowns =
    evaluation.breakdowns?.filter(
      (b) => b.dimension_type === 'topic' || b.dimension_type === 'Tema'
    ) ?? []

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-slate-200 p-6 sm:p-7 space-y-6 animate-in fade-in zoom-in-95 duration-150">
        {/* Cabecera del modal */}
        <div className="flex items-start justify-between pb-4 border-b border-slate-100">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span
                className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold ${
                  isSimulation
                    ? 'bg-indigo-50 text-indigo-700 border border-indigo-200'
                    : 'bg-slate-100 text-slate-700 border border-slate-200'
                }`}
              >
                {isSimulation ? (
                  <>
                    <FileCheck className="w-3.5 h-3.5" />
                    <span>Simulacro Formal</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Práctica Libre</span>
                  </>
                )}
              </span>

              <span className="text-xs text-slate-400">
                Evaluación #{evaluation.id} • Intento #{evaluation.attempt_id}
              </span>
            </div>

            <h3 className="text-xl font-bold text-slate-900">
              {evaluation.simulation?.title || (isSimulation ? 'Simulacro Formal' : 'Sesión de Práctica')}
            </h3>

            <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500 pt-1">
              <span className="flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5 text-slate-400" />
                <span>{formatDate(evaluation.evaluated_at || evaluation.finished_at)}</span>
              </span>

              {evaluation.time_spent_seconds && (
                <span className="flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-slate-400" />
                  <span>Duración: {formatDuration(evaluation.time_spent_seconds)}</span>
                </span>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 p-1.5 rounded-xl hover:bg-slate-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tarjeta de Calificación y Estado */}
        <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5 flex flex-col sm:flex-row items-center justify-between gap-5">
          <div className="space-y-1 text-center sm:text-left">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Calificación Obtenida
            </span>
            <div className="flex items-baseline justify-center sm:justify-start gap-2">
              <span className="text-3xl sm:text-4xl font-extrabold text-slate-900">
                {percentage}%
              </span>
              <span className="text-xs text-slate-500">
                ({evaluation.score.toFixed(1)} / 100)
              </span>
            </div>
          </div>

          <div>
            {isPassed ? (
              <span className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-extrabold bg-emerald-100 text-emerald-800 border border-emerald-300">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <span>APROBADO</span>
              </span>
            ) : isFailed ? (
              <span className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-extrabold bg-rose-100 text-rose-800 border border-rose-300">
                <XCircle className="w-4 h-4 text-rose-600" />
                <span>NO APROBADO</span>
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-bold bg-slate-200 text-slate-700">
                <span>EVALUADO</span>
              </span>
            )}
          </div>
        </div>

        {/* Métricas de respuesta */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="p-3 bg-white border border-slate-200 rounded-xl text-center">
            <Target className="w-4 h-4 text-slate-400 mx-auto mb-1" />
            <div className="text-[11px] text-slate-500">Preguntas</div>
            <div className="text-base font-bold text-slate-900">
              {evaluation.total_questions}
            </div>
          </div>

          <div className="p-3 bg-emerald-50/60 border border-emerald-200 rounded-xl text-center">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 mx-auto mb-1" />
            <div className="text-[11px] text-emerald-700">Correctas</div>
            <div className="text-base font-bold text-emerald-700">
              {evaluation.correct_answers}
            </div>
          </div>

          <div className="p-3 bg-rose-50/60 border border-rose-200 rounded-xl text-center">
            <XCircle className="w-4 h-4 text-rose-600 mx-auto mb-1" />
            <div className="text-[11px] text-rose-700">Incorrectas</div>
            <div className="text-base font-bold text-rose-700">
              {evaluation.incorrect_answers}
            </div>
          </div>

          <div className="p-3 bg-amber-50/60 border border-amber-200 rounded-xl text-center">
            <AlertCircle className="w-4 h-4 text-amber-600 mx-auto mb-1" />
            <div className="text-[11px] text-amber-700">Omitidas</div>
            <div className="text-base font-bold text-amber-700">
              {evaluation.unanswered_count}
            </div>
          </div>
        </div>

        {/* Desglose por dimensiones */}
        <div className="space-y-4">
          <h4 className="text-sm font-bold text-slate-900 pb-1 border-b border-slate-100">
            Rendimiento por Dimensiones Curriculares
          </h4>

          {competencyBreakdowns.length > 0 && (
            <div className="space-y-2">
              <span className="text-xs font-semibold text-slate-500 flex items-center gap-1.5 uppercase">
                <Layers className="w-3.5 h-3.5 text-indigo-600" />
                <span>Por Competencia</span>
              </span>
              <div className="space-y-2">
                {competencyBreakdowns.map((b) => {
                  const pct = Math.round(b.percentage)
                  return (
                    <div
                      key={b.id}
                      className="p-3 rounded-xl border border-slate-200 bg-slate-50/40 text-xs space-y-1.5"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-slate-800">
                          {b.dimension_name}
                        </span>
                        <span className="font-bold text-slate-700">
                          {b.correct_answers} / {b.total_questions} ({pct}%)
                        </span>
                      </div>
                      <div className="w-full bg-slate-200 rounded-full h-1.5 overflow-hidden">
                        <div
                          className={`h-1.5 rounded-full ${
                            pct >= 70 ? 'bg-emerald-500' : pct >= 50 ? 'bg-amber-500' : 'bg-rose-500'
                          }`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          )}

          {topicBreakdowns.length > 0 && (
            <div className="space-y-2 pt-2">
              <span className="text-xs font-semibold text-slate-500 flex items-center gap-1.5 uppercase">
                <BookOpen className="w-3.5 h-3.5 text-indigo-600" />
                <span>Por Tema</span>
              </span>
              <div className="space-y-2">
                {topicBreakdowns.map((b) => {
                  const pct = Math.round(b.percentage)
                  return (
                    <div
                      key={b.id}
                      className="p-3 rounded-xl border border-slate-200 bg-slate-50/40 text-xs space-y-1.5"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-slate-800">
                          {b.dimension_name}
                        </span>
                        <span className="font-bold text-slate-700">
                          {b.correct_answers} / {b.total_questions} ({pct}%)
                        </span>
                      </div>
                      <div className="w-full bg-slate-200 rounded-full h-1.5 overflow-hidden">
                        <div
                          className={`h-1.5 rounded-full ${
                            pct >= 70 ? 'bg-emerald-500' : pct >= 50 ? 'bg-amber-500' : 'bg-rose-500'
                          }`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="pt-4 border-t border-slate-100 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold rounded-xl transition-colors"
          >
            Cerrar Detalle
          </button>
        </div>
      </div>
    </div>
  )
}
