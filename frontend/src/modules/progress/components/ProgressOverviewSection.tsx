import React from 'react'
import {
  Target,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Award,
  Clock,
  Sparkles,
  BarChart2,
  Calendar,
} from 'lucide-react'
import type { ProgressOverviewResponse } from '../types/progress.types'

interface ProgressOverviewSectionProps {
  data: ProgressOverviewResponse
}

export const ProgressOverviewSection: React.FC<ProgressOverviewSectionProps> = ({
  data,
}) => {
  const { attempts_summary, questions_summary, evaluations_summary, last_activity_at } =
    data

  const formatDate = (dateStr: string | null) => {
    if (!dateStr) return 'Sin actividad registrada'
    const d = new Date(dateStr)
    return d.toLocaleDateString('es-CO', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
  }

  return (
    <div className="space-y-6">
      {/* Tarjetas Principales de Desempeño */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Precisión Global */}
        <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              Precisión Global
            </span>
            <div className="w-9 h-9 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <Target className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4">
            <div className="text-3xl font-extrabold text-slate-900">
              {questions_summary.accuracy_percentage}%
            </div>
            <p className="text-xs text-slate-500 mt-1">
              {questions_summary.correct_answers_count} aciertos de{' '}
              {questions_summary.total_questions_answered} respondidas
            </p>
          </div>
          <div className="w-full bg-slate-100 rounded-full h-1.5 mt-3 overflow-hidden">
            <div
              className="bg-indigo-600 h-1.5 rounded-full transition-all duration-500"
              style={{ width: `${Math.min(100, questions_summary.accuracy_percentage)}%` }}
            />
          </div>
        </div>

        {/* Promedio General */}
        <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              Calificación Media
            </span>
            <div className="w-9 h-9 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <BarChart2 className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4">
            <div className="text-3xl font-extrabold text-slate-900">
              {evaluations_summary.overall_average_score.toFixed(1)}
              <span className="text-sm font-semibold text-slate-400"> / 100</span>
            </div>
            <p className="text-xs text-slate-500 mt-1">
              En {evaluations_summary.total_evaluations} evaluaciones generadas
            </p>
          </div>
          <div className="w-full bg-slate-100 rounded-full h-1.5 mt-3 overflow-hidden">
            <div
              className="bg-emerald-500 h-1.5 rounded-full transition-all duration-500"
              style={{ width: `${Math.min(100, evaluations_summary.overall_average_score)}%` }}
            />
          </div>
        </div>

        {/* Prácticas Libres */}
        <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              Prácticas Libres
            </span>
            <div className="w-9 h-9 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center">
              <Sparkles className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4">
            <div className="text-3xl font-extrabold text-slate-900">
              {attempts_summary.completed_practice_attempts}
            </div>
            <p className="text-xs text-slate-500 mt-1">
              Promedio: {evaluations_summary.practice.average_score.toFixed(1)}%
            </p>
          </div>
          <div className="text-[11px] text-amber-800 bg-amber-50 px-2 py-0.5 rounded-lg mt-3 inline-flex items-center self-start font-medium">
            Entrenamiento sin temporizador
          </div>
        </div>

        {/* Simulacros Formales */}
        <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              Simulacros Oficiales
            </span>
            <div className="w-9 h-9 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center">
              <Award className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4">
            <div className="text-3xl font-extrabold text-slate-900">
              {attempts_summary.completed_simulation_attempts}
            </div>
            <p className="text-xs text-slate-500 mt-1">
              {evaluations_summary.simulation.passed_count} aprobados • Prom:{' '}
              {evaluations_summary.simulation.average_score.toFixed(1)}%
            </p>
          </div>
          <div className="text-[11px] text-rose-800 bg-rose-50 px-2 py-0.5 rounded-lg mt-3 inline-flex items-center self-start font-medium">
            Pruebas cronometradas
          </div>
        </div>
      </div>

      {/* Desglose Detallado de Preguntas y Estado de Intentos */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Detalle de Preguntas */}
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
          <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <Target className="w-4 h-4 text-indigo-600" />
            <span>Balance de Preguntas Evaluadas</span>
          </h3>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            <div className="p-3 rounded-2xl bg-slate-50 border border-slate-100 text-center">
              <div className="text-[11px] text-slate-500 font-medium">Total Evaluadas</div>
              <div className="text-xl font-extrabold text-slate-900 mt-0.5">
                {questions_summary.total_questions_evaluated}
              </div>
            </div>

            <div className="p-3 rounded-2xl bg-emerald-50 border border-emerald-100 text-center">
              <div className="text-[11px] text-emerald-700 font-medium flex items-center justify-center gap-1">
                <CheckCircle2 className="w-3 h-3" />
                <span>Correctas</span>
              </div>
              <div className="text-xl font-extrabold text-emerald-700 mt-0.5">
                {questions_summary.correct_answers_count}
              </div>
            </div>

            <div className="p-3 rounded-2xl bg-rose-50 border border-rose-100 text-center">
              <div className="text-[11px] text-rose-700 font-medium flex items-center justify-center gap-1">
                <XCircle className="w-3 h-3" />
                <span>Incorrectas</span>
              </div>
              <div className="text-xl font-extrabold text-rose-700 mt-0.5">
                {questions_summary.incorrect_answers_count}
              </div>
            </div>

            <div className="p-3 rounded-2xl bg-amber-50 border border-amber-100 text-center col-span-2 sm:col-span-1">
              <div className="text-[11px] text-amber-700 font-medium flex items-center justify-center gap-1">
                <AlertCircle className="w-3 h-3" />
                <span>Sin Responder</span>
              </div>
              <div className="text-xl font-extrabold text-amber-700 mt-0.5">
                {questions_summary.unanswered_count}
              </div>
            </div>
          </div>
        </div>

        {/* Estado y Ciclo de Intentos */}
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Clock className="w-4 h-4 text-indigo-600" />
              <span>Ciclo de Vida de los Intentos</span>
            </h3>

            <div className="text-xs text-slate-400 flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5" />
              <span>Última actividad: {formatDate(last_activity_at)}</span>
            </div>
          </div>

          <div className="space-y-3 text-xs">
            <div className="flex items-center justify-between p-3 rounded-2xl bg-slate-50 border border-slate-100">
              <span className="font-semibold text-slate-700">Total de sesiones iniciadas</span>
              <span className="font-extrabold text-slate-900 text-sm">
                {attempts_summary.total_attempts}
              </span>
            </div>

            <div className="flex items-center justify-between p-3 rounded-2xl bg-emerald-50/50 border border-emerald-100">
              <span className="font-semibold text-emerald-900">Intentos completados y evaluados</span>
              <span className="font-extrabold text-emerald-700 text-sm">
                {attempts_summary.completed_practice_attempts +
                  attempts_summary.completed_simulation_attempts}
              </span>
            </div>

            <div className="flex items-center justify-between p-3 rounded-2xl bg-indigo-50/50 border border-indigo-100">
              <span className="font-semibold text-indigo-900">Sesiones actualmente en curso</span>
              <span className="font-extrabold text-indigo-700 text-sm">
                {attempts_summary.in_progress_attempts}
              </span>
            </div>

            <div className="flex items-center justify-between p-3 rounded-2xl bg-slate-100/60 border border-slate-200">
              <span className="font-semibold text-slate-600">Sesiones abandonadas</span>
              <span className="font-extrabold text-slate-600 text-sm">
                {attempts_summary.abandoned_attempts}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
