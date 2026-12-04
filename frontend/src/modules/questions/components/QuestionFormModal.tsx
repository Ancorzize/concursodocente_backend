import React, { useEffect, useState } from 'react'
import {
  HelpCircle,
  AlertCircle,
  CheckCircle2,
  GitBranch,
  FileQuestion,
  ListOrdered,
  Landmark,
} from 'lucide-react'
import type {
  AssessmentComponent,
  Competency,
  OfficialSource,
  PreparationProfile,
  SelectionProcess,
  TeachingPosition,
  Topic,
} from '../../academic/types/academic.types'
import { questionService } from '../services/questionService'
import type {
  Question,
  QuestionOption,
  QuestionScopeType,
  StoreQuestionInput,
  UpdateQuestionInput,
} from '../types/questions.types'
import {
  QuestionContextsEditor,
  type ContextItemInput,
  type SourceItemInput,
} from './QuestionContextsEditor'
import { QuestionCurricularEditor } from './QuestionCurricularEditor'
import { QuestionOptionsEditor } from './QuestionOptionsEditor'

interface QuestionFormModalProps {
  isOpen: boolean
  onClose: () => void
  question: Question | null

  competencies: Competency[]
  topics: Topic[]
  profiles: PreparationProfile[]
  components: AssessmentComponent[]
  selectionProcesses: SelectionProcess[]
  teachingPositions: TeachingPosition[]
  officialSources: OfficialSource[]

  onSaved: () => void
}

type TabType = 'curricular' | 'statement_options' | 'contexts'

