import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Layers,
  CheckCircle2,
  HelpCircle,
  AlertTriangle,
  Play,
  Search,
} from 'lucide-react'
import type {
  PerformanceLevel,
  ProgressCompetenciesResponse,
  ProgressCompetencyItem,
} from '../types/progress.types'

interface ProgressCompetenciesSectionProps {
  data: ProgressCompetenciesResponse
}

export const ProgressCompetenciesSection: React.FC<ProgressCompetenciesSectionProps> = ({
  data,
}) => {
  const [searchTerm, setSearchTerm] = useState('')
  const [levelFilter, setLevelFilter] = useState<PerformanceLevel | 'all'>('all')

  const { summary, competencies } = data

  const filteredCompetencies = competencies.filter((c) => {
    const matchesSearch =
      c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (c.code && c.code.toLowerCase().includes(searchTerm.toLowerCase()))

    const matchesLevel =
      levelFilter === 'all' ? true : c.performance_level === levelFilter

    return matchesSearch && matchesLevel
  })

  const getLevelBadge = (level: PerformanceLevel) => {
    switch (level) {
      case 'mastered':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>Dominada</span>
          </span>
        )
      case 'in_progress':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-indigo-50 text-indigo-700 border border-indigo-200">
            <Layers className="w-3.5 h-3.5" />
            <span>En Progreso</span>
          </span>
        )
      case 'needs_reinforcement':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-rose-50 text-rose-700 border border-rose-200">
            <AlertTriangle className="w-3.5 h-3.5" />
            <span>Requiere Refuerzo</span>
          </span>
        )
      case 'not_started':
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-slate-100 text-slate-600 border border-slate-200">
            <HelpCircle className="w-3.5 h-3.5" />
            <span>Sin Iniciar</span>
          </span>
        )
    }
  }

  return (
    <div className="space-y-6">
      {/* Resumen Superior */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm text-center">
          <div className="text-xs font-bold text-slate-500 uppercase tracking-wider">
            Total Competencias
          </div>
          <div className="text-3xl font-extrabold text-slate-900 mt-1">
            {summary.total_competencies}
          </div>
          <p className="text-xs text-slate-400 mt-0.5">Asignadas a tu perfil</p>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm text-center">
          <div className="text-xs font-bold text-emerald-700 uppercase tracking-wider">
            Evaluadas
          </div>
          <div className="text-3xl font-extrabold text-emerald-700 mt-1">
            {summary.evaluated_competencies}
          </div>
          <p className="text-xs text-slate-400 mt-0.5">Con preguntas respondidas</p>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm text-center">
          <div className="text-xs font-bold text-amber-700 uppercase tracking-wider">
            Pendientes
          </div>
          <div className="text-3xl font-extrabold text-amber-700 mt-1">
            {summary.pending_competencies}
          </div>
          <p className="text-xs text-slate-400 mt-0.5">Aún sin evaluar</p>
        </div>
      </div>

      {/* Controles de Búsqueda y Filtro */}
      <div className="bg-white p-4 sm:p-5 rounded-3xl border border-slate-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Buscar competencia por nombre o código..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1.5 text-xs font-medium bg-slate-100 p-1 rounded-2xl self-start md:self-auto">
          <button
            type="button"
            onClick={() => setLevelFilter('all')}
            className={`px-3 py-1.5 rounded-xl transition-all ${
              levelFilter === 'all'
                ? 'bg-white text-slate-900 shadow-sm font-bold'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Todas ({competencies.length})
          </button>
          <button
            type="button"
            onClick={() => setLevelFilter('mastered')}
            className={`px-3 py-1.5 rounded-xl transition-all ${
              levelFilter === 'mastered'
                ? 'bg-emerald-600 text-white shadow-sm font-bold'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Dominadas
          </button>
          <button
            type="button"
            onClick={() => setLevelFilter('in_progress')}
            className={`px-3 py-1.5 rounded-xl transition-all ${
              levelFilter === 'in_progress'
                ? 'bg-indigo-600 text-white shadow-sm font-bold'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            En Progreso
          </button>
          <button
            type="button"
            onClick={() => setLevelFilter('needs_reinforcement')}
            className={`px-3 py-1.5 rounded-xl transition-all ${
              levelFilter === 'needs_reinforcement'
                ? 'bg-rose-600 text-white shadow-sm font-bold'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Refuerzo
          </button>
          <button
            type="button"
            onClick={() => setLevelFilter('not_started')}
            className={`px-3 py-1.5 rounded-xl transition-all ${
              levelFilter === 'not_started'
                ? 'bg-slate-700 text-white shadow-sm font-bold'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Sin Iniciar
          </button>
        </div>
      </div>

      {/* Lista de Competencias */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredCompetencies.length === 0 ? (
          <div className="col-span-full bg-white rounded-3xl p-10 text-center border border-slate-200 text-slate-500">
            No se encontraron competencias con los criterios seleccionados.
          </div>
        ) : (
          filteredCompetencies.map((comp: ProgressCompetencyItem) => {
            const hasActivity = comp.attempts_count > 0

            return (
              <div
                key={comp.competency_id}
                className="bg-white rounded-3xl border border-slate-200 shadow-sm p-5 sm:p-6 space-y-4 flex flex-col justify-between hover:border-slate-300 transition-all"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    {comp.code && (
                      <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                        {comp.code}
                      </span>
                    )}
                    {getLevelBadge(comp.performance_level)}
                  </div>

                  <h4 className="text-base font-bold text-slate-900 leading-snug">
                    {comp.name}
                  </h4>
                </div>

                {/* Métricas y Progreso */}
                <div className="space-y-3 pt-2 border-t border-slate-100 text-xs">
                  {hasActivity ? (
                    <>
                      <div className="flex items-center justify-between font-semibold">
                        <span className="text-slate-600">Precisión de acierto:</span>
                        <span className="text-slate-900 font-bold text-sm">
                          {comp.accuracy_percentage}%
                        </span>
                      </div>

                      <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
                        <div
                          className={`h-2 rounded-full transition-all duration-500 ${
                            comp.performance_level === 'mastered'
                              ? 'bg-emerald-500'
                              : comp.performance_level === 'in_progress'
                              ? 'bg-indigo-500'
                              : 'bg-rose-500'
                          }`}
                          style={{ width: `${comp.accuracy_percentage}%` }}
                        />
                      </div>

                      <div className="grid grid-cols-3 gap-2 pt-1 text-center">
                        <div className="bg-slate-50 p-2 rounded-xl border border-slate-100">
                          <div className="text-[10px] text-slate-400">Evaluadas</div>
                          <div className="font-bold text-slate-800 text-sm">
                            {comp.total_questions}
                          </div>
                        </div>

                        <div className="bg-emerald-50/60 p-2 rounded-xl border border-emerald-100">
                          <div className="text-[10px] text-emerald-700">Correctas</div>
                          <div className="font-bold text-emerald-700 text-sm">
                            {comp.correct_answers}
                          </div>
                        </div>

                        <div className="bg-rose-50/60 p-2 rounded-xl border border-rose-100">
                          <div className="text-[10px] text-rose-700">Incorrectas</div>
                          <div className="font-bold text-rose-700 text-sm">
                            {comp.incorrect_answers}
                          </div>
                        </div>
                      </div>
                    </>
                  ) : (
                    <div className="text-xs text-slate-400 py-4 text-center bg-slate-50 rounded-2xl border border-slate-100">
                      Sin sesiones registradas en esta competencia.
                    </div>
                  )}
                </div>

                {/* Acción para Practicar */}
                <div className="pt-2">
                  <Link
                    to="/estudiante/practica"
                    className="w-full inline-flex items-center justify-center gap-1.5 py-2 px-4 rounded-xl text-xs font-semibold bg-indigo-50 hover:bg-indigo-100 text-indigo-700 transition-colors"
                  >
                    <Play className="w-3 h-3 fill-current" />
                    <span>Practicar esta competencia</span>
                  </Link>
                </div>
              </div>
            )
          })
        )}
      </div>
    </div>
  )
}
