import React, { useCallback, useEffect, useState } from 'react'
import {
  History,
  RotateCcw,
} from 'lucide-react'
import { useStudentProfiles } from '../../../hooks/useStudentProfiles'
import { PracticeConfigCard } from '../components/PracticeConfigCard'
import { PracticeHistoryTable } from '../components/PracticeHistoryTable'
import { PracticeResultsView } from '../components/PracticeResultsView'
import { PracticeRunner } from '../components/PracticeRunner'
import { practiceService } from '../services/practiceService'
import type {
  Attempt,
  AttemptQuestion,
  AttemptStatus,
  Evaluation,
  PaginationMeta,
  StartPracticeInput,
} from '../types/practice.types'

type ViewMode = 'config' | 'running' | 'results'

export const PracticePage: React.FC = () => {
  const { activeProfile, loading: profileLoading } = useStudentProfiles()

  const [viewMode, setViewMode] = useState<ViewMode>('config')

  // Estado del intento activo y resolución
  const [activeAttempt, setActiveAttempt] = useState<Attempt | null>(null)
  const [questions, setQuestions] = useState<AttemptQuestion[]>([])
  const [evaluation, setEvaluation] = useState<Evaluation | null>(null)

  // Estados de carga e interacción
  const [startingPractice, setStartingPractice] = useState(false)
  const [startError, setStartError] = useState<string | null>(null)
  const [savingAnswer, setSavingAnswer] = useState(false)
  const [finishingPractice, setFinishingPractice] = useState(false)

  // Estado del historial de prácticas
  const [historyAttempts, setHistoryAttempts] = useState<Attempt[]>([])
  const [historyLoading, setHistoryLoading] = useState(false)
  const [historyError, setHistoryError] = useState<string | null>(null)
  const [statusFilter, setStatusFilter] = useState<AttemptStatus | undefined>(undefined)
  const [pagination, setPagination] = useState<PaginationMeta>({
    current_page: 1,
    per_page: 10,
    total: 0,
    last_page: 1,
  })

  // Carga del historial de prácticas
  const loadHistory = useCallback(
    async (page = 1, status = statusFilter) => {
      try {
        setHistoryLoading(true)
        setHistoryError(null)

        const res = await practiceService.listAttempts({
          page,
          per_page: 10,
          status,
        })

        setHistoryAttempts(res.items)
        setPagination(res.meta)
      } catch (err: any) {
        setHistoryError(
          err.response?.data?.message ??
            'No fue posible cargar el historial de sesiones de práctica.'
        )
      } finally {
        setHistoryLoading(false)
      }
    },
    [statusFilter]
  )

  useEffect(() => {
    loadHistory(1, statusFilter)
  }, [loadHistory, statusFilter])

  // Iniciar una nueva sesión de práctica
  const handleStartPractice = async (input: StartPracticeInput) => {
    try {
      setStartingPractice(true)
      setStartError(null)

      const attempt = await practiceService.startPractice(input)
      setActiveAttempt(attempt)

      // Cargar preguntas generadas para el intento
      const qList = await practiceService.getQuestions(attempt.id)
      setQuestions(qList)

      setViewMode('running')
    } catch (err: any) {
      setStartError(
        err.response?.data?.message ??
          'Ocurrió un error al generar la sesión de práctica. Verifica si hay preguntas disponibles.'
      )
    } finally {
      setStartingPractice(false)
    }
  }

  // Guardar respuesta a una pregunta
  const handleSaveAnswer = async (questionId: number, selectedOptionId: number) => {
    if (!activeAttempt) return

    try {
      setSavingAnswer(true)
      const updatedQ = await practiceService.saveAnswer(activeAttempt.id, {
        question_id: questionId,
        selected_option_id: selectedOptionId,
      })

      // Actualizar la lista local de preguntas
      setQuestions((prev) =>
        prev.map((q) => (q.question_id === questionId ? updatedQ : q))
      )
    } catch (err: any) {
      throw new Error(
        err.response?.data?.message ?? 'No se pudo guardar la respuesta.'
      )
    } finally {
      setSavingAnswer(false)
    }
  }

  // Finalizar la práctica y evaluar
  const handleFinishAttempt = async () => {
    if (!activeAttempt) return

    try {
      setFinishingPractice(true)

      // Finalizar intento en el backend
      const evalData = await practiceService.finishPractice(activeAttempt.id)
      setEvaluation(evalData)

      // Cargar preguntas actualizadas con explicaciones y respuestas correctas desveladas
      const completedQuestions = await practiceService.getQuestions(activeAttempt.id)
      setQuestions(completedQuestions)

      setViewMode('results')
      loadHistory(1, statusFilter)
    } catch (err: any) {
      alert(
        err.response?.data?.message ??
          'Ocurrió un error al finalizar la práctica. Por favor intenta de nuevo.'
      )
    } finally {
      setFinishingPractice(false)
    }
  }

  // Reanudar un intento en curso desde el historial
  const handleResumeAttempt = async (attempt: Attempt) => {
    try {
      setActiveAttempt(attempt)
      setHistoryLoading(true)

      const qList = await practiceService.getQuestions(attempt.id)
      setQuestions(qList)

      setViewMode('running')
    } catch (err: any) {
      alert(
        err.response?.data?.message ??
          'No se pudieron cargar las preguntas del intento seleccionado.'
      )
    } finally {
      setHistoryLoading(false)
    }
  }

  // Ver resultados de un intento completado desde el historial
  const handleViewResults = async (attempt: Attempt) => {
    try {
      setActiveAttempt(attempt)
      setHistoryLoading(true)

      let evalData = attempt.evaluation
      if (!evalData) {
        evalData = await practiceService.getEvaluation(attempt.id)
      }
      setEvaluation(evalData)

      const completedQuestions = await practiceService.getQuestions(attempt.id)
      setQuestions(completedQuestions)

      setViewMode('results')
    } catch (err: any) {
      alert(
        err.response?.data?.message ??
          'No se pudieron cargar los resultados de este intento.'
      )
    } finally {
      setHistoryLoading(false)
    }
  }

  // Reset a vista de configuración
  const handleNewPractice = () => {
    setViewMode('config')
    setActiveAttempt(null)
    setQuestions([])
    setEvaluation(null)
  }

  const handleGoToHistory = () => {
    setViewMode('config')
  }

  if (profileLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="w-8 h-8 border-3 border-indigo-600 border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  return (
    <div className="max-w-6xl mx-auto space-y-8 pb-12">
      {/* Vista de Modo En Curso (Práctica activa) */}
      {viewMode === 'running' && activeAttempt && (
        <PracticeRunner
          attempt={activeAttempt}
          questions={questions}
          onSaveAnswer={handleSaveAnswer}
          onFinishAttempt={handleFinishAttempt}
          onAbandon={handleNewPractice}
          savingAnswer={savingAnswer}
          finishing={finishingPractice}
        />
      )}

      {/* Vista de Resultados de Evaluación */}
      {viewMode === 'results' && evaluation && (
        <PracticeResultsView
          evaluation={evaluation}
          questions={questions}
          onNewPractice={handleNewPractice}
          onGoToHistory={handleGoToHistory}
        />
      )}

      {/* Vista Principal: Configuración + Historial */}
      {viewMode === 'config' && (
        <div className="space-y-10">
          {/* Tarjeta de Inicio / Configuración */}
          <section>
            <PracticeConfigCard
              activeProfile={activeProfile}
              onStartPractice={handleStartPractice}
              loading={startingPractice}
              error={startError}
            />
          </section>

          {/* Sección de Historial de Prácticas */}
          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                  <History className="w-5 h-5 text-indigo-600" />
                  <span>Historial de Sesiones de Práctica</span>
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Revisa tus intentos anteriores, reanuda sesiones pendientes o consulta tus desgloses pedagógicos.
                </p>
              </div>

              <button
                type="button"
                onClick={() => loadHistory(pagination.current_page, statusFilter)}
                disabled={historyLoading}
                className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors shadow-sm"
              >
                <RotateCcw className={`w-3.5 h-3.5 ${historyLoading ? 'animate-spin' : ''}`} />
                <span>Actualizar historial</span>
              </button>
            </div>

            <PracticeHistoryTable
              attempts={historyAttempts}
              loading={historyLoading}
              error={historyError}
              onResumeAttempt={handleResumeAttempt}
              onViewResults={handleViewResults}
              onRefresh={() => loadHistory(pagination.current_page, statusFilter)}
              pagination={pagination}
              onPageChange={(page) => loadHistory(page, statusFilter)}
              statusFilter={statusFilter}
              onStatusFilterChange={(status) => {
                setStatusFilter(status)
                loadHistory(1, status)
              }}
            />
          </section>
        </div>
      )}
    </div>
  )
}
export default PracticePage
