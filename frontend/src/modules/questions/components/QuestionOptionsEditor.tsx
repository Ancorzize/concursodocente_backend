import React from 'react'
import { Plus, Trash2, CheckCircle2, Circle, AlertCircle } from 'lucide-react'
import type { QuestionOption } from '../types/questions.types'

interface QuestionOptionsEditorProps {
  options: QuestionOption[]
  onChange: (options: QuestionOption[]) => void
  disabled?: boolean
  error?: string
}

const DEFAULT_LABELS = ['A', 'B', 'C', 'D', 'E', 'F']

export const QuestionOptionsEditor: React.FC<QuestionOptionsEditorProps> = ({
  options,
  onChange,
  disabled = false,
  error,
}) => {
  const handleAddOption = () => {
    const nextIndex = options.length
    const nextLabel = DEFAULT_LABELS[nextIndex] || `Op-${nextIndex + 1}`
    const newOption: QuestionOption = {
      label: nextLabel,
      option_text: '',
      is_correct: false,
      display_order: nextIndex + 1,
      is_active: true,
    }
    onChange([...options, newOption])
  }

  const handleRemoveOption = (index: number) => {
    if (options.length <= 2) return
    const updated = options.filter((_, idx) => idx !== index)
    // Si la eliminada era la correcta y queda al menos una, advertir o mantener
    onChange(updated)
  }

  const handleUpdateOption = (index: number, field: keyof QuestionOption, val: unknown) => {
    const updated = [...options]
    updated[index] = { ...updated[index], [field]: val }
    onChange(updated)
  }

  const handleSetCorrect = (index: number) => {
    // Exactamente una opción correcta activa
    const updated = options.map((opt, idx) => ({
      ...opt,
      is_correct: idx === index,
    }))
    onChange(updated)
  }

  const hasCorrectOption = options.some((opt) => opt.is_correct)

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <div>
          <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
            <span>Opciones de Respuesta ({options.length})</span>
          </h4>
          <p className="text-xs text-slate-500 mt-0.5">
            Mínimo 2 opciones. Marca exactamente <strong>una opción como correcta</strong> para preguntas de selección única.
          </p>
        </div>

        <button
          type="button"
          disabled={disabled || options.length >= 6}
          onClick={handleAddOption}
          className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 rounded-lg transition disabled:opacity-40"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Agregar Opción</span>
        </button>
      </div>

      {!hasCorrectOption && (
        <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-800 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
          <span>Debes marcar una opción como respuesta correcta antes de guardar.</span>
        </div>
      )}

      {error && (
        <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-700 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div className="space-y-2.5">
        {options.map((opt, idx) => {
          const isCorrect = opt.is_correct
          return (
            <div
              key={idx}
              className={`p-3.5 rounded-xl border transition flex flex-col sm:flex-row sm:items-center gap-3 ${
                isCorrect
                  ? 'border-emerald-300 bg-emerald-50/50 shadow-xs'
                  : 'border-slate-200 bg-white hover:border-slate-300'
              }`}
            >
              {/* Selector de Correcta (Radio style) */}
              <button
                type="button"
                disabled={disabled}
                onClick={() => handleSetCorrect(idx)}
                title={isCorrect ? 'Opción correcta' : 'Marcar como opción correcta'}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-bold shrink-0 transition ${
                  isCorrect
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {isCorrect ? (
                  <CheckCircle2 className="w-4 h-4" />
                ) : (
                  <Circle className="w-4 h-4 text-slate-400" />
                )}
                <span>{isCorrect ? 'Correcta' : 'Marcar'}</span>
              </button>

              {/* Etiqueta editable (A, B, C, D) */}
              <div className="w-16 shrink-0">
                <input
                  type="text"
                  maxLength={10}
                  disabled={disabled}
                  placeholder="Etiqueta"
                  value={opt.label}
                  onChange={(e) =>
                    handleUpdateOption(idx, 'label', e.target.value.toUpperCase())
                  }
                  className="w-full px-2.5 py-1.5 text-xs text-center font-bold border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 uppercase font-mono"
                />
              </div>

              {/* Texto de la opción */}
              <div className="flex-1 min-w-0">
                <input
                  type="text"
                  required
                  disabled={disabled}
                  placeholder={`Enunciado de la opción ${opt.label}...`}
                  value={opt.option_text}
                  onChange={(e) => handleUpdateOption(idx, 'option_text', e.target.value)}
                  className="w-full px-3 py-1.5 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              {/* Orden y Eliminar */}
              <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                <span className="text-[11px] text-slate-400 font-mono">#{idx + 1}</span>
                {options.length > 2 && (
                  <button
                    type="button"
                    disabled={disabled}
                    onClick={() => handleRemoveOption(idx)}
                    title="Eliminar opción"
                    className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
