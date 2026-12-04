import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  BookOpen,
  CheckCircle2,
  AlertTriangle,
  HelpCircle,
  Play,
  Search,
  Filter,
} from 'lucide-react'
import type {
  PerformanceLevel,
  ProgressTopicItem,
  ProgressTopicsResponse,
} from '../types/progress.types'

interface ProgressTopicsSectionProps {
  data: ProgressTopicsResponse
}

export const ProgressTopicsSection: React.FC<ProgressTopicsSectionProps> = ({
  data,
}) => {
  const [searchTerm, setSearchTerm] = useState('')
  const [competencyFilter, setCompetencyFilter] = useState<string>('all')
  const [levelFilter, setLevelFilter] = useState<PerformanceLevel | 'all'>('all')

  const { summary, topics } = data

  // Extraer lista única de competencias asignadas
  const uniqueCompetencies = Array.from(
    new Map(
      topics
        .filter((t) => t.competency)
        .map((t) => [t.competency!.id, t.competency!.name])
    ).entries()
  )

  const filteredTopics = topics.filter((t) => {
    const matchesSearch =
      t.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (t.code && t.code.toLowerCase().includes(searchTerm.toLowerCase()))

    const matchesCompetency =
      competencyFilter === 'all'
        ? true
        : t.competency && String(t.competency.id) === competencyFilter

    const matchesLevel =
      levelFilter === 'all' ? true : t.performance_level === levelFilter

    return matchesSearch && matchesCompetency && matchesLevel
  })

  const getLevelBadge = (level: PerformanceLevel) => {
    switch (level) {
      case 'mastered':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
            <CheckCircle2 className="w-3 h-3" />
            <span>Dominado</span>
          </span>
        )
      case 'in_progress':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-200">
            <BookOpen className="w-3 h-3" />
            <span>En Progreso</span>
          </span>
        )
      case 'needs_reinforcement':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-rose-50 text-rose-700 border border-rose-200">
            <AlertTriangle className="w-3 h-3" />
            <span>Refuerzo</span>
          </span>
        )
      case 'not_started':
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-slate-100 text-slate-600 border border-slate-200">
            <HelpCircle className="w-3 h-3" />
            <span>Sin Iniciar</span>
          </span>
        )
    }
  }

  return (
    <div className="space-y-6">
      {/* Resumen */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm text-center">
          <div className="text-xs font-bold text-slate-500 uppercase tracking-wider">
            Total Temas
          </div>
          <div className="text-3xl font-extrabold text-slate-900 mt-1">
            {summary.total_topics}
          </div>
          <p className="text-xs text-slate-400 mt-0.5">En la estructura curricular</p>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm text-center">
          <div className="text-xs font-bold text-emerald-700 uppercase tracking-wider">
            Evaluados
          </div>
          <div className="text-3xl font-extrabold text-emerald-700 mt-1">
            {summary.evaluated_topics}
          </div>
          <p className="text-xs text-slate-400 mt-0.5">Con preguntas respondidas</p>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm text-center">
          <div className="text-xs font-bold text-amber-700 uppercase tracking-wider">
            Pendientes
          </div>
          <div className="text-3xl font-extrabold text-amber-700 mt-1">
            {summary.pending_topics}
          </div>
          <p className="text-xs text-slate-400 mt-0.5">Sin práctica aún</p>
        </div>
      </div>

      {/* Controles de Filtros */}
      <div className="bg-white p-4 sm:p-5 rounded-3xl border border-slate-200 shadow-sm space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Buscar tema por nombre o código..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Filtro por competencia */}
            {uniqueCompetencies.length > 0 && (
              <div className="flex items-center gap-1.5 text-xs">
                <Filter className="w-3.5 h-3.5 text-slate-400" />
                <select
                  value={competencyFilter}
                  onChange={(e) => setCompetencyFilter(e.target.value)}
                  className="px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-700 text-xs focus:outline-none focus:ring-1 focus:ring-indigo-500"
                >
                  <option value="all">Todas las competencias</option>
                  {uniqueCompetencies.map(([id, name]) => (
                    <option key={id} value={String(id)}>
                      {name}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {/* Filtro por estado */}
            <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl text-xs font-medium">
              <button
                type="button"
                onClick={() => setLevelFilter('all')}
                className={`px-2.5 py-1 rounded-lg transition-all ${
                  levelFilter === 'all'
                    ? 'bg-white text-slate-900 shadow-sm font-bold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Todos
              </button>
              <button
                type="button"
                onClick={() => setLevelFilter('mastered')}
                className={`px-2.5 py-1 rounded-lg transition-all ${
                  levelFilter === 'mastered'
                    ? 'bg-emerald-600 text-white shadow-sm font-bold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Dominados
              </button>
              <button
                type="button"
                onClick={() => setLevelFilter('needs_reinforcement')}
                className={`px-2.5 py-1 rounded-lg transition-all ${
                  levelFilter === 'needs_reinforcement'
                    ? 'bg-rose-600 text-white shadow-sm font-bold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Refuerzo
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Lista de Temas */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="divide-y divide-slate-100">
          {filteredTopics.length === 0 ? (
            <div className="p-10 text-center text-slate-500 text-sm">
              No se encontraron temas con los criterios de búsqueda.
            </div>
          ) : (
            filteredTopics.map((topic: ProgressTopicItem) => {
              const hasActivity = topic.attempts_count > 0

              return (
                <div
                  key={topic.topic_id}
                  className="p-5 sm:p-6 hover:bg-slate-50/70 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="space-y-1.5 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      {topic.code && (
                        <span className="text-[10px] font-bold text-slate-400 uppercase">
                          {topic.code}
                        </span>
                      )}
                      {topic.competency && (
                        <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-semibold bg-indigo-50 text-indigo-700">
                          {topic.competency.name}
                        </span>
                      )}
                      {getLevelBadge(topic.performance_level)}
                    </div>

                    <h4 className="font-bold text-slate-900 text-sm sm:text-base">
                      {topic.name}
                    </h4>

                    {hasActivity ? (
                      <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500 pt-1">
                        <span>
                          {topic.correct_answers} / {topic.total_questions} aciertos (
                          <strong className="text-slate-800">{topic.accuracy_percentage}%</strong>)
                        </span>
                        <span>{topic.attempts_count} sesiones evaluadas</span>
                      </div>
                    ) : (
                      <div className="text-xs text-slate-400">
                        Tema aún sin preguntas evaluadas.
                      </div>
                    )}
                  </div>

                  {/* Barra de progreso y botón de práctica */}
                  <div className="flex items-center gap-4 shrink-0 sm:w-64 justify-between sm:justify-end">
                    {hasActivity && (
                      <div className="flex-1 max-w-[120px] hidden sm:block">
                        <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
                          <div
                            className={`h-2 rounded-full ${
                              topic.performance_level === 'mastered'
                                ? 'bg-emerald-500'
                                : topic.performance_level === 'in_progress'
                                ? 'bg-indigo-500'
                                : 'bg-rose-500'
                            }`}
                            style={{ width: `${topic.accuracy_percentage}%` }}
                          />
                        </div>
                      </div>
                    )}

                    <Link
                      to="/estudiante/practica"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 rounded-xl text-xs font-semibold transition-colors"
                    >
                      <Play className="w-3 h-3 fill-current" />
                      <span>Practicar</span>
                    </Link>
                  </div>
                </div>
              )
            })
          )}
        </div>
      </div>
    </div>
  )
}
