import type { LucideIcon } from 'lucide-react'
import { Construction } from 'lucide-react'

interface PlaceholderPageProps {
  title: string
  category?: string
  description?: string
  icon?: LucideIcon
}

export function PlaceholderPage({
  title,
  category,
  description = 'Esta sección se encuentra en preparación para la integración del módulo correspondiente en las siguientes fases del desarrollo.',
  icon: Icon = Construction,
}: PlaceholderPageProps) {
  return (
    <div className="space-y-6">
      <div>
        {category && (
          <p className="text-xs font-semibold tracking-wider text-slate-500 uppercase">
            {category}
          </p>
        )}
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">{title}</h1>
      </div>

      <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center shadow-xs">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
          <Icon className="h-7 w-7" />
        </div>
        <h2 className="mt-5 text-lg font-semibold text-slate-800">{title}</h2>
        <p className="mt-2 max-w-md text-sm text-slate-500">{description}</p>

        <div className="mt-6 inline-flex items-center gap-2 rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">
          <span className="h-2 w-2 rounded-full bg-amber-500" />
          <span>Módulo programado para las siguientes fases</span>
        </div>
      </div>
    </div>
  )
}
