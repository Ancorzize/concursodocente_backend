import React from 'react'
import {
  FileCheck,
  Sparkles,
  Award,
  Target,
  BarChart2,
  Calendar,
} from 'lucide-react'
import type { StudentReportOverviewResponse } from '../types/reports.types'

interface ReportsOverviewSectionProps {
  data: StudentReportOverviewResponse
}

export const ReportsOverviewSection: React.FC<ReportsOverviewSectionProps> = ({
  data,
}) => {
  const { academic_summary } = data

  const formatDate = (dateStr: string | null) => {
    if (!dateStr) return 'Sin registros recientes'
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
      {/* Tarjetas Principales */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Evaluaciones Totales */}
        <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              Total Evaluaciones
            </span>
            <div className="w-9 h-9 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <BarChart2 className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4">
            <div className="text-3xl font-extrabold text-slate-900">
              {academic_summary.total_evaluations}
            </div>
            <p className="text-xs text-slate-500 mt-1">
              {academic_summary.completed_practices} prácticas •{' '}
              {academic_summary.completed_simulations} simulacros
            </p>
          </div>
          <div className="text-[11px] text-slate-500 bg-slate-50 px-2 py-0.5 rounded-lg mt-3 inline-flex items-center self-start font-medium">
            Pruebas completadas
          </div>
        </div>

        {/* Precisión Global */}
        <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              Precisión General
            </span>
            <div className="w-9 h-9 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <Target className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4">
            <div className="text-3xl font-extrabold text-slate-900">
              {academic_summary.accuracy_percentage}%
            </div>
            <p className="text-xs text-slate-500 mt-1">
              {academic_summary.correct_answers} correctas de{' '}
              {academic_summary.total_questions_answered} respondidas
            </p>
          </div>
          <div className="w-full bg-slate-100 rounded-full h-1.5 mt-3 overflow-hidden">
            <div
              className="bg-emerald-500 h-1.5 rounded-full"
              style={{ width: `${Math.min(100, academic_summary.accuracy_percentage)}%` }}
            />
          </div>
        </div>

        {/* Rendimiento en Prácticas */}
        <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              Promedio Prácticas
            </span>
            <div className="w-9 h-9 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center">
              <Sparkles className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4">
            <div className="text-3xl font-extrabold text-slate-900">
              {academic_summary.practice_average_score.toFixed(1)}%
            </div>
            <p className="text-xs text-slate-500 mt-1">
              En {academic_summary.completed_practices} sesiones libres
            </p>
          </div>
          <div className="text-[11px] text-amber-800 bg-amber-50 px-2 py-0.5 rounded-lg mt-3 inline-flex items-center self-start font-medium">
            Entrenamiento continuo
          </div>
        </div>

        {/* Rendimiento en Simulacros */}
        <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              Promedio Simulacros
            </span>
            <div className="w-9 h-9 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center">
              <Award className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4">
            <div className="text-3xl font-extrabold text-slate-900">
              {academic_summary.simulation_average_score.toFixed(1)}%
            </div>
            <p className="text-xs text-slate-500 mt-1">
              {academic_summary.simulations_passed} simulacros aprobados
            </p>
          </div>
          <div className="text-[11px] text-rose-800 bg-rose-50 px-2 py-0.5 rounded-lg mt-3 inline-flex items-center self-start font-medium">
            Evaluación cronometrada
          </div>
        </div>
      </div>

      {/* Balance comparativo y última actividad */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
          <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <BarChart2 className="w-4 h-4 text-indigo-600" />
            <span>Comparativa por Modalidad de Estudio</span>
          </h3>

          <div className="space-y-3">
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center font-bold text-xs">
                  <Sparkles className="w-4 h-4" />
                </div>
                <div>
                  <div className="font-bold text-slate-800 text-sm">Prácticas Libres</div>
                  <div className="text-xs text-slate-400">
                    {academic_summary.completed_practices} completadas
                  </div>
                </div>
              </div>
              <div className="text-right">
                <div className="font-extrabold text-slate-900 text-base">
                  {academic_summary.practice_average_score.toFixed(1)}%
                </div>
                <div className="text-[10px] text-slate-400">Promedio de acierto</div>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-xl bg-indigo-100 text-indigo-700 flex items-center justify-center font-bold text-xs">
                  <FileCheck className="w-4 h-4" />
                </div>
                <div>
                  <div className="font-bold text-slate-800 text-sm">Simulacros Formales</div>
                  <div className="text-xs text-slate-400">
                    {academic_summary.completed_simulations} presentados ({academic_summary.simulations_passed} aprobados)
                  </div>
                </div>
              </div>
              <div className="text-right">
                <div className="font-extrabold text-slate-900 text-base">
                  {academic_summary.simulation_average_score.toFixed(1)}%
                </div>
                <div className="text-[10px] text-slate-400">Promedio de examen</div>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
          <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <Target className="w-4 h-4 text-indigo-600" />
            <span>Métricas de Calificación y Respuestas</span>
          </h3>

          <div className="grid grid-cols-2 gap-3 text-xs">
            <div className="p-3 rounded-2xl bg-slate-50 border border-slate-100">
              <div className="text-slate-400">Total Preguntas Evaluadas</div>
              <div className="text-lg font-extrabold text-slate-900 mt-0.5">
                {academic_summary.total_questions_evaluated}
              </div>
            </div>

            <div className="p-3 rounded-2xl bg-emerald-50/60 border border-emerald-100">
              <div className="text-emerald-700">Respuestas Correctas</div>
              <div className="text-lg font-extrabold text-emerald-700 mt-0.5">
                {academic_summary.correct_answers}
              </div>
            </div>

            <div className="p-3 rounded-2xl bg-rose-50/60 border border-rose-100">
              <div className="text-rose-700">Respuestas Incorrectas</div>
              <div className="text-lg font-extrabold text-rose-700 mt-0.5">
                {academic_summary.incorrect_answers}
              </div>
            </div>

            <div className="p-3 rounded-2xl bg-amber-50/60 border border-amber-100">
              <div className="text-amber-700">Preguntas Omitidas</div>
              <div className="text-lg font-extrabold text-amber-700 mt-0.5">
                {academic_summary.unanswered_count}
              </div>
            </div>
          </div>

          <div className="pt-2 text-xs text-slate-400 flex items-center justify-between border-t border-slate-100">
            <span className="flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-slate-400" />
              <span>Última actividad:</span>
            </span>
            <span className="font-semibold text-slate-700">
              {formatDate(academic_summary.last_activity_at)}
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}
