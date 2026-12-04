import React, { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  FileCheck,
  History,
  RotateCcw,
  AlertCircle,
  ArrowRight,
  ShieldAlert,
  Sparkles,
} from 'lucide-react'
import { useStudentProfiles } from '../../../hooks/useStudentProfiles'
import { SimulationCatalogCard } from '../components/SimulationCatalogCard'
import { SimulationHistoryTable } from '../components/SimulationHistoryTable'
import { SimulationInstructionsModal } from '../components/SimulationInstructionsModal'
import { SimulationResultsView } from '../components/SimulationResultsView'
import { SimulationRunner } from '../components/SimulationRunner'
import { simulationService } from '../services/simulationService'
import type {
  Evaluation,
  PaginationMeta,
  Simulation,
  SimulationAttempt,
  SimulationQuestion,
} from '../types/simulation.types'

type ViewMode = 'catalog' | 'runner' | 'results'

export const SimulationsPage: React.FC = () => {
  const { activeProfile, loading: profileLoading } = useStudentProfiles()

  const [viewMode, setViewMode] = useState<ViewMode>('catalog')

  // Catálogo de simulacros disponibles
  const [availableSimulations, setAvailableSimulations] = useState<Simulation[]>([])
  const [simulationsLoading, setSimulationsLoading] = useState(false)
  const [simulationsError, setSimulationsError] = useState<string | null>(null)

  // Modal de instrucciones
  const [selectedSimulation, setSelectedSimulation] = useState<Simulation | null>(null)
  const [startingAttempt, setStartingAttempt] = useState(false)

  // Estado del intento formal activo
  const [activeAttempt, setActiveAttempt] = useState<SimulationAttempt | null>(null)
  const [questions, setQuestions] = useState<SimulationQuestion[]>([])
  const [evaluation, setEvaluation] = useState<Evaluation | null>(null)
  const [savingAnswer, setSavingAnswer] = useState(false)
  const [finishingAttempt, setFinishingAttempt] = useState(false)

  // Historial de simulacros
  const [historyAttempts, setHistoryAttempts] = useState<SimulationAttempt[]>([])
  const [historyLoading, setHistoryLoading] = useState(false)
  const [historyError, setHistoryError] = useState<string | null>(null)
  const [statusFilter, setStatusFilter] = useState<string | undefined>(undefined)
  const [historyPagination, setHistoryPagination] = useState<PaginationMeta>({
    current_page: 1,
    per_page: 10,
    total: 0,
    last_page: 1,
  })

  // Cargar simulacros disponibles
  const loadAvailableSimulations = useCallback(async () => {
    if (!activeProfile) return
    try {
      setSimulationsLoading(true)
      setSimulationsError(null)

      const res = await simulationService.getAvailableSimulations()
      setAvailableSimulations(res.items)
    } catch (err: any) {
      setSimulationsError(
        err.response?.data?.message ??
          'No fue posible consultar el catálogo de simulacros para tu perfil.'
      )
    } finally {
      setSimulationsLoading(false)
    }
  }, [activeProfile])

  // Cargar historial de intentos
  const loadHistory = useCallback(
    async (page = 1, status = statusFilter) => {
      try {
        setHistoryLoading(true)
        setHistoryError(null)

        const res = await simulationService.listAttempts({
          page,
          per_page: 10,
          status,
        })

        setHistoryAttempts(res.items)
        setHistoryPagination(res.meta)
      } catch (err: any) {
        setHistoryError(
          err.response?.data?.message ??
            'No se pudo cargar el historial de simulacros presentados.'
        )
      } finally {
        setHistoryLoading(false)
      }
    },
    [statusFilter]
  )

  useEffect(() => {
    if (activeProfile) {
      loadAvailableSimulations()
      loadHistory(1, statusFilter)
    }
  }, [activeProfile, loadAvailableSimulations, loadHistory, statusFilter])

  // Iniciar simulacro desde el modal de instrucciones
  const handleConfirmStart = async () => {
    if (!selectedSimulation) return

    try {
      setStartingAttempt(true)
      const attempt = await simulationService.startSimulation(selectedSimulation.id)
      setActiveAttempt(attempt)

      // Cargar preguntas generadas para el examen
      const qList = await simulationService.getQuestions(attempt.id)
      setQuestions(qList)

      setSelectedSimulation(null)
      setViewMode('runner')
    } catch (err: any) {
      alert(
        err.response?.data?.message ??
          'Ocurrió un error al iniciar el simulacro formal. Verifica si hay suficientes preguntas disponibles.'
      )
    } finally {
      setStartingAttempt(false)
    }
  }

  // Guardar respuesta con control de tiempo
  const handleSaveAnswer = async (questionId: number, selectedOptionId: number) => {
    if (!activeAttempt) return

    try {
      setSavingAnswer(true)
      const updatedQ = await simulationService.saveAnswer(activeAttempt.id, {
        question_id: questionId,
        selected_option_id: selectedOptionId,
      })

      setQuestions((prev) =>
        prev.map((q) => (q.question_id === questionId ? updatedQ : q))
      )
    } catch (err: any) {
      // Si el servidor indica que el tiempo expiró, forzar finalización
      if (err.response?.data?.message?.includes('expirado') || err.response?.data?.errors?.time) {
        await handleTimeout()
        return
      }
      throw new Error(
        err.response?.data?.message ?? 'No se pudo guardar la respuesta en el servidor.'
      )
    } finally {
      setSavingAnswer(false)
    }
  }

  // Finalizar simulacro formal
  const handleFinishAttempt = async () => {
    if (!activeAttempt) return

    try {
      setFinishingAttempt(true)
      const evalData = await simulationService.finishSimulation(activeAttempt.id)
      setEvaluation(evalData)

      // Cargar preguntas actualizadas con respuestas correctas y explicaciones expuestas
      const completedQuestions = await simulationService.getQuestions(activeAttempt.id)
      setQuestions(completedQuestions)

      setViewMode('results')
      loadHistory(1, statusFilter)
    } catch (err: any) {
      alert(
        err.response?.data?.message ??
          'Ocurrió un error al finalizar el simulacro formal.'
      )
    } finally {
      setFinishingAttempt(false)
    }
  }

  // Manejo de expiración por temporizador
  const handleTimeout = async () => {
    if (!activeAttempt) return

    try {
      setFinishingAttempt(true)
      const evalData = await simulationService.finishSimulation(activeAttempt.id)
      setEvaluation(evalData)

      const completedQuestions = await simulationService.getQuestions(activeAttempt.id)
      setQuestions(completedQuestions)

      setViewMode('results')
      loadHistory(1, statusFilter)
    } catch {
      // En caso de que ya estuviera completado en el servidor
      try {
        const evalData = await simulationService.getEvaluation(activeAttempt.id)
        setEvaluation(evalData)
        const completedQuestions = await simulationService.getQuestions(activeAttempt.id)
        setQuestions(completedQuestions)
        setViewMode('results')
      } catch {
        setViewMode('catalog')
      }
    } finally {
      setFinishingAttempt(false)
    }
  }

  // Reanudar intento en curso
  const handleResumeAttempt = async (attempt: SimulationAttempt) => {
    try {
      setActiveAttempt(attempt)
      setHistoryLoading(true)

      const qList = await simulationService.getQuestions(attempt.id)
      setQuestions(qList)

      // Obtener detalle de simulación si está disponible
      if (attempt.simulation) {
        setSelectedSimulation(attempt.simulation)
      }

      setViewMode('runner')
    } catch (err: any) {
      alert(
        err.response?.data?.message ??
          'No fue posible reanudar este simulacro. Puede haber expirado o finalizado.'
      )
    } finally {
      setHistoryLoading(false)
    }
  }

  // Ver resultados de un intento completado
  const handleViewResults = async (attempt: SimulationAttempt) => {
    try {
      setActiveAttempt(attempt)
      setHistoryLoading(true)

      let evalData = attempt.evaluation
      if (!evalData) {
        evalData = await simulationService.getEvaluation(attempt.id)
      }
      setEvaluation(evalData)

      const completedQuestions = await simulationService.getQuestions(attempt.id)
      setQuestions(completedQuestions)

      if (attempt.simulation) {
        setSelectedSimulation(attempt.simulation)
      }

      setViewMode('results')
    } catch (err: any) {
      alert(
        err.response?.data?.message ??
          'No se pudieron cargar los resultados de este simulacro.'
      )
    } finally {
      setHistoryLoading(false)
    }
  }

  const handleBackToCatalog = () => {
    setViewMode('catalog')
    setActiveAttempt(null)
    setQuestions([])
    setEvaluation(null)
    setSelectedSimulation(null)
  }

  if (profileLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="w-8 h-8 border-3 border-indigo-600 border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  if (!activeProfile) {
    return (
      <div className="max-w-4xl mx-auto py-8">
        <div className="bg-amber-50 border border-amber-200 rounded-3xl p-6 sm:p-8 text-amber-900 shadow-sm">
          <div className="flex items-start gap-4">
            <div className="p-3 bg-amber-100 rounded-2xl text-amber-700 shrink-0">
              <AlertCircle className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-amber-900">
                Perfil de preparación no configurado
              </h3>
              <p className="mt-1.5 text-sm text-amber-800 leading-relaxed">
                Los simulacros formales están estructurados con base en las pruebas y empleos
                específicos de cada convocatoria. Para ver el catálogo de simulacros disponibles,
                debes tener un perfil de preparación activo.
              </p>
              <div className="mt-5">
                <Link
                  to="/estudiante/perfil"
                  className="inline-flex items-center gap-2 px-5 py-2.5 bg-amber-700 hover:bg-amber-800 text-white font-semibold text-sm rounded-xl transition-colors shadow-sm"
                >
                  <span>Seleccionar Perfil de Preparación</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-6xl mx-auto space-y-8 pb-12">
      {/* Vista de Modo Resolución (Examen activo) */}
      {viewMode === 'runner' && activeAttempt && (
        <SimulationRunner
          attempt={activeAttempt}
          questions={questions}
          simulation={selectedSimulation || activeAttempt.simulation || null}
          onSaveAnswer={handleSaveAnswer}
          onFinishAttempt={handleFinishAttempt}
          onTimeout={handleTimeout}
          savingAnswer={savingAnswer}
          finishing={finishingAttempt}
        />
      )}

      {/* Vista de Resultados de Evaluación Formal */}
      {viewMode === 'results' && evaluation && (
        <SimulationResultsView
          evaluation={evaluation}
          questions={questions}
          simulation={selectedSimulation || activeAttempt?.simulation || null}
          onBackToCatalog={handleBackToCatalog}
          onGoToHistory={() => setViewMode('catalog')}
        />
      )}

      {/* Vista Principal: Catálogo + Historial */}
      {viewMode === 'catalog' && (
        <div className="space-y-10">
          {/* Hero Banner Informativo */}
          <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 rounded-3xl p-6 sm:p-8 text-white shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-white/10 text-indigo-200 text-xs font-semibold rounded-full mb-3">
                <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                <span>Evaluación Formal y Cronometrada</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-white">
                Simulacros Oficiales CNSC
              </h1>
              <p className="mt-1 text-slate-300 text-sm max-w-xl leading-relaxed">
                Mide tu preparación real con exámenes configurados con el tiempo oficial, número
                estándar de preguntas y criterios aprobatorios del perfil.
              </p>
            </div>

            <div className="bg-white/10 backdrop-blur-md rounded-2xl p-4 border border-white/10 text-xs shrink-0 max-w-xs">
              <div className="text-indigo-200 font-medium">Perfil Activo:</div>
              <div className="font-bold text-white text-sm truncate mt-0.5">
                {activeProfile.name}
              </div>
              <div className="text-slate-300 text-[11px] truncate mt-0.5">
                {activeProfile.knowledge_area} • {activeProfile.education_level}
              </div>
            </div>
          </div>

          {/* Sección: Catálogo de Simulacros Disponibles */}
          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                  <FileCheck className="w-5 h-5 text-indigo-600" />
                  <span>Simulacros Disponibles</span>
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Selecciona una prueba formal para poner a prueba tus conocimientos bajo tiempo real.
                </p>
              </div>

              <button
                type="button"
                onClick={loadAvailableSimulations}
                disabled={simulationsLoading}
                className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors shadow-sm"
              >
                <RotateCcw
                  className={`w-3.5 h-3.5 ${simulationsLoading ? 'animate-spin' : ''}`}
                />
                <span>Actualizar catálogo</span>
              </button>
            </div>

            {simulationsError && (
              <div className="p-4 bg-red-50 text-red-700 text-sm rounded-2xl border border-red-200 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-red-500" />
                <span>{simulationsError}</span>
              </div>
            )}

            {simulationsLoading && availableSimulations.length === 0 ? (
              <div className="bg-white rounded-3xl p-12 text-center border border-slate-200 text-slate-400">
                <div className="w-7 h-7 border-3 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto mb-2" />
                <p className="text-sm">Cargando simulacros disponibles...</p>
              </div>
            ) : availableSimulations.length === 0 ? (
              <div className="bg-white rounded-3xl p-10 text-center border border-slate-200">
                <ShieldAlert className="w-10 h-10 text-slate-300 mx-auto mb-2" />
                <h3 className="text-base font-bold text-slate-800">
                  No hay simulacros disponibles en este momento
                </h3>
                <p className="text-xs text-slate-500 max-w-md mx-auto mt-1">
                  Actualmente no hay pruebas activas configuradas para tu perfil de preparación.
                  Puedes entrenar en el módulo de Práctica Libre mientras tanto.
                </p>
                <div className="mt-4">
                  <Link
                    to="/estudiante/practica"
                    className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-50 text-indigo-700 hover:bg-indigo-100 rounded-xl text-xs font-semibold transition-colors"
                  >
                    <span>Ir a Práctica Libre</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {availableSimulations.map((simulation) => (
                  <SimulationCatalogCard
                    key={simulation.id}
                    simulation={simulation}
                    onSelect={(sim) => setSelectedSimulation(sim)}
                  />
                ))}
              </div>
            )}
          </section>

          {/* Sección: Historial de Simulacros Formales */}
          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                  <History className="w-5 h-5 text-indigo-600" />
                  <span>Historial de Simulacros Presentados</span>
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Consulta el registro cronológico de tus exámenes, estados de aprobación y resultados detallados.
                </p>
              </div>

              <button
                type="button"
                onClick={() => loadHistory(historyPagination.current_page, statusFilter)}
                disabled={historyLoading}
                className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors shadow-sm"
              >
                <RotateCcw
                  className={`w-3.5 h-3.5 ${historyLoading ? 'animate-spin' : ''}`}
                />
                <span>Actualizar historial</span>
              </button>
            </div>

            <SimulationHistoryTable
              attempts={historyAttempts}
              loading={historyLoading}
              error={historyError}
              onResumeAttempt={handleResumeAttempt}
              onViewResults={handleViewResults}
              onRefresh={() => loadHistory(historyPagination.current_page, statusFilter)}
              pagination={historyPagination}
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

      {/* Modal de Instrucciones Previas */}
      {selectedSimulation && (
        <SimulationInstructionsModal
          simulation={selectedSimulation}
          onClose={() => setSelectedSimulation(null)}
          onConfirmStart={handleConfirmStart}
          loading={startingAttempt}
        />
      )}
    </div>
  )
}
export default SimulationsPage
