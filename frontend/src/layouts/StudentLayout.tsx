import { useState } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import {
  AlertCircle,
  BarChart2,
  BookOpen,
  ChevronRight,
  ClipboardCheck,
  Clock,
  GraduationCap,
  Home,
  Layers,
  Menu,
  TrendingUp,
  UserCheck,
  X,
} from 'lucide-react'
import { ProfileSwitcherModal } from '../components/common/ProfileSwitcherModal'
import { UserMenu } from '../components/common/UserMenu'
import { useStudentProfiles } from '../hooks/useStudentProfiles'
import { useAuth } from '../modules/authentication'

interface NavItem {
  name: string
  href: string
  icon: typeof Home
}

const studentNavItems: NavItem[] = [
  { name: 'Inicio', href: '/estudiante', icon: Home },
  { name: 'Mi perfil de preparación', href: '/estudiante/perfil', icon: UserCheck },
  { name: 'Material de estudio', href: '/estudiante/material', icon: BookOpen },
  { name: 'Practicar', href: '/estudiante/practica', icon: Layers },
  { name: 'Simulacros', href: '/estudiante/simulacros', icon: Clock },
  { name: 'Mis evaluaciones', href: '/estudiante/evaluaciones', icon: ClipboardCheck },
  { name: 'Mi progreso', href: '/estudiante/progreso', icon: TrendingUp },
  { name: 'Mis reportes', href: '/estudiante/reportes', icon: BarChart2 },
]

export function StudentLayout() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const location = useLocation()
  const { user } = useAuth()
  const { profiles, activeProfile, setActiveProfile } = useStudentProfiles()

  const currentItem = studentNavItems.find((item) =>
    item.href === '/estudiante'
      ? location.pathname === '/estudiante'
      : location.pathname.startsWith(item.href)
  )

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-800 antialiased">
      {/* Profile Switcher Modal */}
      <ProfileSwitcherModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        profiles={profiles}
        activeProfile={activeProfile}
        onSelect={setActiveProfile}
      />

      {/* Mobile drawer backdrop */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/50 backdrop-blur-xs lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Sidebar (Desktop & Mobile) */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-72 flex-col border-r border-slate-200 bg-white transition-transform duration-200 ease-in-out lg:static lg:translate-x-0 ${
          mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Brand Header */}
        <div className="flex h-16 items-center justify-between border-b border-slate-200 px-6">
          <Link to="/estudiante" className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-xs">
              <GraduationCap className="h-5 w-5" />
            </div>
            <div>
              <span className="text-base font-bold tracking-tight text-slate-900 leading-none block">
                CONCURSO DOCENTE
              </span>
              <span className="text-[10px] font-semibold tracking-wider text-indigo-600 uppercase">
                Campus de Preparación
              </span>
            </div>
          </Link>
          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 lg:hidden"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Active Preparation Profile Banner */}
        <div className="p-4 border-b border-slate-100">
          <div className="rounded-xl border border-indigo-100 bg-indigo-50/60 p-3">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold tracking-wider text-indigo-700 uppercase">
                Perfil de estudio
              </span>
              <button
                type="button"
                onClick={() => setIsModalOpen(true)}
                className="text-[11px] font-medium text-indigo-600 hover:text-indigo-800 underline"
              >
                Cambiar
              </button>
            </div>
            {activeProfile ? (
              <div className="mt-1">
                <p className="text-xs font-bold text-slate-900 truncate">
                  {activeProfile.name}
                </p>
                <p className="text-[11px] text-slate-500 truncate">
                  {activeProfile.knowledge_area}
                </p>
              </div>
            ) : (
              <div className="mt-1.5 flex items-center gap-1.5 text-amber-700">
                <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                <span className="text-xs font-medium">Sin perfil activo</span>
              </div>
            )}
          </div>
        </div>

        {/* Navigation links */}
        <nav className="flex-1 overflow-y-auto px-4 py-4 space-y-1">
          {studentNavItems.map((item) => {
            const Icon = item.icon
            const isActive =
              item.href === '/estudiante'
                ? location.pathname === '/estudiante'
                : location.pathname.startsWith(item.href)

            return (
              <NavLink
                key={item.name}
                to={item.href}
                onClick={() => setMobileMenuOpen(false)}
                className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${
                  isActive
                    ? 'bg-indigo-600 text-white shadow-xs'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <Icon className={`h-4 w-4 shrink-0 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                <span>{item.name}</span>
              </NavLink>
            )
          })}
        </nav>

        {/* Student sidebar footer */}
        <div className="border-t border-slate-200 p-4">
          <div className="flex items-center gap-3 rounded-xl bg-slate-50 p-2.5 border border-slate-100">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-100 text-indigo-700 text-xs font-semibold">
              ES
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold text-slate-900 truncate">
                {user?.name ?? 'Estudiante'}
              </p>
              <p className="text-[11px] text-slate-500 truncate">
                Modo Estudiante
              </p>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex flex-1 flex-col min-w-0 overflow-hidden">
        {/* Top Header */}
        <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center justify-between border-b border-slate-200 bg-white/95 px-4 backdrop-blur-xs sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-900 lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div>
              <h1 className="text-base font-semibold text-slate-900">
                {currentItem?.name ?? 'Campus Virtual'}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Active Profile Chip */}
            {activeProfile ? (
              <button
                type="button"
                onClick={() => setIsModalOpen(true)}
                className="hidden sm:inline-flex items-center gap-1.5 rounded-full border border-indigo-200 bg-indigo-50/70 px-3 py-1 text-xs font-medium text-indigo-700 transition hover:bg-indigo-100"
              >
                <GraduationCap className="h-3.5 w-3.5" />
                <span className="truncate max-w-[180px]">{activeProfile.name}</span>
                <ChevronRight className="h-3 w-3 text-indigo-400" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setIsModalOpen(true)}
                className="hidden sm:inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-medium text-amber-800 transition hover:bg-amber-100"
              >
                <AlertCircle className="h-3.5 w-3.5 text-amber-600" />
                <span>Seleccionar perfil activo</span>
              </button>
            )}

            <UserMenu
              activeProfileName={activeProfile?.name}
              onSwitchProfile={() => setIsModalOpen(true)}
            />
          </div>
        </header>

        {/* Main Body */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
          <div className="mx-auto max-w-7xl">
            <Outlet context={{ activeProfile, refreshProfiles: () => {} }} />
          </div>
        </main>
      </div>
    </div>
  )
}
