import React, { useState } from 'react'
import {
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  AlertTriangle,
  Layers,
  BookOpen,
  Send,
  HelpCircle,
  X,
  FileCheck,
} from 'lucide-react'
import type {
  Simulation,
  SimulationAttempt,
  SimulationQuestion,
} from '../types/simulation.types'
import { SimulationTimer } from './SimulationTimer'

interface SimulationRunnerProps {
  attempt: SimulationAttempt
  questions: SimulationQuestion[]
  simulation: Simulation | null
  onSaveAnswer: (questionId: number, selectedOptionId: number) => Promise<void>
  onFinishAttempt: () => Promise<void>
  onTimeout: () => Promise<void>
  savingAnswer: boolean
  finishing: boolean
}

export const SimulationRunner: React.FC<SimulationRunnerProps> = ({
  attempt,
  questions,
  simulation,
  onSaveAnswer,
  onFinishAttempt,
  onTimeout,
  savingAnswer,
  finishing,
}) => {
  const [currentIndex, setCurrentIndex] = useState(0)
  const [showFinishModal, setShowFinishModal] = useState(false)
  const [saveError, setSaveError] = useState<string | null>(null)
  const [isTimedOut, setIsTimedOut] = useState(false)

  const currentQuestion = questions[currentIndex]
  const totalQuestions = questions.length

  const answeredCount = questions.filter((q) => q.selected_option_id !== null).length
  const unansweredCount = totalQuestions - answeredCount
  const progressPercent =
    totalQuestions > 0 ? Math.round((answeredCount / totalQuestions) * 100) : 0

  const handleSelectOption = async (optionId: number) => {
    if (!currentQuestion || savingAnswer || finishing || isTimedOut) return

    setSaveError(null)
    try {
      await onSaveAnswer(currentQuestion.question_id, optionId)
    } catch (err: any) {
      setSaveError(
        err.message || 'Error al guardar la respuesta en el servidor. Intenta de nuevo.'
      )
    }
  }

  const handleNext = () => {
    if (currentIndex < totalQuestions - 1) {
      setCurrentIndex((prev) => prev + 1)
      setSaveError(null)
    }
  }

  const handlePrev = () => {
    if (currentIndex > 0) {
      setCurrentIndex((prev) => prev - 1)
      setSaveError(null)
    }
  }

  const handleTimerExpired = () => {
    if (isTimedOut || finishing) return
    setIsTimedOut(true)
    onTimeout()
  }

  if (!currentQuestion) {
    return (
      <div className="bg-white rounded-3xl p-8 text-center border border-slate-200 shadow-sm">
        <p className="text-slate-600">No se encontraron preguntas en este simulacro formal.</p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Cabecera Principal del Examen */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-4 sm:p-6 sticky top-2 z-20 backdrop-blur-md bg-white/95">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-indigo-600 text-white flex items-center justify-center shrink-0 shadow-sm">
              <FileCheck className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xs font-bold text-indigo-600 uppercase tracking-wider">
                {simulation?.title || 'Simulacro Formal'}
              </div>
              <div className="text-sm font-semibold text-slate-800">
                Pregunta {currentIndex + 1} de {totalQuestions} • {answeredCount} respondidas ({progressPercent}%)
              </div>
            </div>
          </div>

          {/* Temporizador y Botón de Finalización */}
          <div className="flex items-center justify-between md:justify-end gap-3 w-full md:w-auto">
            <SimulationTimer
              initialSeconds={attempt.time_remaining_seconds}
              onExpire={handleTimerExpired}
              isExpired={attempt.is_expired || isTimedOut}
            />

            <button
              onClick={() => setShowFinishModal(true)}
              type="button"
              disabled={finishing || isTimedOut}
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white font-semibold text-xs sm:text-sm rounded-xl shadow-sm transition-all disabled:opacity-50"
            >
              <Send className="w-4 h-4" />
              <span>Finalizar Examen</span>
            </button>
          </div>
        </div>

        {/* Barra de Progreso Visual */}
        <div className="mt-4 w-full bg-slate-100 rounded-full h-2 overflow-hidden">
          <div
            className="bg-indigo-600 h-2 rounded-full transition-all duration-300 ease-out"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>

      {/* Alerta de expiración */}
      {isTimedOut && (
        <div className="p-4 bg-rose-50 border border-rose-300 rounded-2xl text-rose-900 flex items-center gap-3 animate-pulse">
          <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0" />
          <div className="text-sm">
            <strong>Tiempo límite agotado.</strong> Tu examen se está finalizando y evaluando
            con las respuestas guardadas en el servidor.
          </div>
        </div>
      )}

      {/* Cuerpo del Examen */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <div className="lg:col-span-3 space-y-6">
          <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 sm:p-8">
            {/* Metadatos curriculares */}
            <div className="flex flex-wrap items-center gap-2 mb-4">
              {currentQuestion.competency && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-indigo-50 text-indigo-700 rounded-lg text-xs font-semibold">
                  <Layers className="w-3 h-3" />
                  <span>{currentQuestion.competency.name}</span>
                </span>
              )}
              {currentQuestion.topic && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-slate-100 text-slate-700 rounded-lg text-xs font-medium">
                  <BookOpen className="w-3 h-3" />
                  <span>{currentQuestion.topic.name}</span>
                </span>
              )}
            </div>

            {/* Enunciado */}
            <div className="text-slate-900 font-medium text-base sm:text-lg leading-relaxed whitespace-pre-line mb-6">
              {currentQuestion.statement}
            </div>

            {/* Indicador de persistencia */}
            <div className="h-6 mb-2">
              {savingAnswer ? (
                <div className="inline-flex items-center gap-1.5 text-xs text-indigo-600 animate-pulse">
                  <div className="w-3 h-3 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin" />
                  <span>Guardando en el servidor...</span>
                </div>
              ) : saveError ? (
                <div className="inline-flex items-center gap-1.5 text-xs text-red-600">
                  <AlertTriangle className="w-3.5 h-3.5" />
                  <span>{saveError}</span>
                </div>
              ) : currentQuestion.selected_option_id !== null ? (
                <div className="inline-flex items-center gap-1 text-xs text-emerald-600 font-medium">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Respuesta registrada</span>
                </div>
              ) : null}
            </div>

            {/* Opciones de respuesta */}
            <div className="space-y-3">
              {currentQuestion.options.map((option) => {
                const isSelected = currentQuestion.selected_option_id === option.id
                return (
                  <button
                    key={option.id}
                    type="button"
                    onClick={() => handleSelectOption(option.id)}
                    disabled={savingAnswer || finishing || isTimedOut}
                    className={`w-full text-left p-4 rounded-2xl border transition-all flex items-start gap-3.5 group ${
                      isSelected
                        ? 'border-indigo-600 bg-indigo-50/70 shadow-sm ring-1 ring-indigo-500'
                        : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/50'
                    }`}
                  >
                    <span
                      className={`inline-flex items-center justify-center w-7 h-7 rounded-xl text-xs font-bold shrink-0 mt-0.5 transition-colors ${
                        isSelected
                          ? 'bg-indigo-600 text-white'
                          : 'bg-slate-100 text-slate-700 group-hover:bg-slate-200'
                      }`}
                    >
                      {option.label}
                    </span>
                    <span className="text-sm sm:text-base text-slate-800 leading-normal flex-1">
                      {option.option_text}
                    </span>
                  </button>
                )
              })}
            </div>

            {/* Controles de Navegación */}
            <div className="mt-8 pt-6 border-t border-slate-100 flex items-center justify-between">
              <button
                type="button"
                onClick={handlePrev}
                disabled={currentIndex === 0 || isTimedOut}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-700 text-sm font-medium hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>Anterior</span>
              </button>

              <div className="text-xs text-slate-400 hidden sm:block">
                Pregunta {currentIndex + 1} de {totalQuestions}
              </div>

              <button
                type="button"
                onClick={handleNext}
                disabled={currentIndex === totalQuestions - 1 || isTimedOut}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 active:bg-indigo-800 disabled:opacity-40 disabled:cursor-not-allowed transition-colors shadow-sm"
              >
                <span>Siguiente</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Panel lateral: Cuadrícula de Preguntas */}
        <div className="space-y-4">
          <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-5">
            <h3 className="text-sm font-bold text-slate-900 mb-3 flex items-center justify-between">
              <span>Navegador de Preguntas</span>
              <span className="text-xs font-normal text-slate-500">
                {answeredCount}/{totalQuestions}
              </span>
            </h3>

            <div className="grid grid-cols-5 gap-2">
              {questions.map((q, idx) => {
                const isCurrent = idx === currentIndex
                const isAnswered = q.selected_option_id !== null

                let btnClass = 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                if (isCurrent) {
                  btnClass = 'ring-2 ring-indigo-600 bg-indigo-600 text-white font-bold'
                } else if (isAnswered) {
                  btnClass = 'border-emerald-300 bg-emerald-50 text-emerald-800 font-semibold'
                }

                return (
                  <button
                    key={q.question_id}
                    type="button"
                    onClick={() => {
                      setCurrentIndex(idx)
                      setSaveError(null)
                    }}
                    disabled={isTimedOut}
                    className={`h-9 rounded-xl border text-xs flex items-center justify-center transition-all ${btnClass}`}
                    title={`Pregunta ${idx + 1}: ${isAnswered ? 'Respondida' : 'Pendiente'}`}
                  >
                    {idx + 1}
                  </button>
                )
              })}
            </div>

            <div className="mt-4 pt-4 border-t border-slate-100 space-y-2 text-xs text-slate-600">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded bg-indigo-600" />
                <span>Pregunta actual</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded bg-emerald-50 border border-emerald-300" />
                <span>Respondida</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded bg-white border border-slate-200" />
                <span>Pendiente</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Modal de Confirmación de Entrega */}
      {showFinishModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-200 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-start justify-between">
              <div className="w-10 h-10 rounded-xl bg-indigo-100 text-indigo-700 flex items-center justify-center">
                <HelpCircle className="w-6 h-6" />
              </div>
              <button
                type="button"
                onClick={() => setShowFinishModal(false)}
                disabled={finishing}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="mt-4">
              <h3 className="text-lg font-bold text-slate-900">
                ¿Confirmar entrega del simulacro?
              </h3>
              <p className="mt-1 text-sm text-slate-600">
                Al finalizar, se cerrará el intento de examen en el servidor y se calculará
                tu calificación formal y desgloses por competencia.
              </p>

              <div className="mt-4 p-3 bg-slate-50 rounded-xl border border-slate-100 grid grid-cols-2 gap-3 text-center">
                <div>
                  <div className="text-xs text-slate-500 font-medium">Respondidas</div>
                  <div className="text-lg font-bold text-emerald-600">
                    {answeredCount} / {totalQuestions}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-slate-500 font-medium">Pendientes</div>
                  <div
                    className={`text-lg font-bold ${
                      unansweredCount > 0 ? 'text-amber-600' : 'text-slate-700'
                    }`}
                  >
                    {unansweredCount}
                  </div>
                </div>
              </div>

              {unansweredCount > 0 && (
                <div className="mt-3 flex items-start gap-2 text-xs text-amber-700 bg-amber-50 p-3 rounded-xl border border-amber-200">
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>
                    Aún tienes {unansweredCount} pregunta(s) sin responder. Las preguntas omitidas
                    serán computadas como no acertadas.
                  </span>
                </div>
              )}
            </div>

            <div className="mt-6 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setShowFinishModal(false)}
                disabled={finishing}
                className="px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 rounded-xl transition-colors"
              >
                Continuar resolviendo
              </button>
              <button
                type="button"
                onClick={async () => {
                  setShowFinishModal(false)
                  await onFinishAttempt()
                }}
                disabled={finishing}
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white text-sm font-semibold rounded-xl shadow-sm transition-all disabled:opacity-50"
              >
                {finishing ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    <span>Calificando...</span>
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Entregar y Calificar</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
