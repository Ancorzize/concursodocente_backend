import React from 'react'
import {
  Clock,
  HelpCircle,
  Award,
  Play,
  Briefcase,
  FileCheck,
} from 'lucide-react'
import type { Simulation } from '../types/simulation.types'

interface SimulationCatalogCardProps {
  simulation: Simulation
  onSelect: (simulation: Simulation) => void
}

export const SimulationCatalogCard: React.FC<SimulationCatalogCardProps> = ({
  simulation,
  onSelect,
}) => {
  const passingScore =
    simulation.rules_config?.minimum_passing_score ??
    simulation.rules_config?.passing_score

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-all flex flex-col justify-between overflow-hidden group">
      <div className="p-5 sm:p-6 space-y-4">
        {/* Cabecera y Badges */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-indigo-50 text-indigo-700 border border-indigo-100">
            <FileCheck className="w-3.5 h-3.5" />
            <span>Simulacro Formal</span>
          </span>

          {passingScore !== undefined && passingScore !== null && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-amber-50 text-amber-800 border border-amber-200">
              <Award className="w-3.5 h-3.5 text-amber-600" />
              <span>Mín. {String(passingScore)}% para aprobar</span>
            </span>
          )}
        </div>

        {/* Título y Descripción */}
        <div>
          <h3 className="text-lg font-bold text-slate-900 group-hover:text-indigo-600 transition-colors">
            {simulation.title}
          </h3>
          <p className="mt-1.5 text-xs sm:text-sm text-slate-600 line-clamp-3 leading-relaxed">
            {simulation.description ||
              'Simulacro estructurado con temporizador oficial, preguntas aleatorias y evaluación formal dimensional.'}
          </p>
        </div>

        {/* Metadatos institucionales */}
        <div className="pt-2 border-t border-slate-100 space-y-1.5 text-xs text-slate-500">
          {simulation.selection_process && (
            <div className="flex items-center gap-1.5 truncate">
              <span className="font-semibold text-slate-700">Proceso:</span>
              <span className="truncate">{simulation.selection_process.name}</span>
            </div>
          )}
          {simulation.teaching_position && (
            <div className="flex items-center gap-1.5 truncate">
              <Briefcase className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <span className="truncate">{simulation.teaching_position.name}</span>
            </div>
          )}
        </div>
      </div>

      {/* Footer con Métricas y Botón */}
      <div className="p-4 sm:p-5 bg-slate-50 border-t border-slate-100 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 text-xs text-slate-600 font-medium">
          <div className="flex items-center gap-1">
            <HelpCircle className="w-4 h-4 text-slate-400" />
            <span>{simulation.total_questions} preguntas</span>
          </div>

          <div className="flex items-center gap-1">
            <Clock className="w-4 h-4 text-slate-400" />
            <span>
              {simulation.time_limit_minutes
                ? `${simulation.time_limit_minutes} min`
                : 'Sin límite'}
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={() => onSelect(simulation)}
          className="inline-flex items-center gap-1.5 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 text-white text-xs sm:text-sm font-semibold rounded-xl shadow-sm transition-all"
        >
          <Play className="w-3.5 h-3.5 fill-current" />
          <span>Presentar</span>
        </button>
      </div>
    </div>
  )
}
