import type { LucideIcon } from 'lucide-react'

export interface StatCardProps {
  title: string
  value: string | number
  description?: string
  icon?: LucideIcon
  badge?: {
    text: string
    variant?: 'success' | 'warning' | 'info' | 'neutral'
  }
  variant?: 'blue' | 'emerald' | 'amber' | 'indigo' | 'purple' | 'slate'
  loading?: boolean
}

const colorVariants = {
  blue: {
    bg: 'bg-blue-50',
    text: 'text-blue-700',
    border: 'border-blue-100',
    iconBg: 'bg-blue-100 text-blue-700',
  },
  emerald: {
    bg: 'bg-emerald-50',
    text: 'text-emerald-700',
    border: 'border-emerald-100',
    iconBg: 'bg-emerald-100 text-emerald-700',
  },
  amber: {
    bg: 'bg-amber-50',
    text: 'text-amber-700',
    border: 'border-amber-100',
    iconBg: 'bg-amber-100 text-amber-700',
  },
  indigo: {
    bg: 'bg-indigo-50',
    text: 'text-indigo-700',
    border: 'border-indigo-100',
    iconBg: 'bg-indigo-100 text-indigo-700',
  },
  purple: {
    bg: 'bg-purple-50',
    text: 'text-purple-700',
    border: 'border-purple-100',
    iconBg: 'bg-purple-100 text-purple-700',
  },
  slate: {
    bg: 'bg-slate-50',
    text: 'text-slate-700',
    border: 'border-slate-100',
    iconBg: 'bg-slate-100 text-slate-700',
  },
}

const badgeVariants = {
  success: 'bg-emerald-100 text-emerald-800',
  warning: 'bg-amber-100 text-amber-800',
  info: 'bg-blue-100 text-blue-800',
  neutral: 'bg-slate-100 text-slate-800',
}

export function StatCard({
  title,
  value,
  description,
  icon: Icon,
  badge,
  variant = 'slate',
  loading = false,
}: StatCardProps) {
  const styles = colorVariants[variant]

  if (loading) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs animate-pulse">
        <div className="flex items-center justify-between">
          <div className="h-4 w-28 rounded bg-slate-200" />
          <div className="h-9 w-9 rounded-lg bg-slate-100" />
        </div>
        <div className="mt-4 h-8 w-16 rounded bg-slate-200" />
        <div className="mt-2 h-3 w-36 rounded bg-slate-100" />
      </div>
    )
  }

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs transition hover:shadow-sm">
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold tracking-wider text-slate-500 uppercase">
          {title}
        </span>
        {Icon && (
          <div className={`flex h-9 w-9 items-center justify-center rounded-lg ${styles.iconBg}`}>
            <Icon className="h-5 w-5" />
          </div>
        )}
      </div>

      <div className="mt-2 flex items-baseline gap-2">
        <p className="text-2xl font-bold text-slate-900">{value}</p>
        {badge && (
          <span
            className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-semibold ${badgeVariants[badge.variant ?? 'neutral']}`}
          >
            {badge.text}
          </span>
        )}
      </div>

      {description && <p className="mt-1 text-xs text-slate-500">{description}</p>}
    </div>
  )
}
