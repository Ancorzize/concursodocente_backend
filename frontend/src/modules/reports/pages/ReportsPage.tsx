import React, { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  FileText,
  BarChart2,
  Layers,
  TrendingUp,
  RotateCcw,
  AlertCircle,
  ArrowRight,
} from 'lucide-react'
import { useStudentProfiles } from '../../../hooks/useStudentProfiles'
import { ReportsEvolutionSection } from '../components/ReportsEvolutionSection'
import { ReportsOverviewSection } from '../components/ReportsOverviewSection'
import { ReportsPerformanceSection } from '../components/ReportsPerformanceSection'
import { reportsService } from '../services/reportsService'
import type {
  PaginationMeta,
  StudentReportFilters,
  StudentReportHistoryResponse,
  StudentReportOverviewResponse,
  StudentReportPerformanceResponse,
} from '../types/reports.types'

type ReportsTab = 'overview' | 'performance' | 'evolution'

export const ReportsPage: React.FC = () => {
  const { activeProfile, loading: profileLoading } = useStudentProfiles()

  const [activeTab, setActiveTab] = useState<ReportsTab>('overview')

  // Estados de datos
  const [overviewData, setOverviewData] =
    useState<StudentReportOverviewResponse | null>(null)
  const [performanceData, setPerformanceData] =
    useState<StudentReportPerformanceResponse | null>(null)
  const [historyResponse, setHistoryResponse] =
    useState<StudentReportHistoryResponse | null>(null)
  const [historyMeta, setHistoryMeta] = useState<PaginationMeta>({
    current_page: 1,
    per_page: 10,
    total: 0,
    last_page: 1,
  })

  // Filtros de evolución/historial
  const [historyFilters, setHistoryFilters] = useState<StudentReportFilters>({
    page: 1,
    per_page: 10,
  })

  // Estados de carga y error
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const loadTabData = useCallback(
    async (tab: ReportsTab, filters = historyFilters) => {
      if (!activeProfile) return

      try {
        setLoading(true)
        setError(null)

        if (tab === 'overview') {
          const res = await reportsService.getStudentOverview()
          setOverviewData(res)
        } else if (tab === 'performance') {
          const res = await reportsService.getStudentPerformance()
          setPerformanceData(res)
        } else if (tab === 'evolution') {
          const res = await reportsService.getStudentHistory(filters)
          setHistoryResponse(res.data)
          setHistoryMeta(res.meta)
        }
      } catch (err: any) {
        setError(
          err.response?.data?.message ??
            'No fue posible consultar los reportes de rendimiento académico.'
        )
      } finally {
        setLoading(false)
      }
    },
    [activeProfile, historyFilters]
  )

  useEffect(() => {
    if (activeProfile) {
      loadTabData(activeTab, historyFilters)
    }
  }, [activeProfile, activeTab, historyFilters, loadTabData])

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
                Perfil de preparación no seleccionado
              </h3>
              <p className="mt-1.5 text-sm text-amber-800 leading-relaxed">
                Los reportes analíticos consolidados se generan a partir de las evaluaciones de tu
                perfil de preparación activo. Configura tu perfil para consultar tus métricas.
              </p>
              <div className="mt-5">
                <Link
                  to="/estudiante/perfil"
                  className="inline-flex items-center gap-2 px-5 py-2.5 bg-amber-700 hover:bg-amber-800 text-white font-semibold text-sm rounded-xl transition-colors shadow-sm"
                >
                  <span>Seleccionar Perfil</span>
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
      {/* Cabecera Principal */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 rounded-3xl p-6 sm:p-8 text-white shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-white/10 text-indigo-200 text-xs font-semibold rounded-full mb-3">
            <FileText className="w-3.5 h-3.5 text-amber-300" />
            <span>Analítica de Rendimiento</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white">
            Mis Reportes Académicos
          </h1>
          <p className="mt-1 text-slate-300 text-sm max-w-xl leading-relaxed">
            Consulta informes consolidados de desempeño, fortalezas detectadas, diagnóstico de
            competencias y la evolución temporal de tus calificaciones.
          </p>
        </div>

        <div className="bg-white/10 backdrop-blur-md rounded-2xl p-4 border border-white/10 text-xs shrink-0 max-w-xs">
          <div className="text-indigo-200 font-medium">Perfil Activo:</div>
          <div className="font-bold text-white text-sm truncate mt-0.5">
            {activeProfile.name}
          </div>
          <div className="text-slate-300 text-[11px] truncate mt-0.5">
            {activeProfile.knowledge_area}
          </div>
        </div>
      </div>

      {/* Navegación por Pestañas */}
      <div className="flex flex-wrap items-center gap-2 p-1.5 bg-white border border-slate-200 rounded-2xl shadow-sm text-xs font-semibold">
        <button
          type="button"
          onClick={() => setActiveTab('overview')}
          className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl transition-all ${
            activeTab === 'overview'
              ? 'bg-indigo-600 text-white shadow-sm'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
          }`}
        >
          <BarChart2 className="w-4 h-4" />
          <span>Resumen Consolidado</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('performance')}
          className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl transition-all ${
            activeTab === 'performance'
              ? 'bg-indigo-600 text-white shadow-sm'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
          }`}
        >
          <Layers className="w-4 h-4" />
          <span>Rendimiento Curricular</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('evolution')}
          className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl transition-all ${
            activeTab === 'evolution'
              ? 'bg-indigo-600 text-white shadow-sm'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
          }`}
        >
          <TrendingUp className="w-4 h-4" />
          <span>Evolución y Tendencias</span>
        </button>

        <button
          type="button"
          onClick={() => loadTabData(activeTab, historyFilters)}
          disabled={loading}
          className="ml-auto p-2 text-slate-500 hover:text-slate-900 hover:bg-slate-50 rounded-xl transition-colors"
          title="Actualizar datos"
        >
          <RotateCcw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
        </button>
      </div>

      {error && (
        <div className="p-4 bg-red-50 text-red-700 text-sm rounded-2xl border border-red-200 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-red-500" />
          <span>{error}</span>
        </div>
      )}

      {/* Contenido de la Pestaña */}
      {loading && !overviewData && !performanceData && !historyResponse ? (
        <div className="bg-white rounded-3xl p-12 text-center border border-slate-200 text-slate-400">
          <div className="w-8 h-8 border-3 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto mb-2" />
          <p className="text-sm">Generando reportes analíticos...</p>
        </div>
      ) : (
        <>
          {activeTab === 'overview' && overviewData && (
            <ReportsOverviewSection data={overviewData} />
          )}

          {activeTab === 'performance' && performanceData && (
            <ReportsPerformanceSection data={performanceData} />
          )}

          {activeTab === 'evolution' && historyResponse && (
            <ReportsEvolutionSection
              historyData={historyResponse}
              meta={historyMeta}
              onFilterChange={(newFilters) => {
                setHistoryFilters((prev) => ({ ...prev, ...newFilters }))
              }}
              loading={loading}
            />
          )}
        </>
      )}
    </div>
  )
}
export default ReportsPage
