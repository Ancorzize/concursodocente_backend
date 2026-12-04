import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { PlaceholderPage } from '../components/common/PlaceholderPage'
import { AdminLayout } from '../layouts/AdminLayout'
import { StudentLayout } from '../layouts/StudentLayout'
import { CompetenciesPage } from '../modules/academic/pages/CompetenciesPage'
import { OfficialSourcesPage } from '../modules/academic/pages/OfficialSourcesPage'
import { PreparationProfilesPage } from '../modules/academic/pages/PreparationProfilesPage'
import { SelectionProcessesPage } from '../modules/academic/pages/SelectionProcessesPage'
import { TeachingPositionsPage } from '../modules/academic/pages/TeachingPositionsPage'
import { TopicsPage } from '../modules/academic/pages/TopicsPage'
import { AdminDashboardPage } from '../modules/admin/pages/AdminDashboardPage'
import { ContentsPage } from '../modules/contents/pages/ContentsPage'
import { QuestionsPage } from '../modules/questions/pages/QuestionsPage'
import { useAuth } from '../modules/authentication'
import {
  getRoleRedirectPath,
  LoginPage,
} from '../modules/authentication/pages/LoginPage'
import { StudentContentsPage } from '../modules/student/pages/StudentContentsPage'
import { StudentDashboardPage } from '../modules/student/pages/StudentDashboardPage'
import { StudentProfilesPage } from '../modules/student/pages/StudentProfilesPage'
import { PracticePage } from '../modules/practice/pages/PracticePage'
import { SimulationsPage } from '../modules/simulations/pages/SimulationsPage'
import { EvaluationsPage } from '../modules/evaluations/pages/EvaluationsPage'
import { ProgressPage } from '../modules/progress/pages/ProgressPage'
import { ReportsPage } from '../modules/reports/pages/ReportsPage'
import {
  getEffectiveRoleCode,
  ProtectedRoute,
  SessionErrorView,
  SessionLoadingView,
  UnauthorizedRoleView,
} from './ProtectedRoute'

function FallbackRedirect() {
  const { isAuthenticated, isCheckingSession, status, error, roles, refreshSession } =
    useAuth()

  if (isCheckingSession) {
    return <SessionLoadingView />
  }

  if (status === 'error') {
    return (
      <SessionErrorView
        message={
          error?.message ??
          'Ocurrió un problema de conexión al comprobar tu sesión. Intenta nuevamente.'
        }
        onRetry={() => {
          void refreshSession()
        }}
      />
    )
  }

  if (isAuthenticated) {
    if (getEffectiveRoleCode(roles) === null) {
      return <UnauthorizedRoleView />
    }

    return <Navigate to={getRoleRedirectPath(roles)} replace />
  }

  return <Navigate to="/login" replace />
}

export function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<LoginPage />} />

        {/* ========================================================= */}
        {/* RUTAS ADMINISTRATIVAS (ADMIN)                             */}
        {/* ========================================================= */}
        <Route element={<ProtectedRoute allowedRoles={['ADMIN']} />}>
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<AdminDashboardPage />} />
            <Route path="convocatorias" element={<SelectionProcessesPage />} />
            <Route path="empleos" element={<TeachingPositionsPage />} />
            <Route path="fuentes" element={<OfficialSourcesPage />} />
            <Route path="perfiles" element={<PreparationProfilesPage />} />
            <Route path="competencias" element={<CompetenciesPage />} />
            <Route path="temas" element={<TopicsPage />} />
            <Route path="contenidos" element={<ContentsPage />} />
            <Route path="preguntas" element={<QuestionsPage />} />
            <Route
              path="usuarios"
              element={
                <PlaceholderPage
                  title="Usuarios"
                  category="Gestión de usuarios"
                  description="Administración de cuentas de estudiantes y equipo administrativo."
                />
              }
            />
            <Route
              path="roles"
              element={
                <PlaceholderPage
                  title="Roles y Permisos"
                  category="Gestión de usuarios"
                  description="Control de perfiles de acceso y seguridad del sistema."
                />
              }
            />
            <Route
              path="simulacros"
              element={
                <PlaceholderPage
                  title="Simulacros Oficiales"
                  category="Resultados académicos"
                  description="Configuración y publicación de simulacros cronometrados."
                />
              }
            />
            <Route
              path="evaluaciones"
              element={
                <PlaceholderPage
                  title="Evaluaciones"
                  category="Resultados académicos"
                  description="Monitoreo de intentos y calificaciones de los estudiantes."
                />
              }
            />
            <Route
              path="progreso"
              element={
                <PlaceholderPage
                  title="Seguimiento de Progreso"
                  category="Resultados académicos"
                  description="Análisis dimensional del avance de los estudiantes."
                />
              }
            />
            <Route
              path="reportes"
              element={
                <PlaceholderPage
                  title="Reportes Consolidados"
                  category="Resultados académicos"
                  description="Generación de informes de rendimiento y analítica institucional."
                />
              }
            />
          </Route>
        </Route>

        {/* ========================================================= */}
        {/* RUTAS DEL ESTUDIANTE (STUDENT)                            */}
        {/* ========================================================= */}
        <Route element={<ProtectedRoute allowedRoles={['STUDENT']} />}>
          <Route path="/estudiante" element={<StudentLayout />}>
            <Route index element={<StudentDashboardPage />} />
            <Route path="perfil" element={<StudentProfilesPage />} />
            <Route path="material" element={<StudentContentsPage />} />
            <Route path="practica" element={<PracticePage />} />
            <Route path="simulacros" element={<SimulationsPage />} />
            <Route path="evaluaciones" element={<EvaluationsPage />} />
            <Route path="progreso" element={<ProgressPage />} />
            <Route path="reportes" element={<ReportsPage />} />
          </Route>
        </Route>

        {/* ========================================================= */}
        {/* REDIRECCIÓN GENERAL / FALLBACK                            */}
        {/* ========================================================= */}
        <Route path="/" element={<FallbackRedirect />} />
        <Route path="*" element={<FallbackRedirect />} />
      </Routes>
    </BrowserRouter>
  )
}

export default AppRouter
