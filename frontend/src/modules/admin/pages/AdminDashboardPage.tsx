import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Award,
  BarChart3,
  Briefcase,
  CheckCircle,
  Clock,
  HelpCircle,
  TrendingUp,
  Users,
} from 'lucide-react'
import { ErrorState } from '../../../components/common/ErrorState'
import { LoadingSpinner } from '../../../components/common/LoadingSpinner'
import { StatCard } from '../../../components/common/StatCard'
import apiClient from '../../../services/api'

interface AdminOverviewData {
  users_summary: {
    total_registered_students: number
    students_with_active_profile: number
    profile_distribution: Array<{
      id: number
      code: string
      name: string
      enrolled_students: number
      active_students: number
    }>
  }
  attempts_summary: {
    total_attempts: number
    completed_practices: number
    completed_simulations: number
    in_progress_attempts: number
    abandoned_attempts: number
  }
  evaluations_summary: {
    total_evaluations: number
    evaluations_last_7_days: number
    evaluations_last_30_days: number
    attempts_last_7_days: number
    attempts_last_30_days: number
  }
}

export function AdminDashboardPage() {
  const [data, setData] = useState<AdminOverviewData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchOverview = async () => {
    try {
      setLoading(true)
      setError(null)
      const res = await apiClient.get<{
        status: string
        data: AdminOverviewData
      }>('/v1/admin/reports/overview')
      setData(res.data.data)
    } catch (err: any) {
      setError(
        err.response?.data?.message ??
          'Ocurrió un problema al cargar los indicadores del panel administrativo.'
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void fetchOverview()
  }, [])

  if (loading) {
    return <LoadingSpinner message="Cargando métricas de la plataforma..." />
  }

  if (error) {
    return (
      <ErrorState
        title="Error al cargar el panel administrativo"
        message={error}
        onRetry={fetchOverview}
      />
    )
  }

  const usersSummary = data?.users_summary
  const attemptsSummary = data?.attempts_summary
  const evalSummary = data?.evaluations_summary

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div>
        <p className="text-xs font-semibold tracking-wider text-slate-500 uppercase">
          Panel de control
        </p>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Resumen General de la Plataforma
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Indicadores globales de estudiantes, actividades académicas y cobertura de preparación.
        </p>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Estudiantes registrados"
          value={usersSummary?.total_registered_students ?? 0}
          description={`${usersSummary?.students_with_active_profile ?? 0} con perfil activo`}
          icon={Users}
          variant="blue"
        />
        <StatCard
          title="Intentos realizados"
          value={attemptsSummary?.total_attempts ?? 0}
          description={`${attemptsSummary?.completed_practices ?? 0} prácticas · ${attemptsSummary?.completed_simulations ?? 0} simulacros`}
          icon={Clock}
          variant="indigo"
        />
        <StatCard
          title="Evaluaciones generadas"
          value={evalSummary?.total_evaluations ?? 0}
          description="Resultados consolidados"
          icon={CheckCircle}
          variant="emerald"
        />
        <StatCard
          title="Actividad últimos 7 días"
          value={evalSummary?.evaluations_last_7_days ?? 0}
          description={`${evalSummary?.attempts_last_7_days ?? 0} intentos iniciados`}
          icon={TrendingUp}
          variant="purple"
        />
      </div>

      {/* Distribution by Preparation Profile */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
        <div className="flex items-center justify-between border-b border-slate-100 pb-4">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Distribución por Perfil de Preparación
            </h2>
            <p className="text-xs text-slate-500">
              Estudiantes inscritos y activos según especialidad docente
            </p>
          </div>
          <Link
            to="/admin/perfiles"
            className="text-xs font-semibold text-indigo-600 hover:text-indigo-800"
          >
            Ver perfiles →
          </Link>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {usersSummary?.profile_distribution?.map((profile) => (
            <div
              key={profile.id}
              className="rounded-xl border border-slate-100 bg-slate-50/70 p-4 transition hover:bg-slate-50"
            >
              <div className="flex items-center gap-2">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-100 text-indigo-700 text-xs font-bold">
                  {profile.code.slice(0, 2).toUpperCase()}
                </span>
                <span className="text-xs font-semibold text-slate-900 truncate">
                  {profile.name}
                </span>
              </div>
              <div className="mt-3 flex items-baseline justify-between border-t border-slate-200/60 pt-2">
                <div>
                  <span className="text-[11px] text-slate-500">Activos:</span>
                  <p className="text-lg font-bold text-slate-900">
                    {profile.active_students}
                  </p>
                </div>
                <div className="text-right">
                  <span className="text-[11px] text-slate-500">Inscritos:</span>
                  <p className="text-sm font-semibold text-slate-700">
                    {profile.enrolled_students}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Operational Sections Quick Links */}
      <div>
        <h2 className="text-base font-bold text-slate-900 mb-4">
          Accesos Operativos a la Gestión Académica
        </h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Link
            to="/admin/convocatorias"
            className="group flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 shadow-xs transition hover:border-slate-300 hover:shadow-sm"
          >
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-slate-100 text-slate-700 group-hover:bg-slate-900 group-hover:text-white transition">
                <Briefcase className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-bold text-slate-900">Convocatorias y OPEC</p>
                <p className="text-xs text-slate-500">Procesos de selección y empleos</p>
              </div>
            </div>
          </Link>

          <Link
            to="/admin/competencias"
            className="group flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 shadow-xs transition hover:border-slate-300 hover:shadow-sm"
          >
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-slate-100 text-slate-700 group-hover:bg-slate-900 group-hover:text-white transition">
                <Award className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-bold text-slate-900">Competencias y Temas</p>
                <p className="text-xs text-slate-500">Estructura curricular evaluativa</p>
              </div>
            </div>
          </Link>

          <Link
            to="/admin/preguntas"
            className="group flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 shadow-xs transition hover:border-slate-300 hover:shadow-sm"
          >
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-slate-100 text-slate-700 group-hover:bg-slate-900 group-hover:text-white transition">
                <HelpCircle className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-bold text-slate-900">Banco de Preguntas</p>
                <p className="text-xs text-slate-500">Ítems de opción múltiple</p>
              </div>
            </div>
          </Link>

          <Link
            to="/admin/reportes"
            className="group flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 shadow-xs transition hover:border-slate-300 hover:shadow-sm"
          >
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-slate-100 text-slate-700 group-hover:bg-slate-900 group-hover:text-white transition">
                <BarChart3 className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-bold text-slate-900">Reportes Consolidados</p>
                <p className="text-xs text-slate-500">Analítica de rendimiento</p>
              </div>
            </div>
          </Link>
        </div>
      </div>
    </div>
  )
}
