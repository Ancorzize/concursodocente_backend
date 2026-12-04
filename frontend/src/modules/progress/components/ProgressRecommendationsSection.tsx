import React from 'react'
import { Link } from 'react-router-dom'
import {
  AlertTriangle,
  BookOpen,
  Award,
  Play,
  ArrowRight,
  Layers,
  Sparkles,
} from 'lucide-react'
import type { ProgressRecommendationsResponse } from '../types/progress.types'

interface ProgressRecommendationsSectionProps {
  data: ProgressRecommendationsResponse
}

export const ProgressRecommendationsSection: React.FC<ProgressRecommendationsSectionProps> = ({
  data,
}) => {
  const { summary, critical_areas, unpracticed_topics, strengths } = data

  return (
    <div className="space-y-8">
      {/* Resumen de Recomendaciones */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-rose-50 border border-rose-200 p-5 rounded-3xl text-center">
          <AlertTriangle className="w-5 h-5 text-rose-600 mx-auto mb-1" />
          <div className="text-xs font-bold text-rose-800 uppercase tracking-wider">
            Áreas Críticas
          </div>
          <div className="text-3xl font-extrabold text-rose-700 mt-1">
            {summary.critical_areas_count}
          </div>
          <p className="text-xs text-rose-600 mt-0.5">Requieren refuerzo prioritario</p>
        </div>

        <div className="bg-amber-50 border border-amber-200 p-5 rounded-3xl text-center">
          <BookOpen className="w-5 h-5 text-amber-600 mx-auto mb-1" />
          <div className="text-xs font-bold text-amber-800 uppercase tracking-wider">
            Temas Sin Practicar
          </div>
          <div className="text-3xl font-extrabold text-amber-700 mt-1">
            {summary.unpracticed_topics_count}
          </div>
          <p className="text-xs text-amber-600 mt-0.5">Pendientes de evaluación</p>
        </div>

        <div className="bg-emerald-50 border border-emerald-200 p-5 rounded-3xl text-center">
          <Award className="w-5 h-5 text-emerald-600 mx-auto mb-1" />
          <div className="text-xs font-bold text-emerald-800 uppercase tracking-wider">
            Fortalezas
          </div>
          <div className="text-3xl font-extrabold text-emerald-700 mt-1">
            {summary.strengths_count}
          </div>
          <p className="text-xs text-emerald-600 mt-0.5">Conceptos consolidados</p>
        </div>
      </div>

      {/* 1. Áreas Críticas */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 sm:p-7 space-y-4">
        <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
          <AlertTriangle className="w-5 h-5 text-rose-600" />
          <div>
            <h3 className="text-lg font-bold text-slate-900">
              Áreas Prioritarias de Refuerzo
            </h3>
            <p className="text-xs text-slate-500">
              Competencias y temas donde tu porcentaje de acierto es menor al 60%.
            </p>
          </div>
        </div>

        {critical_areas.length === 0 ? (
          <div className="p-6 bg-emerald-50/50 rounded-2xl border border-emerald-100 text-center text-xs text-emerald-800">
            ¡Excelente! No tienes áreas críticas con rendimiento inferior al 60%.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {critical_areas.map((item) => (
              <div
                key={`${item.type}-${item.id}`}
                className="p-5 rounded-2xl border border-rose-200 bg-rose-50/30 space-y-3 flex flex-col justify-between"
              >
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold bg-rose-100 text-rose-800 uppercase">
                      {item.type === 'competency' ? 'Competencia' : 'Tema'}
                    </span>
                    <span className="text-xs font-extrabold text-rose-700">
                      {item.accuracy_percentage}% precisión
                    </span>
                  </div>

                  <h4 className="font-bold text-slate-900 text-sm">
                    {item.name}
                  </h4>

                  {item.competency_name && (
                    <div className="text-xs text-slate-500 flex items-center gap-1">
                      <Layers className="w-3 h-3 text-slate-400" />
                      <span>{item.competency_name}</span>
                    </div>
                  )}

                  <p className="text-xs text-slate-600 pt-1 leading-relaxed">
                    {item.recommendation}
                  </p>
                </div>

                <div className="pt-2">
                  <Link
                    to="/estudiante/practica"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-semibold shadow-sm transition-all"
                  >
                    <Play className="w-3 h-3 fill-current" />
                    <span>Practicar Ahora</span>
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 2. Temas Sin Practicar */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 sm:p-7 space-y-4">
        <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
          <BookOpen className="w-5 h-5 text-amber-600" />
          <div>
            <h3 className="text-lg font-bold text-slate-900">
              Temas Pendientes por Explorar
            </h3>
            <p className="text-xs text-slate-500">
              Temas correspondientes a tu perfil que aún no cuentan con evaluaciones registradas.
            </p>
          </div>
        </div>

        {unpracticed_topics.length === 0 ? (
          <div className="p-6 bg-slate-50 rounded-2xl border border-slate-100 text-center text-xs text-slate-600">
            Has completado al menos una sesión en cada uno de los temas del perfil.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {unpracticed_topics.map((item) => (
              <div
                key={`unpracticed-${item.id}`}
                className="p-4 rounded-2xl border border-amber-200 bg-amber-50/20 space-y-2.5 flex flex-col justify-between"
              >
                <div>
                  {item.competency_name && (
                    <span className="text-[10px] font-semibold text-amber-800 bg-amber-100/60 px-2 py-0.5 rounded">
                      {item.competency_name}
                    </span>
                  )}
                  <h4 className="font-bold text-slate-900 text-sm mt-1.5">
                    {item.name}
                  </h4>
                  <p className="text-xs text-slate-500 mt-1">
                    {item.recommendation}
                  </p>
                </div>

                <div className="pt-2">
                  <Link
                    to="/estudiante/practica"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-amber-600 hover:bg-amber-700 text-white rounded-xl text-xs font-semibold transition-all"
                  >
                    <span>Iniciar Práctica</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 3. Fortalezas Consolidadas */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 sm:p-7 space-y-4">
        <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
          <Sparkles className="w-5 h-5 text-emerald-600" />
          <div>
            <h3 className="text-lg font-bold text-slate-900">
              Fortalezas Consolidadas
            </h3>
            <p className="text-xs text-slate-500">
              Áreas donde has alcanzado o superado el 75% de precisión con volumen de preguntas evaluadas.
            </p>
          </div>
        </div>

        {strengths.length === 0 ? (
          <div className="p-6 bg-slate-50 rounded-2xl border border-slate-100 text-center text-xs text-slate-500">
            Continúa practicando para consolidar tus primeras fortalezas académicas (requiere al menos 3 preguntas evaluadas con ≥75% de acierto).
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {strengths.map((item) => (
              <div
                key={`strength-${item.type}-${item.id}`}
                className="p-4 rounded-2xl border border-emerald-200 bg-emerald-50/30 space-y-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] font-bold text-emerald-800 uppercase bg-emerald-100 px-2 py-0.5 rounded">
                    {item.type === 'competency' ? 'Competencia' : 'Tema'}
                  </span>
                  <span className="text-xs font-extrabold text-emerald-700">
                    {item.accuracy_percentage}% precisión
                  </span>
                </div>

                <h4 className="font-bold text-slate-900 text-sm">
                  {item.name}
                </h4>

                <p className="text-xs text-slate-600 leading-relaxed">
                  {item.recommendation}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
