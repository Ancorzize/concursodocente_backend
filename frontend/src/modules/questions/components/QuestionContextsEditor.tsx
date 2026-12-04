import React from 'react'
import { Plus, Trash2, BookMarked, Landmark } from 'lucide-react'
import type {
  AssessmentComponent,
  OfficialSource,
  SelectionProcess,
  TeachingPosition,
} from '../../academic/types/academic.types'

export interface ContextItemInput {
  selection_process_id: number
  teaching_position_id?: number | null
  assessment_component_id?: number | null
  is_active?: boolean
}

export interface SourceItemInput {
  official_source_id: number
  source_version_snapshot: string
  reference_excerpt?: string | null
}

interface QuestionContextsEditorProps {
  contexts: ContextItemInput[]
  onContextsChange: (contexts: ContextItemInput[]) => void
  sources: SourceItemInput[]
  onSourcesChange: (sources: SourceItemInput[]) => void

  selectionProcesses: SelectionProcess[]
  teachingPositions: TeachingPosition[]
  assessmentComponents: AssessmentComponent[]
  officialSources: OfficialSource[]

  disabled?: boolean
}

export const QuestionContextsEditor: React.FC<QuestionContextsEditorProps> = ({
  contexts,
  onContextsChange,
  sources,
  onSourcesChange,
  selectionProcesses,
  teachingPositions,
  assessmentComponents,
  officialSources,
  disabled = false,
}) => {
  // Contextos
  const handleAddContext = () => {
    if (selectionProcesses.length === 0) return
    onContextsChange([
      ...contexts,
      {
        selection_process_id: selectionProcesses[0].id,
        teaching_position_id: null,
        assessment_component_id: null,
        is_active: true,
      },
    ])
  }

  const handleRemoveContext = (idx: number) => {
    onContextsChange(contexts.filter((_, i) => i !== idx))
  }

  const handleUpdateContext = (idx: number, field: keyof ContextItemInput, val: unknown) => {
    const updated = [...contexts]
    updated[idx] = { ...updated[idx], [field]: val }
    onContextsChange(updated)
  }

  // Fuentes Oficiales
  const handleAddSource = () => {
    if (officialSources.length === 0) return
    const firstSource = officialSources[0]
    onSourcesChange([
      ...sources,
      {
        official_source_id: firstSource.id,
        source_version_snapshot: firstSource.version_label || 'v1.0',
        reference_excerpt: '',
      },
    ])
  }

  const handleRemoveSource = (idx: number) => {
    onSourcesChange(sources.filter((_, i) => i !== idx))
  }

  const handleUpdateSource = (idx: number, field: keyof SourceItemInput, val: unknown) => {
    const updated = [...sources]
    updated[idx] = { ...updated[idx], [field]: val }
    onSourcesChange(updated)
  }

  return (
    <div className="space-y-6">
      {/* Contextos de Evaluación / Convocatorias */}
      <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
              <Landmark className="w-4 h-4 text-indigo-600" />
              <span>Contextos de Convocatoria y Empleos ({contexts.length})</span>
            </h4>
            <p className="text-xs text-slate-500 mt-0.5">
              Asocia la pregunta a convocatorias CNSC, empleos OPEC o pruebas específicas.
            </p>
          </div>

          <button
            type="button"
            disabled={disabled || selectionProcesses.length === 0}
            onClick={handleAddContext}
            className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 rounded-lg transition disabled:opacity-40"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Agregar Contexto</span>
          </button>
        </div>

        {contexts.length === 0 ? (
          <p className="text-xs text-slate-400 italic py-2">
            Sin contextos específicos asignados (pregunta disponible de forma transversal).
          </p>
        ) : (
          <div className="space-y-2.5">
            {contexts.map((ctx, idx) => (
              <div
                key={idx}
                className="p-3 bg-white rounded-lg border border-slate-200 grid grid-cols-1 sm:grid-cols-3 gap-2.5 items-center text-xs"
              >
                <div>
                  <label className="block text-[10px] font-semibold text-slate-500 uppercase mb-0.5">
                    Convocatoria *
                  </label>
                  <select
                    disabled={disabled}
                    value={ctx.selection_process_id}
                    onChange={(e) =>
                      handleUpdateContext(idx, 'selection_process_id', Number(e.target.value))
                    }
                    className="w-full px-2 py-1.5 border border-slate-300 rounded text-xs focus:ring-1 focus:ring-indigo-500"
                  >
                    {selectionProcesses.map((proc) => (
                      <option key={proc.id} value={proc.id}>
                        {proc.code} - {proc.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-semibold text-slate-500 uppercase mb-0.5">
                    Empleo / OPEC (Opcional)
                  </label>
                  <select
                    disabled={disabled}
                    value={ctx.teaching_position_id || ''}
                    onChange={(e) =>
                      handleUpdateContext(
                        idx,
                        'teaching_position_id',
                        e.target.value ? Number(e.target.value) : null
                      )
                    }
                    className="w-full px-2 py-1.5 border border-slate-300 rounded text-xs focus:ring-1 focus:ring-indigo-500"
                  >
                    <option value="">Aplica a todos los empleos</option>
                    {teachingPositions.map((pos) => (
                      <option key={pos.id} value={pos.id}>
                        {pos.opec_code} - {pos.title}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex items-center gap-2">
                  <div className="flex-1">
                    <label className="block text-[10px] font-semibold text-slate-500 uppercase mb-0.5">
                      Componente Evaluativo
                    </label>
                    <select
                      disabled={disabled}
                      value={ctx.assessment_component_id || ''}
                      onChange={(e) =>
                        handleUpdateContext(
                          idx,
                          'assessment_component_id',
                          e.target.value ? Number(e.target.value) : null
                        )
                      }
                      className="w-full px-2 py-1.5 border border-slate-300 rounded text-xs focus:ring-1 focus:ring-indigo-500"
                    >
                      <option value="">Sin componente específico</option>
                      {assessmentComponents.map((comp) => (
                        <option key={comp.id} value={comp.id}>
                          {comp.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <button
                    type="button"
                    disabled={disabled}
                    onClick={() => handleRemoveContext(idx)}
                    title="Eliminar contexto"
                    className="p-1.5 text-slate-400 hover:text-red-600 rounded mt-4"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Fuentes Oficiales de Referencia */}
      <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
              <BookMarked className="w-4 h-4 text-indigo-600" />
              <span>Fuentes Oficiales de Soporte ({sources.length})</span>
            </h4>
            <p className="text-xs text-slate-500 mt-0.5">
              Sustento normativo o pedagógico con instantánea de versión.
            </p>
          </div>

          <button
            type="button"
            disabled={disabled || officialSources.length === 0}
            onClick={handleAddSource}
            className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 rounded-lg transition disabled:opacity-40"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Agregar Fuente</span>
          </button>
        </div>

        {sources.length === 0 ? (
          <p className="text-xs text-slate-400 italic py-2">
            Sin fuentes oficiales citadas en esta pregunta.
          </p>
        ) : (
          <div className="space-y-3">
            {sources.map((src, idx) => (
              <div
                key={idx}
                className="p-3 bg-white rounded-lg border border-slate-200 space-y-2 text-xs"
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="flex-1">
                    <label className="block text-[10px] font-semibold text-slate-500 uppercase mb-0.5">
                      Fuente Oficial *
                    </label>
                    <select
                      disabled={disabled}
                      value={src.official_source_id}
                      onChange={(e) => {
                        const sourceId = Number(e.target.value)
                        const found = officialSources.find((s) => s.id === sourceId)
                        handleUpdateSource(idx, 'official_source_id', sourceId)
                        if (found) {
                          handleUpdateSource(
                            idx,
                            'source_version_snapshot',
                            found.version_label || 'v1.0'
                          )
                        }
                      }}
                      className="w-full px-2 py-1.5 border border-slate-300 rounded text-xs focus:ring-1 focus:ring-indigo-500"
                    >
                      {officialSources.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.title} ({s.issuing_entity}) - Versión {s.version_label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="w-28 shrink-0">
                    <label className="block text-[10px] font-semibold text-slate-500 uppercase mb-0.5">
                      Versión *
                    </label>
                    <input
                      type="text"
                      disabled={disabled}
                      value={src.source_version_snapshot}
                      onChange={(e) =>
                        handleUpdateSource(idx, 'source_version_snapshot', e.target.value)
                      }
                      className="w-full px-2 py-1.5 border border-slate-300 rounded text-xs font-mono"
                    />
                  </div>

                  <button
                    type="button"
                    disabled={disabled}
                    onClick={() => handleRemoveSource(idx)}
                    title="Eliminar fuente"
                    className="p-1.5 text-slate-400 hover:text-red-600 rounded mt-4"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                <div>
                  <input
                    type="text"
                    disabled={disabled}
                    placeholder="Extracto o artículo de referencia (ej. Art. 14 Resolución 3842)..."
                    value={src.reference_excerpt || ''}
                    onChange={(e) =>
                      handleUpdateSource(idx, 'reference_excerpt', e.target.value)
                    }
                    className="w-full px-2 py-1 border border-slate-200 rounded text-[11px] text-slate-600 italic"
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
