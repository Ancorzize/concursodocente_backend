import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  Clock,
  GraduationCap,
  Layers,
  Sparkles,
  TrendingUp,
} from 'lucide-react'
import { ErrorState } from '../../../components/common/ErrorState'
import { LoadingSpinner } from '../../../components/common/LoadingSpinner'
import { ProfileSwitcherModal } from '../../../components/common/ProfileSwitcherModal'
import { StatCard } from '../../../components/common/StatCard'
import { useStudentProfiles } from '../../../hooks/useStudentProfiles'
import apiClient from '../../../services/api'
import { studentService } from '../services/studentService'
import type { StudentCompetencyItem } from '../types/student.types'

interface ProgressOverviewData {
  active_profile: {
    id: number
    code: string
    name: string
    knowledge_area: string
    education_level: string
  }
  attempts_summary: {
    total_attempts: number
    completed_practice_attempts: number
    completed_simulation_attempts: number
    in_progress_attempts: number
    abandoned_attempts: number
  }
  questions_summary: {
    total_questions_evaluated: number
    total_questions_answered: number
    correct_answers_count: number
    incorrect_answers_count: number
    unanswered_count: number
    accuracy_percentage: number
  }
  evaluations_summary: {
    total_evaluations: number
    overall_average_score: number
    practice: {
      evaluations_count: number
      average_score: number
    }
    simulation: {
      evaluations_count: number
      average_score: number
      passed_count: number
    }
  }
  last_activity_at: string | null
}

