import React, { useMemo } from 'react'
import { Layers } from 'lucide-react'
import type {
  AssessmentComponent,
  Competency,
  PreparationProfile,
  Topic,
} from '../../academic/types/academic.types'
import type { QuestionScopeType } from '../types/questions.types'

interface ProfileSelection {
  preparation_profile_id: number
  assessment_component_id?: number | null
}

interface QuestionCurricularEditorProps {
  competencyId: number | ''
  onCompetencyChange: (id: number | '') => void
  topicId: number | ''
  onTopicChange: (id: number | '') => void
  scopeType: QuestionScopeType
  onScopeTypeChange: (scope: QuestionScopeType) => void
  difficulty: string
  onDifficultyChange: (diff: string) => void
  selectedProfiles: ProfileSelection[]
  onProfilesChange: (profiles: ProfileSelection[]) => void

  competencies: Competency[]
  topics: Topic[]
  profiles: PreparationProfile[]
  components: AssessmentComponent[]

  disabled?: boolean
  errorTopic?: string
  errorProfiles?: string
}

export const QuestionCurricularEditor: React.FC<QuestionCurricularEditorProps> = ({
  competencyId,
  onCompetencyChange,
  topicId,
  onTopicChange,
  scopeType,
  onScopeTypeChange,
  difficulty,
  onDifficultyChange,
  selectedProfiles,
  onProfilesChange,
  competencies,
  topics,
  profiles,
  components,
  disabled = false,
  errorTopic,
  errorProfiles,
}) => {
  // Temas filtrados en cascada por la competencia seleccionada
  const availableTopics = useMemo(() => {
    if (!competencyId) return []
    return topics.filter((t) => t.competency_id === Number(competencyId) && t.is_active)
  }, [topics, competencyId])

  const handleToggleProfile = (profileId: number) => {
    const exists = selectedProfiles.some((p) => p.preparation_profile_id === profileId)
    if (exists) {
      onProfilesChange(selectedProfiles.filter((p) => p.preparation_profile_id !== profileId))
    } else {
      onProfilesChange([
        ...selectedProfiles,
        { preparation_profile_id: profileId, assessment_component_id: null },
      ])
    }
  }

  const handleComponentChange = (profileId: number, componentId: number | null) => {
    const updated = selectedProfiles.map((p) =>
      p.preparation_profile_id === profileId
        ? { ...p, assessment_component_id: componentId }
        : p
    )
    onProfilesChange(updated)
  }

  return (
    <div className="space-y-4">
      {/* Competencia y Tema en cascada */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
            Competencia Curricular *
          </label>
          <select
            required
            disabled={disabled}
            value={competencyId}
            onChange={(e) => {
              const newCompId = e.target.value ? Number(e.target.value) : ''
              onCompetencyChange(newCompId)
              onTopicChange('') // Reset tema al cambiar competencia
            }}
            className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 font-medium"
          >
            <option value="">Selecciona una competencia...</option>
            {competencies.map((comp) => (
              <option key={comp.id} value={comp.id}>
                [{comp.code}] {comp.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1 flex items-center justify-between">
            <span>Tema Curricular *</span>
            {competencyId && (
              <span className="text-[10px] text-slate-400 font-normal">
                {availableTopics.length} temas disponibles
              </span>
            )}
          </label>
          <select
            required
            disabled={disabled || !competencyId}
            value={topicId}
            onChange={(e) => onTopicChange(e.target.value ? Number(e.target.value) : '')}
            className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 font-medium disabled:bg-slate-100"
          >
            <option value="">
              {!competencyId ? 'Primero selecciona una competencia' : 'Selecciona un tema...'}
            </option>
            {availableTopics.map((top) => (
              <option key={top.id} value={top.id}>
                [Nivel {top.depth} - {top.code}] {top.name}
              </option>
            ))}
          </select>
          {errorTopic && <p className="text-xs text-red-600 mt-1">{errorTopic}</p>}
        </div>
      </div>

      {/* Alcance y Dificultad */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
            Alcance Curricular (Scope) *
          </label>
          <select
            disabled={disabled}
            value={scopeType}
            onChange={(e) => onScopeTypeChange(e.target.value as QuestionScopeType)}
            className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
          >
            <option value="common">Común (Transversal a todos los aspirantes)</option>
            <option value="specific">Específico (Exclusivo de perfiles docentes seleccionados)</option>
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
            Nivel de Dificultad
          </label>
          <select
            disabled={disabled}
            value={difficulty}
            onChange={(e) => onDifficultyChange(e.target.value)}
            className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
          >
            <option value="">Sin clasificar</option>
            <option value="baja">Baja</option>
            <option value="media">Media</option>
            <option value="alta">Alta</option>
          </select>
        </div>
      </div>

      {/* Vinculación con Perfiles de Preparación */}
      <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-3">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
              <Layers className="w-4 h-4 text-indigo-600" />
              <span>Perfiles de Preparación Vinculados ({selectedProfiles.length})</span>
            </h4>
            <p className="text-xs text-slate-500 mt-0.5">
              {scopeType === 'specific'
                ? 'Obligatorio: Selecciona al menos un perfil. La competencia y el tema deben estar incluidos en el plan curricular del perfil.'
                : 'Opcional para preguntas de alcance común.'}
            </p>
          </div>
        </div>

        {errorProfiles && <p className="text-xs text-red-600 font-semibold">{errorProfiles}</p>}

        <div className="space-y-2 max-h-52 overflow-y-auto pr-1">
          {profiles.map((p) => {
            const currentSelection = selectedProfiles.find(
              (sp) => sp.preparation_profile_id === p.id
            )
            const isChecked = Boolean(currentSelection)

            return (
              <div
                key={p.id}
                className={`p-2.5 rounded-lg border text-xs transition flex flex-col sm:flex-row sm:items-center justify-between gap-2 ${
                  isChecked
                    ? 'border-indigo-300 bg-indigo-50/70'
                    : 'border-slate-200 bg-white hover:bg-slate-50'
                }`}
              >
                <label className="flex items-center gap-2 cursor-pointer flex-1 min-w-0">
                  <input
                    type="checkbox"
                    disabled={disabled}
                    checked={isChecked}
                    onChange={() => handleToggleProfile(p.id)}
                    className="h-3.5 w-3.5 rounded text-indigo-600 border-slate-300 focus:ring-indigo-500 shrink-0"
                  />
                  <div className="min-w-0">
                    <span className="font-semibold text-slate-800">
                      [{p.code}] {p.name}
                    </span>
                    <span className="text-slate-500 text-[10px] ml-2 font-mono">
                      {p.knowledge_area}
                    </span>
                  </div>
                </label>

                {isChecked && (
                  <div className="flex items-center gap-1.5 shrink-0 self-end sm:self-center">
                    <span className="text-[10px] text-slate-500 font-medium">Componente:</span>
                    <select
                      disabled={disabled}
                      value={currentSelection?.assessment_component_id || ''}
                      onChange={(e) =>
                        handleComponentChange(
                          p.id,
                          e.target.value ? Number(e.target.value) : null
                        )
                      }
                      className="px-2 py-1 text-[11px] border border-slate-300 rounded bg-white focus:ring-1 focus:ring-indigo-500"
                    >
                      <option value="">Sin componente específico</option>
                      {components.map((comp) => (
                        <option key={comp.id} value={comp.id}>
                          {comp.name}
                        </option>
                      ))}
                    </select>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
