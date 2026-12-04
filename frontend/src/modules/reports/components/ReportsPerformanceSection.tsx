import React, { useState } from 'react'
import {
  Layers,
  BookOpen,
  Award,
  AlertTriangle,
  Search,
} from 'lucide-react'
import type {
  DimensionPerformanceItem,
  StudentReportPerformanceResponse,
} from '../types/reports.types'

interface ReportsPerformanceSectionProps {
  data: StudentReportPerformanceResponse
}

export const ReportsPerformanceSection: React.FC<ReportsPerformanceSectionProps> = ({
  data,
}) => {
  const [activeTab, setActiveTab] = useState<'competencies' | 'topics'>('competencies')
  const [searchTerm, setSearchTerm] = useState('')

  const { competencies, topics, strengths, areas_to_improve } = data

  const currentList = activeTab === 'competencies' ? competencies : topics

  const filteredList = currentList.filter((item) =>
    item.name.toLowerCase().includes(searchTerm.toLowerCase())
  )

  return (
    <div className="space-y-8">
      {/* Diagnóstico de Fortalezas y Áreas Críticas */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Fortalezas */}
        <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 space-y-4">
          <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
            <Award className="w-5 h-5 text-emerald-600" />
            <div>
              <h3 className="text-base font-bold text-slate-900">
                Fortalezas Consolidadas
              </h3>
              <p className="text-xs text-slate-500">
                Dimensiones con precisión superior o igual al 75%.
              </p>
            </div>
          </div>

          {strengths.length === 0 ? (
            <div className="p-6 bg-slate-50 rounded-2xl text-center text-xs text-slate-500 border border-slate-100">
              Aún no registras dimensiones consolidadas con alto acierto. Sigue practicando para afianzar tus fortalezas.
            </div>
          ) : (
            <div className="space-y-2.5 max-h-72 overflow-y-auto pr-1">
              {strengths.map((item) => (
                <div
                  key={`strength-${item.type}-${item.id}`}
                  className="p-3.5 rounded-2xl bg-emerald-50/40 border border-emerald-200 space-y-1"
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-slate-900 truncate">
                      {item.name}
                    </span>
                    <span className="font-extrabold text-emerald-700 shrink-0 ml-2">
                      {item.accuracy_percentage}%
                    </span>
                  </div>
                  <p className="text-[11px] text-emerald-900 leading-relaxed">
                    {item.diagnosis || 'Desempeño destacado en este componente.'}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Áreas de Mejora */}
        <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 space-y-4">
          <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
            <AlertTriangle className="w-5 h-5 text-rose-600" />
            <div>
              <h3 className="text-base font-bold text-slate-900">
                Áreas Prioritarias de Mejora
              </h3>
              <p className="text-xs text-slate-500">
                Dimensiones con porcentaje de acierto inferior al 60%.
              </p>
            </div>
          </div>

          {areas_to_improve.length === 0 ? (
            <div className="p-6 bg-emerald-50/50 rounded-2xl text-center text-xs text-emerald-800 border border-emerald-100">
              ¡Excelente! No tienes áreas críticas con rendimiento por debajo del 60%.
            </div>
          ) : (
            <div className="space-y-2.5 max-h-72 overflow-y-auto pr-1">
              {areas_to_improve.map((item) => (
                <div
                  key={`improve-${item.type}-${item.id}`}
                  className="p-3.5 rounded-2xl bg-rose-50/40 border border-rose-200 space-y-1"
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-slate-900 truncate">
                      {item.name}
                    </span>
                    <span className="font-extrabold text-rose-700 shrink-0 ml-2">
                      {item.accuracy_percentage}%
                    </span>
                  </div>
                  <p className="text-[11px] text-rose-900 leading-relaxed">
                    {item.diagnosis || 'Se requiere refuerzo y estudio adicional.'}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Tabla Detallada por Competencias o Temas */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden space-y-4 p-5 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          {/* Selector de dimensión */}
          <div className="flex items-center gap-1.5 p-1 bg-slate-100 rounded-2xl text-xs font-semibold">
            <button
              type="button"
              onClick={() => setActiveTab('competencies')}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl transition-all ${
                activeTab === 'competencies'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Layers className="w-4 h-4 text-indigo-600" />
              <span>Competencias ({competencies.length})</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('topics')}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl transition-all ${
                activeTab === 'topics'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <BookOpen className="w-4 h-4 text-indigo-600" />
              <span>Temas ({topics.length})</span>
            </button>
          </div>

          <div className="relative max-w-xs w-full">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder={`Filtrar ${activeTab === 'competencies' ? 'competencias' : 'temas'}...`}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-indigo-500"
            />
          </div>
        </div>

        {/* Tabla de Rendimiento */}
        <div className="overflow-x-auto pt-2">
          <table className="w-full text-left text-xs text-slate-600">
            <thead className="bg-slate-50 uppercase font-bold text-slate-500 border-b border-slate-200">
              <tr>
                <th className="px-5 py-3">Nombre</th>
                <th className="px-5 py-3 text-center">Evaluadas</th>
                <th className="px-5 py-3 text-center">Aciertos</th>
                <th className="px-5 py-3 text-center">Errores</th>
                <th className="px-5 py-3">Precisión</th>
                <th className="px-5 py-3 text-right">Promedio</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredList.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-5 py-8 text-center text-slate-400">
                    No hay registros disponibles para mostrar.
                  </td>
                </tr>
              ) : (
                filteredList.map((item: DimensionPerformanceItem) => {
                  const pct = Math.round(item.accuracy_percentage)
                  const isHigh = pct >= 75
                  const isLow = pct < 60 && item.total_questions > 0

                  return (
                    <tr key={`${item.type}-${item.id}`} className="hover:bg-slate-50/70">
                      <td className="px-5 py-3.5 font-bold text-slate-900">
                        {item.name}
                      </td>
                      <td className="px-5 py-3.5 text-center font-medium">
                        {item.total_questions}
                      </td>
                      <td className="px-5 py-3.5 text-center font-semibold text-emerald-700">
                        {item.correct_answers}
                      </td>
                      <td className="px-5 py-3.5 text-center font-semibold text-rose-700">
                        {item.incorrect_answers}
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-2">
                          <span
                            className={`font-extrabold text-xs w-10 ${
                              isHigh
                                ? 'text-emerald-700'
                                : isLow
                                ? 'text-rose-700'
                                : 'text-slate-800'
                            }`}
                          >
                            {item.accuracy_percentage}%
                          </span>
                          <div className="w-24 bg-slate-100 rounded-full h-1.5 overflow-hidden hidden sm:block">
                            <div
                              className={`h-1.5 rounded-full ${
                                isHigh
                                  ? 'bg-emerald-500'
                                  : isLow
                                  ? 'bg-rose-500'
                                  : 'bg-indigo-500'
                              }`}
                              style={{ width: `${Math.min(100, item.accuracy_percentage)}%` }}
                            />
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-3.5 text-right font-extrabold text-slate-900">
                        {item.average_score.toFixed(1)}%
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