export const QuestionFormModal: React.FC<QuestionFormModalProps> = ({
  isOpen,
  onClose,
  question,
  competencies,
  topics,
  profiles,
  components,
  selectionProcesses,
  teachingPositions,
  officialSources,
  onSaved,
}) => {
  const isEditing = Boolean(question)
  const [activeTab, setActiveTab] = useState<TabType>('statement_options')

  // Datos curriculares
  const [competencyId, setCompetencyId] = useState<number | ''>('')
  const [topicId, setTopicId] = useState<number | ''>('')
  const [scopeType, setScopeType] = useState<QuestionScopeType>('common')
  const [difficulty, setDifficulty] = useState('')
  const [selectedProfiles, setSelectedProfiles] = useState<
    Array<{ preparation_profile_id: number; assessment_component_id?: number | null }>
  >([])

  // Enunciado, retroalimentación y estado
  const [statement, setStatement] = useState('')
  const [explanation, setExplanation] = useState('')
  const [isActive, setIsActive] = useState(true)

  // Opciones
  const [options, setOptions] = useState<QuestionOption[]>([
    { label: 'A', option_text: '', is_correct: true, display_order: 1, is_active: true },
    { label: 'B', option_text: '', is_correct: false, display_order: 2, is_active: true },
    { label: 'C', option_text: '', is_correct: false, display_order: 3, is_active: true },
    { label: 'D', option_text: '', is_correct: false, display_order: 4, is_active: true },
  ])

  // Contextos y Fuentes
  const [contexts, setContexts] = useState<ContextItemInput[]>([])
  const [sources, setSources] = useState<SourceItemInput[]>([])

  // Estado de acción
  const [submitting, setSubmitting] = useState(false)
  const [errorBanner, setErrorBanner] = useState<string | null>(null)
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({})

  useEffect(() => {
    if (question) {
      setCompetencyId(question.competency_id)
      setTopicId(question.topic_id)
      setScopeType(question.scope_type)
      setDifficulty(question.difficulty || '')
      setStatement(question.statement)
      setExplanation(question.explanation || '')
      setIsActive(question.is_active)

      setSelectedProfiles(
        (question.preparation_profiles ?? []).map((pp) => ({
          preparation_profile_id: pp.preparation_profile_id,
          assessment_component_id: pp.assessment_component_id,
        }))
      )

      if (question.options && question.options.length > 0) {
        setOptions(question.options)
      }

      setContexts(
        (question.contexts ?? []).map((ctx) => ({
          selection_process_id: ctx.selection_process_id,
          teaching_position_id: ctx.teaching_position_id,
          assessment_component_id: ctx.assessment_component_id,
          is_active: ctx.is_active ?? true,
        }))
      )

      setSources(
        (question.sources ?? []).map((src) => ({
          official_source_id: src.official_source_id,
          source_version_snapshot: src.source_version_snapshot,
          reference_excerpt: src.reference_excerpt,
        }))
      )
    } else {
      const firstComp = competencies[0]
      const firstTopic = topics.find((t) => t.competency_id === firstComp?.id)

      setCompetencyId(firstComp?.id || '')
      setTopicId(firstTopic?.id || '')
      setScopeType('common')
      setDifficulty('media')
      setStatement('')
      setExplanation('')
      setIsActive(true)
      setSelectedProfiles([])

      setOptions([
        { label: 'A', option_text: '', is_correct: true, display_order: 1, is_active: true },
        { label: 'B', option_text: '', is_correct: false, display_order: 2, is_active: true },
        { label: 'C', option_text: '', is_correct: false, display_order: 3, is_active: true },
        { label: 'D', option_text: '', is_correct: false, display_order: 4, is_active: true },
      ])
      setContexts([])
      setSources([])
    }
    setErrorBanner(null)
    setFieldErrors({})
    setActiveTab('statement_options')
  }, [question, competencies, topics, isOpen])

  if (!isOpen) return null

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setErrorBanner(null)
    setFieldErrors({})

    if (!competencyId) {
      setErrorBanner('Debes seleccionar una competencia.')
      setActiveTab('curricular')
      return
    }

    if (!topicId) {
      setErrorBanner('Debes seleccionar un tema curricular.')
      setActiveTab('curricular')
      return
    }

    if (!statement.trim()) {
      setErrorBanner('El enunciado de la pregunta es obligatorio.')
      setActiveTab('statement_options')
      return
    }

    // Validar opciones
    const correctCount = options.filter((o) => o.is_correct).length
    if (options.length < 2) {
      setErrorBanner('Debes registrar al menos 2 opciones de respuesta.')
      setActiveTab('statement_options')
      return
    }

    if (correctCount !== 1) {
      setErrorBanner(
        'Una pregunta de selección única debe tener exactamente una opción marcada como correcta.'
      )
      setActiveTab('statement_options')
      return
    }

    const emptyOption = options.some((o) => !o.option_text.trim())
    if (emptyOption) {
      setErrorBanner('Todas las opciones de respuesta deben tener un texto válido.')
      setActiveTab('statement_options')
      return
    }

    if (scopeType === 'specific' && selectedProfiles.length === 0) {
      setErrorBanner(
        'Una pregunta de alcance específico debe asociarse al menos a un perfil de preparación.'
      )
      setActiveTab('curricular')
      return
    }

    try {
      setSubmitting(true)

      const payload: StoreQuestionInput = {
        competency_id: Number(competencyId),
        topic_id: Number(topicId),
        scope_type: scopeType,
        statement: statement.trim(),
        explanation: explanation.trim() || null,
        difficulty: difficulty || null,
        is_active: isActive,
        options: options.map((opt, idx) => ({
          label: opt.label.trim().toUpperCase(),
          option_text: opt.option_text.trim(),
          is_correct: opt.is_correct,
          display_order: idx + 1,
        })),
        preparation_profiles: selectedProfiles,
        contexts: contexts.length > 0 ? contexts : undefined,
        sources: sources.length > 0 ? sources : undefined,
      }

      if (isEditing && question) {
        await questionService.updateQuestion(question.id, payload as UpdateQuestionInput)
      } else {
        await questionService.createQuestion(payload)
      }

      onSaved()
      onClose()
    } catch (err: unknown) {
      const e = err as {
        response?: {
          status?: number
          data?: {
            message?: string
            errors?: Record<string, string[]>
          }
        }
        message?: string
      }

      if (e.response?.status === 422 && e.response.data?.errors) {
        setFieldErrors(e.response.data.errors)
        setErrorBanner(
          e.response.data.message ||
            'Corrige los errores curriculares o de validación señalados.'
        )
      } else {
        setErrorBanner(
          e.response?.data?.message ||
            e.message ||
            'Ocurrió un error al guardar la pregunta en el banco.'
        )
      }
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/50 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6">
      <div className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[92vh] flex flex-col overflow-hidden border border-slate-200">
        {/* Cabecera */}
        <div className="px-6 py-4 border-b border-slate-200 bg-slate-50/70 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-indigo-50 text-indigo-600 rounded-lg">
              <FileQuestion className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-lg font-bold text-slate-900">
                  {isEditing ? 'Editar Pregunta del Banco' : 'Nueva Pregunta de Evaluación'}
                </h3>
                {isEditing && question && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold bg-indigo-100 text-indigo-800 border border-indigo-200">
                    <GitBranch className="w-3 h-3" />
                    v{question.version}
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-500">
                Selección múltiple con única respuesta y justificación pedagógica.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 text-2xl font-bold leading-none p-1"
          >
            ×
          </button>
        </div>

        {/* Pestañas de Navegación del Formulario */}
        <div className="px-6 border-b border-slate-200 bg-white flex gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setActiveTab('statement_options')}
            className={`flex items-center gap-1.5 py-3 text-xs font-semibold border-b-2 transition ${
              activeTab === 'statement_options'
                ? 'border-indigo-600 text-indigo-600'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <ListOrdered className="w-4 h-4" />
            <span>Enunciado y Opciones</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('curricular')}
            className={`flex items-center gap-1.5 py-3 text-xs font-semibold border-b-2 transition ${
              activeTab === 'curricular'
                ? 'border-indigo-600 text-indigo-600'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <HelpCircle className="w-4 h-4" />
            <span>Curricular y Perfiles</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('contexts')}
            className={`flex items-center gap-1.5 py-3 text-xs font-semibold border-b-2 transition ${
              activeTab === 'contexts'
                ? 'border-indigo-600 text-indigo-600'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <Landmark className="w-4 h-4" />
            <span>Contextos y Fuentes ({contexts.length + sources.length})</span>
          </button>
        </div>

        {/* Contenido scrolleable */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-6">
          {errorBanner && (
            <div className="p-4 bg-red-50 border-l-4 border-red-500 rounded-lg flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
              <div className="flex-1 text-sm text-red-700">{errorBanner}</div>
              <button
                type="button"
                onClick={() => setErrorBanner(null)}
                className="text-red-400 hover:text-red-600 font-bold"
              >
                ×
              </button>
            </div>
          )}

          {isEditing && question && (
            <div className="p-3 bg-indigo-50/70 border border-indigo-200 rounded-xl text-xs text-indigo-900 flex items-start gap-2.5">
              <GitBranch className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold">Control de Versiones Automático</p>
                <p className="text-slate-600 mt-0.5">
                  Estás editando la versión <strong>v{question.version}</strong>. Al modificar el enunciado, la explicación o las opciones de respuesta, el backend incrementará la versión a <strong>v{question.version + 1}</strong>. Los intentos históricos de los estudiantes preservan la versión exacta presentada.
                </p>
              </div>
            </div>
          )}

          {/* TAB 1: Enunciado y Opciones */}
          {activeTab === 'statement_options' && (
            <div className="space-y-6">
              {/* Enunciado */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                  Enunciado de la Pregunta *
                </label>
                <textarea
                  rows={4}
                  required
                  placeholder="Redacta la situación problema, caso o interrogante a evaluar..."
                  value={statement}
                  onChange={(e) => setStatement(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-xl focus:ring-2 focus:ring-indigo-500 leading-relaxed font-medium"
                />
                {fieldErrors.statement && (
                  <p className="text-xs text-red-600 mt-1">{fieldErrors.statement[0]}</p>
                )}
              </div>

              {/* Editor de Opciones */}
              <QuestionOptionsEditor
                options={options}
                onChange={setOptions}
                disabled={submitting}
                error={fieldErrors.options ? fieldErrors.options[0] : undefined}
              />

              {/* Retroalimentación / Justificación */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                  Explicación Pedagógica / Retroalimentación (Opcional)
                </label>
                <textarea
                  rows={3}
                  placeholder="Justificación de la respuesta correcta o análisis de distractores para el estudiante..."
                  value={explanation}
                  onChange={(e) => setExplanation(e.target.value)}
                  className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-xl focus:ring-2 focus:ring-indigo-500 leading-relaxed"
                />
              </div>

              {/* Estado Activo */}
              <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 flex items-center gap-3">
                <input
                  type="checkbox"
                  id="question_is_active"
                  checked={isActive}
                  onChange={(e) => setIsActive(e.target.checked)}
                  className="h-4 w-4 text-indigo-600 border-slate-300 rounded focus:ring-indigo-500"
                />
                <label htmlFor="question_is_active" className="text-xs text-slate-700 cursor-pointer">
                  <span className="font-bold text-slate-900 block">Pregunta Activa</span>
                  <span className="text-slate-500">
                    Solo las preguntas activas son seleccionables para prácticas libres y simulacros.
                  </span>
                </label>
              </div>
            </div>
          )}

          {/* TAB 2: Curricular y Perfiles */}
          {activeTab === 'curricular' && (
            <QuestionCurricularEditor
              competencyId={competencyId}
              onCompetencyChange={setCompetencyId}
              topicId={topicId}
              onTopicChange={setTopicId}
              scopeType={scopeType}
              onScopeTypeChange={setScopeType}
              difficulty={difficulty}
              onDifficultyChange={setDifficulty}
              selectedProfiles={selectedProfiles}
              onProfilesChange={setSelectedProfiles}
              competencies={competencies}
              topics={topics}
              profiles={profiles}
              components={components}
              disabled={submitting}
              errorTopic={fieldErrors.topic_id ? fieldErrors.topic_id[0] : undefined}
              errorProfiles={
                fieldErrors.preparation_profiles ? fieldErrors.preparation_profiles[0] : undefined
              }
            />
          )}

          {/* TAB 3: Contextos y Fuentes */}
          {activeTab === 'contexts' && (
            <QuestionContextsEditor
              contexts={contexts}
              onContextsChange={setContexts}
              sources={sources}
              onSourcesChange={setSources}
              selectionProcesses={selectionProcesses}
              teachingPositions={teachingPositions}
              assessmentComponents={components}
              officialSources={officialSources}
              disabled={submitting}
            />
          )}
        </form>

        {/* Pie de acciones */}
        <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between shrink-0">
          <div className="text-xs text-slate-500 font-medium">
            {options.filter((o) => o.is_correct).length === 1 ? (
              <span className="text-emerald-600 flex items-center gap-1 font-semibold">
                <CheckCircle2 className="w-4 h-4" /> 1 respuesta correcta marcada
              </span>
            ) : (
              <span className="text-amber-600 flex items-center gap-1 font-semibold">
                <AlertCircle className="w-4 h-4" /> Requiere 1 respuesta correcta
              </span>
            )}
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-200/70 rounded-xl transition"
            >
              Cancelar
            </button>
            <button
              type="button"
              disabled={submitting}
              onClick={handleSubmit}
              className="inline-flex items-center gap-2 px-5 py-2 text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl transition shadow-xs disabled:opacity-50"
            >
              {submitting ? (
                'Guardando...'
              ) : (
                <>
                  <CheckCircle2 className="w-4 h-4" />
                  <span>{isEditing ? 'Guardar Cambios' : 'Crear Pregunta'}</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
