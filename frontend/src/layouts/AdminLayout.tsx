import { useState } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import {
  Award,
  BarChart3,
  BookOpen,
  Briefcase,
  CheckSquare,
  Clock,
  FileBadge,
  FileText,
  GraduationCap,
  HelpCircle,
  LayoutDashboard,
  Library,
  Menu,
  Shield,
  TrendingUp,
  Users,
  X,
} from 'lucide-react'
import { UserMenu } from '../components/common/UserMenu'
import { useAuth } from '../modules/authentication'

interface NavItem {
  name: string
  href: string
  icon: typeof LayoutDashboard
}

interface NavGroup {
  title: string
  items: NavItem[]
}

const adminNavGroups: NavGroup[] = [
  {
    title: 'Panel administrativo',
    items: [
      { name: 'Dashboard', href: '/admin', icon: LayoutDashboard },
    ],
  },
  {
    title: 'Gestión académica',
    items: [
      { name: 'Convocatorias', href: '/admin/convocatorias', icon: Briefcase },
      { name: 'Empleos / OPEC', href: '/admin/empleos', icon: FileBadge },
      { name: 'Fuentes oficiales', href: '/admin/fuentes', icon: Library },
      { name: 'Perfiles de preparación', href: '/admin/perfiles', icon: GraduationCap },
      { name: 'Competencias', href: '/admin/competencias', icon: Award },
      { name: 'Temas', href: '/admin/temas', icon: BookOpen },
      { name: 'Contenidos', href: '/admin/contenidos', icon: FileText },
      { name: 'Banco de preguntas', href: '/admin/preguntas', icon: HelpCircle },
    ],
  },
  {
    title: 'Gestión de usuarios',
    items: [
      { name: 'Usuarios', href: '/admin/usuarios', icon: Users },
      { name: 'Roles', href: '/admin/roles', icon: Shield },
    ],
  },
  {
    title: 'Resultados académicos',
    items: [
      { name: 'Simulacros', href: '/admin/simulacros', icon: Clock },
      { name: 'Evaluaciones', href: '/admin/evaluaciones', icon: CheckSquare },
      { name: 'Progreso', href: '/admin/progreso', icon: TrendingUp },
      { name: 'Reportes', href: '/admin/reportes', icon: BarChart3 },
    ],
  },
]

export function AdminLayout() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const location = useLocation()
  const { user } = useAuth()

  // Find active item title for header breadcrumb
  const currentItem = adminNavGroups
    .flatMap((g) => g.items)
    .find((item) =>
      item.href === '/admin'
        ? location.pathname === '/admin'
        : location.pathname.startsWith(item.href)
    )

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-800 antialiased">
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
          <Link to="/admin" className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-900 text-white shadow-xs">
              <GraduationCap className="h-5 w-5" />
            </div>
            <div>
              <span className="text-base font-bold tracking-tight text-slate-900 leading-none block">
                CONCURSO DOCENTE
              </span>
              <span className="text-[10px] font-semibold tracking-wider text-slate-400 uppercase">
                Administración CNSC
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

        {/* Navigation list */}
        <nav className="flex-1 overflow-y-auto px-4 py-5 space-y-6">
          {adminNavGroups.map((group) => (
            <div key={group.title}>
              <p className="px-3 text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
                {group.title}
              </p>
              <ul className="mt-2 space-y-1">
                {group.items.map((item) => {
                  const Icon = item.icon
                  const isActive =
                    item.href === '/admin'
                      ? location.pathname === '/admin'
                      : location.pathname.startsWith(item.href)

                  return (
                    <li key={item.name}>
                      <NavLink
                        to={item.href}
                        onClick={() => setMobileMenuOpen(false)}
                        className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition ${
                          isActive
                            ? 'bg-slate-900 text-white shadow-xs'
                            : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                        }`}
                      >
                        <Icon className={`h-4 w-4 shrink-0 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                        <span>{item.name}</span>
                      </NavLink>
                    </li>
                  )
                })}
              </ul>
            </div>
          ))}
        </nav>

        {/* Sidebar Footer info */}
        <div className="border-t border-slate-200 p-4">
          <div className="flex items-center gap-3 rounded-xl bg-slate-50 p-2.5 border border-slate-100">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-200 text-slate-700 text-xs font-semibold">
              AD
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold text-slate-900 truncate">
                {user?.name ?? 'Administrador'}
              </p>
              <p className="text-[11px] text-slate-500 truncate">
                Modo Administrador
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
                {currentItem?.name ?? 'Administración'}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <UserMenu />
          </div>
        </header>

        {/* Main Body */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
          <div className="mx-auto max-w-7xl">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  )
}