export function StudentDashboardPage() {
  const { profiles, activeProfile, setActiveProfile } = useStudentProfiles()
  const [data, setData] = useState<ProgressOverviewData | null>(null)
  const [competencies, setCompetencies] = useState<StudentCompetencyItem[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [isModalOpen, setIsModalOpen] = useState(false)

  const fetchProgressOverview = async () => {
    try {
      setLoading(true)
      setError(null)
      const [res, compRes] = await Promise.all([
        apiClient.get<{
          status: string
          data: ProgressOverviewData
        }>('/v1/me/progress/overview'),
        studentService.getCompetenciesProgress().catch(() => null),
      ])
      setData(res.data.data)
      if (compRes) {
        setCompetencies(compRes.competencies ?? [])
      }
    } catch (err: any) {
      // If error is 422 because user has no active profile
      if (err.response?.status === 422) {
        setData(null)
        setCompetencies([])
        setError(null)
      } else {
        setError(
          err.response?.data?.message ??
            'Ocurrió un problema al cargar tu resumen académico.'
        )
      }
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void fetchProgressOverview()
  }, [activeProfile?.id])

  if (loading) {
    return <LoadingSpinner message="Cargando tu información académica..." />
  }

  if (error) {
    return (
      <ErrorState
        title="Error al cargar el panel de estudiante"
        message={error}
        onRetry={fetchProgressOverview}
      />
    )
  }

  // Case 1: Student has no active profile
  if (!activeProfile && !data) {
    return (
      <div className="space-y-6">
        <ProfileSwitcherModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          profiles={profiles}
          activeProfile={activeProfile}
          onSelect={async (id) => {
            const ok = await setActiveProfile(id)
            await fetchProgressOverview()
            return ok
          }}
        />

        <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-8 text-center sm:p-12">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-100 text-amber-700">
            <GraduationCap className="h-7 w-7" />
          </div>
          <h2 className="mt-4 text-xl font-bold text-amber-900">
            ¡Bienvenido a tu plataforma de preparación docente!
          </h2>
          <p className="mx-auto mt-2 max-w-lg text-sm text-amber-800">
            Para comenzar a estudiar, practicar y presentar simulacros, selecciona el perfil de
            preparación en el cual deseas participar (por ejemplo: Tecnología e Informática,
            Preescolar, Ciencias Sociales o Matemáticas).
          </p>
          <button
            type="button"
            onClick={() => setIsModalOpen(true)}
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-amber-700 px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-amber-800"
          >
            <span>Seleccionar perfil de preparación</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    )
  }

  const profileInfo = data?.active_profile ?? activeProfile
  const attempts = data?.attempts_summary
  const questions = data?.questions_summary
  const evals = data?.evaluations_summary

  return (
    <div className="space-y-8">
      <ProfileSwitcherModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        profiles={profiles}
        activeProfile={activeProfile}
        onSelect={async (id) => {
          const ok = await setActiveProfile(id)
          await fetchProgressOverview()
          return ok
        }}
      />

      {/* Active Profile Hero Card */}
      <div className="relative overflow-hidden rounded-2xl border border-indigo-100 bg-gradient-to-r from-indigo-900 to-indigo-800 p-6 sm:p-8 text-white shadow-sm">
        <div className="relative z-10 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1 rounded-full bg-indigo-700/60 px-3 py-1 text-xs font-semibold text-indigo-200">
                <Sparkles className="h-3 w-3" />
                Perfil activo
              </span>
              <span className="text-xs text-indigo-300">
                Código: {profileInfo?.code}
              </span>
            </div>
            <h1 className="mt-2 text-2xl font-bold tracking-tight text-white sm:text-3xl">
              {profileInfo?.name}
            </h1>
            <p className="mt-1 text-sm text-indigo-200">
              {profileInfo?.knowledge_area} · Nivel: {profileInfo?.education_level}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 self-start sm:self-center">
            <button
              type="button"
              onClick={() => setIsModalOpen(true)}
              className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2 text-sm font-semibold text-indigo-900 shadow-xs transition hover:bg-indigo-50"
            >
              <GraduationCap className="h-4 w-4" />
              <span>Cambiar perfil</span>
            </button>
            <Link
              to="/estudiante/perfil"
              className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-700/70 hover:bg-indigo-700 px-3.5 py-2 text-sm font-semibold text-white border border-white/20 transition"
            >
              <span>Ver mi perfil</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Prácticas completadas"
          value={attempts?.completed_practice_attempts ?? 0}
          description="Sesiones libres de estudio"
          icon={Layers}
          variant="indigo"
        />
        <StatCard
          title="Simulacros completados"
          value={attempts?.completed_simulation_attempts ?? 0}
          description={`${evals?.simulation?.passed_count ?? 0} aprobados`}
          icon={Clock}
          variant="blue"
        />
        <StatCard
          title="Preguntas respondidas"
          value={questions?.total_questions_answered ?? 0}
          description={`${questions?.correct_answers_count ?? 0} aciertos`}
          icon={CheckCircle2}
          variant="emerald"
        />
        <StatCard
          title="Precisión general"
          value={`${questions?.accuracy_percentage ?? 0}%`}
          description={`Promedio general: ${evals?.overall_average_score ?? 0} pts`}
          icon={Award}
          variant="purple"
        />
      </div>

      {/* Quick Action Navigation Cards */}
      <div>
        <h2 className="text-base font-bold text-slate-900 mb-4">
          ¿Qué deseas hacer hoy?
        </h2>
        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          {/* Card 1: Study Material */}
          <Link
            to="/estudiante/material"
            className="group relative flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-xs transition hover:border-indigo-300 hover:shadow-md"
          >
            <div>
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-600 group-hover:bg-blue-600 group-hover:text-white transition">
                <BookOpen className="h-6 w-6" />
              </div>
              <h3 className="mt-4 text-base font-bold text-slate-900">
                Material de estudio
              </h3>
              <p className="mt-1 text-sm text-slate-500">
                Consulta lecturas, guías y contenido pedagógico estructurado por temas para tu perfil.
              </p>
            </div>
            <div className="mt-6 flex items-center gap-1.5 text-xs font-semibold text-blue-600 group-hover:text-blue-800">
              <span>Explorar contenidos</span>
              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
            </div>
          </Link>

          {/* Card 2: Practice Free */}
          <Link
            to="/estudiante/practica"
            className="group relative flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-xs transition hover:border-indigo-300 hover:shadow-md"
          >
            <div>
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 group-hover:bg-emerald-600 group-hover:text-white transition">
                <Layers className="h-6 w-6" />
              </div>
              <h3 className="mt-4 text-base font-bold text-slate-900">
                Práctica libre
              </h3>
              <p className="mt-1 text-sm text-slate-500">
                Ejercítate respondiendo preguntas a tu propio ritmo con retroalimentación y explicaciones inmediatas.
              </p>
            </div>
            <div className="mt-6 flex items-center gap-1.5 text-xs font-semibold text-emerald-600 group-hover:text-emerald-800">
              <span>Iniciar práctica</span>
              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
            </div>
          </Link>

          {/* Card 3: Formal Simulation */}
          <Link
            to="/estudiante/simulacros"
            className="group relative flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-xs transition hover:border-indigo-300 hover:shadow-md"
          >
            <div>
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-purple-50 text-purple-600 group-hover:bg-purple-600 group-hover:text-white transition">
                <Clock className="h-6 w-6" />
              </div>
              <h3 className="mt-4 text-base font-bold text-slate-900">
                Simulacros formales
              </h3>
              <p className="mt-1 text-sm text-slate-500">
                Presenta pruebas con tiempo límite y condiciones reales del Concurso Docente CNSC.
              </p>
            </div>
            <div className="mt-6 flex items-center gap-1.5 text-xs font-semibold text-purple-600 group-hover:text-purple-800">
              <span>Ver simulacros</span>
              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
            </div>
          </Link>
        </div>
      </div>

      {/* Competencies of Active Profile */}
      {competencies.length > 0 && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Competencias Evaluadas en tu Especialidad
              </h2>
              <p className="text-xs text-slate-500">
                Estructura de evaluación oficial configurada para {profileInfo?.name}.
              </p>
            </div>
            <Link
              to="/estudiante/material"
              className="text-xs font-semibold text-indigo-600 hover:text-indigo-800 inline-flex items-center gap-1"
            >
              <span>Ver guías de estudio</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {competencies.map((comp) => (
              <div
                key={comp.competency_id}
                className="p-3.5 rounded-xl border border-slate-100 bg-slate-50/50 flex flex-col justify-between gap-2"
              >
                <div>
                  {comp.code && (
                    <span className="font-mono text-[10px] font-bold text-indigo-700 bg-indigo-50 px-1.5 py-0.5 rounded border border-indigo-100">
                      {comp.code}
                    </span>
                  )}
                  <h4 className="text-sm font-semibold text-slate-800 mt-1 line-clamp-1">
                    {comp.name}
                  </h4>
                </div>

                <div className="flex items-center justify-between text-[11px] text-slate-500 pt-1 border-t border-slate-200/60">
                  <span>
                    {comp.attempts_count > 0
                      ? `${comp.accuracy_percentage}% precisión`
                      : 'Sin evaluar aún'}
                  </span>
                  <span
                    className={`font-semibold ${
                      comp.status === 'mastered'
                        ? 'text-emerald-600'
                        : comp.status === 'in_progress'
                        ? 'text-amber-600'
                        : 'text-slate-400'
                    }`}
                  >
                    {comp.status === 'mastered'
                      ? 'Dominada'
                      : comp.status === 'in_progress'
                      ? 'En progreso'
                      : 'Pendiente'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Progress & Recommendations Summary Link */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h3 className="text-base font-bold text-slate-900">
              Seguimiento y Análisis Académico
            </h3>
            <p className="mt-0.5 text-sm text-slate-500">
              Revisa tu desempeño por competencias y temas para enfocar tu tiempo en las áreas más débiles.
            </p>
          </div>
          <div className="flex gap-3">
            <Link
              to="/estudiante/progreso"
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-50 px-4 py-2 text-xs font-semibold text-indigo-700 transition hover:bg-indigo-100"
            >
              <TrendingUp className="h-4 w-4" />
              <span>Ver mi progreso</span>
            </Link>
            <Link
              to="/estudiante/reportes"
              className="inline-flex items-center gap-2 rounded-xl border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              <span>Ver mis reportes</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
