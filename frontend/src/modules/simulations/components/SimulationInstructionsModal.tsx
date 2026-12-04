import React from 'react'
import {
  X,
  Play,
  Clock,
  HelpCircle,
  Award,
  AlertTriangle,
  ShieldAlert,
} from 'lucide-react'
import type { Simulation } from '../types/simulation.types'

interface SimulationInstructionsModalProps {
  simulation: Simulation
  onClose: () => void
  onConfirmStart: () => Promise<void>
  loading: boolean
}

export const SimulationInstructionsModal: React.FC<SimulationInstructionsModalProps> = ({
  simulation,
  onClose,
  onConfirmStart,
  loading,
}) => {
  const passingScore =
    simulation.rules_config?.minimum_passing_score ??
    simulation.rules_config?.passing_score

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-7 shadow-2xl border border-slate-200 animate-in fade-in zoom-in-95 duration-150">
        <div className="flex items-start justify-between pb-3 border-b border-slate-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-100 text-indigo-700 flex items-center justify-center">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[11px] font-bold text-indigo-600 uppercase tracking-wider">
                Instrucciones Oficiales
              </span>
              <h3 className="text-lg font-bold text-slate-900 line-clamp-1">
                {simulation.title}
              </h3>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="text-slate-400 hover:text-slate-600 p-1 rounded-lg"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Resumen de parámetros */}
        <div className="mt-5 grid grid-cols-2 sm:grid-cols-3 gap-3">
          <div className="bg-slate-50 border border-slate-100 rounded-xl p-3 text-center">
            <HelpCircle className="w-4 h-4 text-indigo-600 mx-auto mb-1" />
            <div className="text-xs text-slate-500 font-medium">Preguntas</div>
            <div className="text-base font-bold text-slate-900">
              {simulation.total_questions}
            </div>
          </div>

          <div className="bg-slate-50 border border-slate-100 rounded-xl p-3 text-center">
            <Clock className="w-4 h-4 text-indigo-600 mx-auto mb-1" />
            <div className="text-xs text-slate-500 font-medium">Tiempo Límite</div>
            <div className="text-base font-bold text-slate-900">
              {simulation.time_limit_minutes ? `${simulation.time_limit_minutes} min` : 'Sin límite'}
            </div>
          </div>

          <div className="bg-slate-50 border border-slate-100 rounded-xl p-3 text-center col-span-2 sm:col-span-1">
            <Award className="w-4 h-4 text-amber-500 mx-auto mb-1" />
            <div className="text-xs text-slate-500 font-medium">Aprobación</div>
            <div className="text-base font-bold text-slate-900">
              {passingScore !== undefined && passingScore !== null
                ? `${String(passingScore)}%`
                : 'Diagnóstica'}
            </div>
          </div>
        </div>

        {/* Instrucciones y Reglas de Integridad */}
        <div className="mt-5 space-y-2.5 text-xs text-slate-600">
          <div className="flex items-start gap-2 bg-indigo-50/60 p-3 rounded-xl border border-indigo-100 text-indigo-950">
            <Clock className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
            <span>
              <strong>Control de tiempo oficial:</strong> El temporizador corre de forma
              continua en el servidor. Si recargas o sales de la pestaña, el tiempo continuará
              descontándose.
            </span>
          </div>

          <div className="flex items-start gap-2 bg-amber-50/60 p-3 rounded-xl border border-amber-200 text-amber-950">
            <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            <span>
              <strong>Finalización automática:</strong> Si el cronómetro llega a cero antes de
              que entregues el examen, el sistema cerrará el intento y evaluará las respuestas
              guardadas hasta ese instante.
            </span>
          </div>
        </div>

        {/* Botones de acción */}
        <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 rounded-xl transition-colors"
          >
            Cancelar
          </button>

          <button
            type="button"
            onClick={onConfirmStart}
            disabled={loading}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 text-white text-sm font-semibold rounded-xl shadow-sm transition-all disabled:opacity-50"
          >
            {loading ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                <span>Generando examen...</span>
              </>
            ) : (
              <>
                <Play className="w-4 h-4 fill-current" />
                <span>Iniciar Simulacro Ahora</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  )
}
