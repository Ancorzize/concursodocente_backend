import React, { useState } from 'react'
import {
  CheckCircle2,
  XCircle,
  AlertCircle,
  History,
  Layers,
  BookOpen,
  HelpCircle,
  Lightbulb,
  Check,
  X,
  Target,
  BarChart3,
  Award,
  ArrowLeft,
  FileCheck,
} from 'lucide-react'
import type {
  Evaluation,
  Simulation,
  SimulationQuestion,
} from '../types/simulation.types'

interface SimulationResultsViewProps {
  evaluation: Evaluation
  questions: SimulationQuestion[]
  simulation: Simulation | null
  onBackToCatalog: () => void
  onGoToHistory: () => void
}

type FilterReviewType = 'all' | 'correct' | 'incorrect' | 'unanswered'

export const SimulationResultsView: React.FC<SimulationResultsViewProps> = ({
  evaluation,
  questions,
  simulation,
  onBackToCatalog,
  onGoToHistory,
}) => {
  const [filterReview, setFilterReview] = useState<FilterReviewType>('all')

  const percentage = Math.round(evaluation.percentage)
  const isPassed = evaluation.passed === true
  const isFailed = evaluation.passed === false

  const rulesConfig = (evaluation.rules_snapshot as any)?.rules_config
  const passingScore =
    rulesConfig?.minimum_passing_score ?? rulesConfig?.passing_score

  const filteredQuestions = questions.filter((q) => {
    if (filterReview === 'all') return true
    if (filterReview === 'correct') return q.is_correct === true
    if (filterReview === 'incorrect') return q.is_answered && q.is_correct === false
    if (filterReview === 'unanswered') return !q.is_answered
    return true
  })

  const competencyBreakdowns =
    evaluation.breakdowns?.filter(
      (b) => b.dimension_type === 'competency' || b.dimension_type === 'Competencia'
    ) ?? []

  const topicBreakdowns =
    evaluation.breakdowns?.filter(
      (b) => b.dimension_type === 'topic' || b.dimension_type === 'Tema'
    ) ?? []

  return (
    <div className="space-y-8 animate-in fade-in duration-200">
      {/* Tarjeta de Resumen Oficial / Score Banner */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
        <div
          className={`p-6 sm:p-8 text-white ${
            isPassed
              ? 'bg-gradient-to-r from-emerald-900 to-teal-950'
              : isFailed
              ? 'bg-gradient-to-r from-slate-900 to-rose-950'
              : 'bg-gradient-to-r from-slate-900 to-indigo-950'
          }`}
        >
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="text-center md:text-left">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-white/10 rounded-full text-xs font-semibold text-slate-100 mb-2">
                <FileCheck className="w-3.5 h-3.5 text-amber-300" />
                <span>Resultado Oficial del Simulacro</span>
              </div>

              <h2 className="text-2xl sm:text-3xl font-extrabold text-white">
                {simulation?.title || 'Simulacro Formal Evaluado'}
              </h2>

              <p className="mt-1 text-slate-200 text-sm max-w-xl">
                {isPassed
                  ? '¡Felicitaciones! Has superado el puntaje mínimo aprobatorio establecido para este examen.'
                  : isFailed
                  ? 'No has alcanzado el puntaje mínimo aprobatorio en esta oportunidad. Revisa la fundamentación para fortalecer tus competencias.'
                  : 'Has completado la prueba diagnóstica formal. Consulta tus desgloses pedagógicos a continuación.'}
              </p>

              {passingScore !== undefined && passingScore !== null && (
                <div className="mt-3 inline-flex items-center gap-2 text-xs font-semibold px-3 py-1 bg-white/10 rounded-lg">
                  <Award className="w-4 h-4 text-amber-300" />
                  <span>
                    Puntaje mínimo aprobatorio configurado: {String(passingScore)}%
                  </span>
                </div>
              )}
            </div>

            {/* Insignia de Calificación y Aprobación */}
            <div className="flex flex-col items-center justify-center w-40 h-40 rounded-3xl border-2 p-4 text-center shrink-0 bg-white shadow-lg text-slate-900">
              <div
                className={`text-4xl font-extrabold ${
                  isPassed ? 'text-emerald-600' : isFailed ? 'text-rose-600' : 'text-indigo-600'
                }`}
              >
                {percentage}%
              </div>

              <div className="mt-1">
                {isPassed ? (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-extrabold bg-emerald-100 text-emerald-800">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>APROBADO</span>
                  </span>
                ) : isFailed ? (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-extrabold bg-rose-100 text-rose-800">
                    <XCircle className="w-3.5 h-3.5" />
                    <span>NO APROBADO</span>
                  </span>
                ) : (
                  <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                    CALIFICADO
                  </span>
                )}
              </div>

              <div className="text-[11px] text-slate-500 font-medium mt-1">
                Puntaje: {evaluation.score.toFixed(1)} / 100
              </div>
            </div>
          </div>

          {/* Cuadrícula de Métricas de Examen */}
          <div className="mt-6 pt-6 border-t border-white/10 grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="bg-white/5 rounded-2xl p-3 border border-white/10">
              <div className="text-xs text-slate-300 font-medium flex items-center gap-1.5">
                <Target className="w-3.5 h-3.5 text-indigo-300" />
                <span>Total Preguntas</span>
              </div>
              <div className="text-xl font-bold text-white mt-1">
                {evaluation.total_questions}
              </div>
            </div>

            <div className="bg-white/5 rounded-2xl p-3 border border-white/10">
              <div className="text-xs text-slate-300 font-medium flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                <span>Correctas</span>
              </div>
              <div className="text-xl font-bold text-emerald-400 mt-1">
                {evaluation.correct_answers}
              </div>
            </div>

            <div className="bg-white/5 rounded-2xl p-3 border border-white/10">
              <div className="text-xs text-slate-300 font-medium flex items-center gap-1.5">
                <XCircle className="w-3.5 h-3.5 text-rose-400" />
                <span>Incorrectas</span>
              </div>
              <div className="text-xl font-bold text-rose-400 mt-1">
                {evaluation.incorrect_answers}
              </div>
            </div>

            <div className="bg-white/5 rounded-2xl p-3 border border-white/10">
              <div className="text-xs text-slate-300 font-medium flex items-center gap-1.5">
                <AlertCircle className="w-3.5 h-3.5 text-amber-400" />
                <span>Omitidas</span>
              </div>
              <div className="text-xl font-bold text-amber-400 mt-1">
                {evaluation.unanswered_count}
              </div>
            </div>
          </div>
        </div>

        {/* Barra de Acciones */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={onBackToCatalog}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-xl hover:bg-slate-50 transition-colors shadow-sm"
          >
            <ArrowLeft className="w-4 h-4 text-slate-500" />
            <span>Volver a Catálogo de Simulacros</span>
          </button>

          <button
            type="button"
            onClick={onGoToHistory}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl transition-all shadow-sm"
          >
            <History className="w-4 h-4" />
            <span>Ver Mi Historial de Exámenes</span>
          </button>
        </div>
      </div>

      {/* Desglose Dimensional por Competencias y Temas */}
      {(competencyBreakdowns.length > 0 || topicBreakdowns.length > 0) && (
        <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 sm:p-7 space-y-6">
          <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
            <BarChart3 className="w-5 h-5 text-indigo-600" />
            <h3 className="text-lg font-bold text-slate-900">
              Desglose Dimensional del Desempeño
            </h3>
          </div>

          {competencyBreakdowns.length > 0 && (
            <div>
              <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3 flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-indigo-600" />
                <span>Competencias Evaluadas</span>
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {competencyBreakdowns.map((b) => {
                  const pct = Math.round(b.percentage)
                  return (
                    <div
                      key={b.id}
                      className="p-4 rounded-2xl border border-slate-200 bg-slate-50/50 space-y-2"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-sm text-slate-800 line-clamp-1">
                          {b.dimension_name}
                        </span>
                        <span className="text-xs font-bold text-slate-700 shrink-0">
                          {b.correct_answers} / {b.total_questions} ({pct}%)
                        </span>
                      </div>
                      <div className="w-full bg-slate-200 rounded-full h-2 overflow-hidden">
                        <div
                          className={`h-2 rounded-full ${
                            pct >= 70
                              ? 'bg-emerald-500'
                              : pct >= 50
                              ? 'bg-amber-500'
                              : 'bg-rose-500'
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
            <div>
              <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3 flex items-center gap-1.5">
                <BookOpen className="w-3.5 h-3.5 text-indigo-600" />
                <span>Temas Evaluados</span>
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {topicBreakdowns.map((b) => {
                  const pct = Math.round(b.percentage)
                  return (
                    <div
                      key={b.id}
                      className="p-4 rounded-2xl border border-slate-200 bg-slate-50/50 space-y-2"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-sm text-slate-800 line-clamp-1">
                          {b.dimension_name}
                        </span>
                        <span className="text-xs font-bold text-slate-700 shrink-0">
                          {b.correct_answers} / {b.total_questions} ({pct}%)
                        </span>
                      </div>
                      <div className="w-full bg-slate-200 rounded-full h-2 overflow-hidden">
                        <div
                          className={`h-2 rounded-full ${
                            pct >= 70
                              ? 'bg-emerald-500'
                              : pct >= 50
                              ? 'bg-amber-500'
                              : 'bg-rose-500'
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
      )}

      {/* Revisión Pedagógica Detallada (Pregunta a Pregunta) */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 sm:p-7 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
          <div>
            <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <Lightbulb className="w-5 h-5 text-amber-500" />
              <span>Retroalimentación Pedagógica del Examen</span>
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Revisa la justificación y fundamentación de cada una de las preguntas formuladas.
            </p>
          </div>

          <div className="flex items-center gap-1.5 p-1 bg-slate-100 rounded-xl self-start sm:self-auto text-xs font-medium">
            <button
              type="button"
              onClick={() => setFilterReview('all')}
              className={`px-3 py-1.5 rounded-lg transition-all ${
                filterReview === 'all'
                  ? 'bg-white text-slate-900 shadow-sm font-semibold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Todas ({questions.length})
            </button>
            <button
              type="button"
              onClick={() => setFilterReview('correct')}
              className={`px-3 py-1.5 rounded-lg transition-all ${
                filterReview === 'correct'
                  ? 'bg-emerald-600 text-white shadow-sm font-semibold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Aciertos ({evaluation.correct_answers})
            </button>
            <button
              type="button"
              onClick={() => setFilterReview('incorrect')}
              className={`px-3 py-1.5 rounded-lg transition-all ${
                filterReview === 'incorrect'
                  ? 'bg-rose-600 text-white shadow-sm font-semibold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Errores ({evaluation.incorrect_answers})
            </button>
            <button
              type="button"
              onClick={() => setFilterReview('unanswered')}
              className={`px-3 py-1.5 rounded-lg transition-all ${
                filterReview === 'unanswered'
                  ? 'bg-amber-600 text-white shadow-sm font-semibold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Omitidas ({evaluation.unanswered_count})
            </button>
          </div>
        </div>

        {/* Lista de preguntas */}
        <div className="space-y-6">
          {filteredQuestions.length === 0 ? (
            <div className="text-center py-8 text-slate-500 text-sm">
              No hay preguntas con el filtro seleccionado.
            </div>
          ) : (
            filteredQuestions.map((q, idx) => {
              const isCorrect = q.is_correct === true
              const isUnanswered = !q.is_answered

              return (
                <div
                  key={q.question_id}
                  className={`rounded-3xl border p-5 sm:p-6 transition-all ${
                    isCorrect
                      ? 'border-emerald-200 bg-emerald-50/20'
                      : isUnanswered
                      ? 'border-amber-200 bg-amber-50/20'
                      : 'border-rose-200 bg-rose-50/20'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-sm text-slate-800">
                        Pregunta #{idx + 1}
                      </span>
                      {q.competency && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-slate-100 text-slate-700 rounded text-xs font-medium">
                          <Layers className="w-3 h-3 text-slate-500" />
                          <span>{q.competency.name}</span>
                        </span>
                      )}
                      {q.topic && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-slate-100 text-slate-600 rounded text-xs font-medium">
                          <BookOpen className="w-3 h-3 text-slate-400" />
                          <span>{q.topic.name}</span>
                        </span>
                      )}
                    </div>

                    <div>
                      {isCorrect ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-emerald-100 text-emerald-800 rounded-lg text-xs font-bold">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                          <span>Acierto</span>
                        </span>
                      ) : isUnanswered ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-amber-100 text-amber-800 rounded-lg text-xs font-bold">
                          <AlertCircle className="w-3.5 h-3.5 text-amber-600" />
                          <span>Omitida</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-rose-100 text-rose-800 rounded-lg text-xs font-bold">
                          <XCircle className="w-3.5 h-3.5 text-rose-600" />
                          <span>Incorrecta</span>
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Enunciado */}
                  <div className="text-slate-900 font-medium text-sm sm:text-base whitespace-pre-line mb-4">
                    {q.statement}
                  </div>

                  {/* Opciones */}
                  <div className="space-y-2 mb-4">
                    {q.options.map((opt) => {
                      const isStudentChoice = q.selected_option_id === opt.id
                      const isCorrectOption =
                        opt.is_correct === true ||
                        (q.correct_option_id !== null && q.correct_option_id === opt.id)

                      let optContainerClass = 'border-slate-200 bg-white text-slate-700'
                      let badgeClass = 'bg-slate-100 text-slate-700'

                      if (isCorrectOption) {
                        optContainerClass =
                          'border-emerald-300 bg-emerald-50/80 font-medium text-emerald-950'
                        badgeClass = 'bg-emerald-600 text-white'
                      } else if (isStudentChoice && !isCorrectOption) {
                        optContainerClass =
                          'border-rose-300 bg-rose-50/80 font-medium text-rose-950'
                        badgeClass = 'bg-rose-600 text-white'
                      }

                      return (
                        <div
                          key={opt.id}
                          className={`p-3 rounded-xl border text-sm flex items-start gap-3 transition-colors ${optContainerClass}`}
                        >
                          <span
                            className={`inline-flex items-center justify-center w-6 h-6 rounded-md text-xs font-bold shrink-0 mt-0.5 ${badgeClass}`}
                          >
                            {opt.label}
                          </span>

                          <div className="flex-1 text-xs sm:text-sm leading-relaxed">
                            {opt.option_text}
                          </div>

                          <div className="shrink-0 flex items-center gap-1.5 text-xs font-semibold">
                            {isCorrectOption && (
                              <span className="inline-flex items-center gap-1 text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded">
                                <Check className="w-3 h-3 text-emerald-700" />
                                <span>Opción Oficial Correcta</span>
                              </span>
                            )}
                            {isStudentChoice && !isCorrectOption && (
                              <span className="inline-flex items-center gap-1 text-rose-700 bg-rose-100 px-2 py-0.5 rounded">
                                <X className="w-3 h-3 text-rose-700" />
                                <span>Tu selección</span>
                              </span>
                            )}
                            {isStudentChoice && isCorrectOption && (
                              <span className="inline-flex items-center gap-1 text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded">
                                <span>(Tu selección)</span>
                              </span>
                            )}
                          </div>
                        </div>
                      )
                    })}
                  </div>

                  {/* Fundamentación Pedagógica */}
                  {q.explanation && (
                    <div className="bg-indigo-50/70 border border-indigo-100 rounded-2xl p-4 text-xs sm:text-sm text-indigo-950 space-y-1">
                      <div className="font-bold flex items-center gap-1.5 text-indigo-900">
                        <HelpCircle className="w-4 h-4 text-indigo-600 shrink-0" />
                        <span>Fundamentación y Explicación Pedagógica Oficial</span>
                      </div>
                      <p className="text-indigo-900/90 leading-relaxed pl-5 whitespace-pre-line">
                        {q.explanation}
                      </p>
                    </div>
                  )}
                </div>
              )
            })
          )}
        </div>
      </div>
    </div>
  )
}
