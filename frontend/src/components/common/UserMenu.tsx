import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ChevronDown, LogOut, Shield } from 'lucide-react'
import { useAuth } from '../../modules/authentication'

interface UserMenuProps {
  activeProfileName?: string | null
  onSwitchProfile?: () => void
}

export function UserMenu({ activeProfileName, onSwitchProfile }: UserMenuProps) {
  const { user, roles, logout } = useAuth()
  const [isOpen, setIsOpen] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)
  const navigate = useNavigate()

  const isAdmin = roles.some((r) => r.code === 'ADMIN')
  const roleLabel = isAdmin ? 'Administrador' : 'Estudiante'

  // Click outside listener
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsOpen(false)
      }
    }
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside)
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [isOpen])

  const handleLogout = async () => {
    try {
      await logout()
      navigate('/login', { replace: true })
    } catch {
      // Ignorar o error visual
    }
  }

  const initials = user?.name
    ? user.name
        .split(' ')
        .map((n) => n[0])
        .slice(0, 2)
        .join('')
        .toUpperCase()
    : 'U'

  return (
    <div className="relative" ref={menuRef}>
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className="flex items-center gap-2.5 rounded-lg p-1.5 text-left transition hover:bg-slate-100 focus:outline-hidden focus:ring-2 focus:ring-slate-300"
        aria-expanded={isOpen}
        aria-haspopup="true"
      >
        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-900 text-xs font-semibold text-white shadow-xs">
          {initials}
        </div>
        <div className="hidden text-left md:block">
          <p className="text-sm font-semibold text-slate-800 leading-tight">
            {user?.name ?? 'Usuario'}
          </p>
          <span className="inline-block text-xs text-slate-500 font-medium">
            {roleLabel}
          </span>
        </div>
        <ChevronDown className="h-4 w-4 text-slate-400 transition-transform duration-200" />
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-64 origin-top-right rounded-xl border border-slate-200 bg-white p-2 shadow-lg ring-1 ring-black/5 z-50">
          <div className="border-b border-slate-100 px-3 py-2.5">
            <p className="text-sm font-semibold text-slate-900">{user?.name}</p>
            <p className="text-xs text-slate-500 truncate">{user?.email}</p>
            <div className="mt-2 flex items-center gap-1.5">
              <span className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700">
                <Shield className="h-3 w-3 text-slate-500" />
                {roleLabel}
              </span>
            </div>
          </div>

          {activeProfileName && (
            <div className="border-b border-slate-100 px-3 py-2 text-xs">
              <span className="text-slate-400">Perfil activo:</span>
              <p className="font-medium text-slate-800 truncate">{activeProfileName}</p>
              {onSwitchProfile && (
                <button
                  type="button"
                  onClick={() => {
                    setIsOpen(false)
                    onSwitchProfile()
                  }}
                  className="mt-1.5 text-xs font-medium text-indigo-600 hover:text-indigo-800 underline"
                >
                  Cambiar perfil de preparación
                </button>
              )}
            </div>
          )}

          <div className="pt-1">
            <button
              type="button"
              onClick={() => void handleLogout()}
              className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-red-600 transition hover:bg-red-50"
            >
              <LogOut className="h-4 w-4" />
              <span>Cerrar sesión</span>
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
