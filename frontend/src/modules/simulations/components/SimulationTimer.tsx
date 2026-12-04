import React, { useEffect, useRef, useState } from 'react'
import { Clock, AlertTriangle, AlertCircle } from 'lucide-react'

interface SimulationTimerProps {
  initialSeconds: number | null
  onExpire: () => void
  isExpired?: boolean
}

export const SimulationTimer: React.FC<SimulationTimerProps> = ({
  initialSeconds,
  onExpire,
  isExpired = false,
}) => {
  const [secondsLeft, setSecondsLeft] = useState<number>(() => {
    if (initialSeconds === null || initialSeconds === undefined) return 0
    return Math.max(0, initialSeconds)
  })

  const expiredTriggeredRef = useRef(false)

  // Sincronizar si cambia el valor reportado por el servidor
  useEffect(() => {
    if (initialSeconds !== null && initialSeconds !== undefined) {
      setSecondsLeft(Math.max(0, initialSeconds))
    }
  }, [initialSeconds])

  // Intervalo de cuenta regresiva local
  useEffect(() => {
    if (isExpired) {
      setSecondsLeft(0)
      if (!expiredTriggeredRef.current) {
        expiredTriggeredRef.current = true
        onExpire()
      }
      return
    }

    if (secondsLeft <= 0) {
      if (!expiredTriggeredRef.current) {
        expiredTriggeredRef.current = true
        onExpire()
      }
      return
    }

    const timer = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer)
          if (!expiredTriggeredRef.current) {
            expiredTriggeredRef.current = true
            onExpire()
          }
          return 0
        }
        return prev - 1
      })
    }, 1000)

    return () => clearInterval(timer)
  }, [secondsLeft, isExpired, onExpire])

  // Formato HH:MM:SS o MM:SS
  const formatTime = (totalSecs: number) => {
    const hours = Math.floor(totalSecs / 3600)
    const minutes = Math.floor((totalSecs % 3600) / 60)
    const seconds = totalSecs % 60

    if (hours > 0) {
      return `${hours.toString().padStart(2, '0')}:${minutes
        .toString()
        .padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`
    }
    return `${minutes.toString().padStart(2, '0')}:${seconds
      .toString()
      .padStart(2, '0')}`
  }

  const isCritical = secondsLeft > 0 && secondsLeft <= 300 // <= 5 minutos
  const isWarning = secondsLeft > 300 && secondsLeft <= 600 // <= 10 minutos

  let containerClass = 'bg-slate-100 text-slate-800 border-slate-200'
  let iconClass = 'text-indigo-600'

  if (isCritical) {
    containerClass = 'bg-rose-50 text-rose-800 border-rose-300 animate-pulse'
    iconClass = 'text-rose-600'
  } else if (isWarning) {
    containerClass = 'bg-amber-50 text-amber-800 border-amber-300'
    iconClass = 'text-amber-600'
  }

  return (
    <div
      className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl border text-sm font-semibold transition-colors shadow-sm ${containerClass}`}
      title={
        isCritical
          ? '¡Tiempo crítico! Menos de 5 minutos disponibles'
          : isWarning
          ? 'Advertencia: Menos de 10 minutos'
          : 'Tiempo restante oficial'
      }
    >
      {isCritical ? (
        <AlertTriangle className={`w-4 h-4 shrink-0 ${iconClass}`} />
      ) : isWarning ? (
        <AlertCircle className={`w-4 h-4 shrink-0 ${iconClass}`} />
      ) : (
        <Clock className={`w-4 h-4 shrink-0 ${iconClass}`} />
      )}

      <div className="flex flex-col sm:flex-row sm:items-baseline sm:gap-1.5">
        <span className="text-[10px] uppercase font-bold tracking-wider opacity-70">
          Tiempo:
        </span>
        <span className="font-mono text-base font-extrabold tracking-tight">
          {formatTime(secondsLeft)}
        </span>
      </div>
    </div>
  )
}
