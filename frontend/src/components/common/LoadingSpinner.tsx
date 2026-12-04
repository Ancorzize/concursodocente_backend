import { Loader2 } from 'lucide-react'

interface LoadingSpinnerProps {
  message?: string
  className?: string
  size?: 'sm' | 'md' | 'lg'
}

const sizeClasses = {
  sm: 'h-4 w-4',
  md: 'h-7 w-7',
  lg: 'h-10 w-10',
}

export function LoadingSpinner({
  message = 'Cargando información...',
  className = '',
  size = 'md',
}: LoadingSpinnerProps) {
  return (
    <div
      className={`flex flex-col items-center justify-center gap-3 py-10 text-slate-500 ${className}`}
      role="status"
      aria-live="polite"
    >
      <Loader2 className={`animate-spin text-slate-700 ${sizeClasses[size]}`} />
      {message && <p className="text-sm font-medium">{message}</p>}
    </div>
  )
}
