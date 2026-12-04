import React, { useState } from 'react'
import {
  Trophy,
  CheckCircle2,
  XCircle,
  AlertCircle,
  RotateCcw,
  History,
  Layers,
  BookOpen,
  HelpCircle,
  Lightbulb,
  Check,
  X,
  Target,
  BarChart3,
} from 'lucide-react'
import type { AttemptQuestion, Evaluation } from '../types/practice.types'

interface PracticeResultsViewProps {
  evaluation: Evaluation
  questions: AttemptQuestion[]
  onNewPractice: () => void
  onGoToHistory: () => void
}

type FilterReviewType = 'all' | 'correct' | 'incorrect' | 'unanswered'

export const PracticeResultsView: React.FC<PracticeResultsViewProps> = ({
  evaluation,
  questions,
  onNewPractice,
  onGoToHistory,
}) => {
  const [filterReview, setFilterReview] = useState<FilterReviewType>('all')

  const percentage = Math.round(evaluation.percentage)
  const isHigh = percentage >= 70
  const isMedium = percentage >= 50 && percentage < 70

  const getScoreColor = () => {
    if (isHigh) return 'text-emerald-600'
    if (isMedium) return 'text-amber-600'
    return 'text-rose-600'
  }

  const getScoreBg = () => {
    if (isHigh) return 'bg-emerald-50 border-emerald-200'
    if (isMedium) return 'bg-amber-50 border-amber-200'
    return 'bg-rose-50 border-rose-200'
  }

  // Filtrado de preguntas para la revisión pedagógica
  const filteredQuestions = questions.filter((q) => {
    if (filterReview === 'all') return true
    if (filterReview === 'correct') return q.is_correct === true
    if (filterReview === 'incorrect') return q.is_answered && q.is_correct === false
    if (filterReview === 'unanswered') return !q.is_answered
    return true
  })

  // Agrupar desgloses
  const competencyBreakdowns =
    evaluation.breakdowns?.filter(
      (b) => b.dimension_type === 'competency' || b.dimension_type === 'Competencia'
    ) ?? []

  const topicBreakdowns =
    evaluation.breakdowns?.filter(
      (b) => b.dimension_type === 'topic' || b.dimension_type === 'Tema'
    ) ?? []

  const otherBreakdowns =
    evaluation.breakdowns?.filter(
      (b) =>
        b.dimension_type !== 'competency' &&
        b.dimension_type !== 'Competencia' &&
        b.dimension_type !== 'topic' &&
        b.dimension_type !== 'Tema'
    ) ?? []

  return (
    <div className="space-y-8 animate-in fade-in duration-200">
      {/* Tarjeta de Resumen / Score Card */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-6 sm:p-8 bg-gradient-to-r from-slate-900 to-indigo-950 text-white">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="text-center md:text-left">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-white/10 rounded-full text-xs font-semibold text-indigo-200 mb-2">
                <Trophy className="w-3.5 h-3.5 text-amber-300" />
                <span>Resultados de Práctica Finalizada</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-white">
                {isHigh
                  ? '¡Excelente desempeño!'
                  : isMedium
                  ? 'Buen trabajo, sigue fortaleciendo'
                  : 'Oportunidad de refuerzo'}
              </h2>
              <p className="mt-1 text-slate-300 text-sm max-w-xl">
                Has completado tu sesión de práctica. Revisa el desglose dimensional de aciertos
                y las explicaciones pedagógicas de cada pregunta.
              </p>
            </div>

            {/* Puntuación destacada */}
            <div
              className={`flex flex-col items-center justify-center w-36 h-36 rounded-2xl border-2 p-4 text-center shrink-0 ${getScoreBg()}`}
            >
              <div className={`text-4xl font-extrabold ${getScoreColor()}`}>
                {percentage}%
              </div>
              <div className="text-xs font-bold text-slate-600 mt-1 uppercase tracking-wider">
                Precisión
              </div>
              <div className="text-[11px] text-slate-500 font-medium">
                Puntaje: {evaluation.score.toFixed(1)}
              </div>
            </div>
          </div>

          {/* Métricas rápidas */}
          <div className="mt-6 pt-6 border-t border-white/10 grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="bg-white/5 rounded-xl p-3 border border-white/10">
              <div className="text-xs text-slate-300 font-medium flex items-center gap-1.5">
                <Target className="w-3.5 h-3.5 text-indigo-300" />
                <span>Total Preguntas</span>
              </div>
              <div className="text-xl font-bold text-white mt-1">
                {evaluation.total_questions}
              </div>
            </div>

            <div className="bg-white/5 rounded-xl p-3 border border-white/10">
              <div className="text-xs text-slate-300 font-medium flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                <span>Correctas</span>
              </div>
              <div className="text-xl font-bold text-emerald-400 mt-1">
                {evaluation.correct_answers}
              </div>
            </div>

            <div className="bg-white/5 rounded-xl p-3 border border-white/10">
              <div className="text-xs text-slate-300 font-medium flex items-center gap-1.5">
                <XCircle className="w-3.5 h-3.5 text-rose-400" />
                <span>Incorrectas</span>
              </div>
              <div className="text-xl font-bold text-rose-400 mt-1">
                {evaluation.incorrect_answers}
              </div>
            </div>

            <div className="bg-white/5 rounded-xl p-3 border border-white/10">
              <div className="text-xs text-slate-300 font-medium flex items-center gap-1.5">
                <AlertCircle className="w-3.5 h-3.5 text-amber-400" />
                <span>Sin responder</span>
              </div>
              <div className="text-xl font-bold text-amber-400 mt-1">
                {evaluation.unanswered_count}
              </div>
            </div>
          </div>
        </div>

        {/* Botones de acción rápida */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={onGoToHistory}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-xl hover:bg-slate-50 transition-colors shadow-sm"
          >
            <History className="w-4 h-4 text-slate-500" />
            <span>Ver Historial de Prácticas</span>
          </button>

          <button
            type="button"
            onClick={onNewPractice}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl transition-all shadow-sm"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Iniciar Nueva Práctica</span>
          </button>
        </div>
      </div>

      {/* Desglose Dimensional (Competencias y Temas) */}
      {(competencyBreakdowns.length > 0 || topicBreakdowns.length > 0 || otherBreakdowns.length > 0) && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-6">
          <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
            <BarChart3 className="w-5 h-5 text-indigo-600" />
            <h3 className="text-lg font-bold text-slate-900">
              Rendimiento por Competencias y Temas
            </h3>
          </div>

          {competencyBreakdowns.length > 0 && (
            <div>
              <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3 flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-indigo-600" />
                <span>Por Competencia</span>
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {competencyBreakdowns.map((b) => {
                  const pct = Math.round(b.percentage)
                  return (
                    <div
                      key={b.id}
                      className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 space-y-2"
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
            <div>
              <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3 flex items-center gap-1.5">
                <BookOpen className="w-3.5 h-3.5 text-indigo-600" />
                <span>Por Tema</span>
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {topicBreakdowns.map((b) => {
                  const pct = Math.round(b.percentage)
                  return (
                    <div
                      key={b.id}
                      className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 space-y-2"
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

          {otherBreakdowns.length > 0 && (
            <div>
              <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3">
                Otros Componentes
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {otherBreakdowns.map((b) => {
                  const pct = Math.round(b.percentage)
                  return (
                    <div
                      key={b.id}
                      className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 space-y-2"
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
                          className="h-2 rounded-full bg-indigo-500"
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
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
          <div>
            <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <Lightbulb className="w-5 h-5 text-amber-500" />
              <span>Revisión Pedagógica Detallada</span>
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Analiza tus respuestas y consulta la justificación oficial para afianzar tus conocimientos.
            </p>
          </div>

          {/* Filtros de revisión */}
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
              Sin responder ({evaluation.unanswered_count})
            </button>
          </div>
        </div>

        {/* Lista de preguntas */}
        <div className="space-y-6">
          {filteredQuestions.length === 0 ? (
            <div className="text-center py-8 text-slate-500 text-sm">
              No hay preguntas en esta categoría de filtro.
            </div>
          ) : (
            filteredQuestions.map((q, idx) => {
              const isCorrect = q.is_correct === true
              const isUnanswered = !q.is_answered

              return (
                <div
                  key={q.question_id}
                  className={`rounded-2xl border p-5 sm:p-6 transition-all ${
                    isCorrect
                      ? 'border-emerald-200 bg-emerald-50/20'
                      : isUnanswered
                      ? 'border-amber-200 bg-amber-50/20'
                      : 'border-rose-200 bg-rose-50/20'
                  }`}
                >
                  {/* Encabezado de la pregunta */}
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
                          <span>Respuesta Correcta</span>
                        </span>
                      ) : isUnanswered ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-amber-100 text-amber-800 rounded-lg text-xs font-bold">
                          <AlertCircle className="w-3.5 h-3.5 text-amber-600" />
                          <span>Sin Responder</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-rose-100 text-rose-800 rounded-lg text-xs font-bold">
                          <XCircle className="w-3.5 h-3.5 text-rose-600" />
                          <span>Respuesta Incorrecta</span>
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Enunciado */}
                  <div className="text-slate-900 font-medium text-sm sm:text-base whitespace-pre-line mb-4">
                    {q.statement}
                  </div>

                  {/* Opciones con marcación de acierto/error */}
                  <div className="space-y-2 mb-4">
                    {q.options.map((opt) => {
                      const isStudentChoice = q.selected_option_id === opt.id
                      const isCorrectOption =
                        opt.is_correct === true ||
                        (q.correct_option_id !== null && q.correct_option_id === opt.id)

                      let optContainerClass = 'border-slate-200 bg-white text-slate-700'
                      let badgeClass = 'bg-slate-100 text-slate-700'

                      if (isCorrectOption) {
                        optContainerClass = 'border-emerald-300 bg-emerald-50/80 font-medium text-emerald-950'
                        badgeClass = 'bg-emerald-600 text-white'
                      } else if (isStudentChoice && !isCorrectOption) {
                        optContainerClass = 'border-rose-300 bg-rose-50/80 font-medium text-rose-950'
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
                                <span>Opción Correcta</span>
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

                  {/* Justificación Pedagógica */}
                  {q.explanation && (
                    <div className="bg-indigo-50/70 border border-indigo-100 rounded-xl p-4 text-xs sm:text-sm text-indigo-950 space-y-1">
                      <div className="font-bold flex items-center gap-1.5 text-indigo-900">
                        <HelpCircle className="w-4 h-4 text-indigo-600 shrink-0" />
                        <span>Fundamentación y Explicación Pedagógica</span>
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
