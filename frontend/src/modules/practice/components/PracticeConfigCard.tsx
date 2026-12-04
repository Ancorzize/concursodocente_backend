import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Play,
  Layers,
  BookOpen,
  Gauge,
  HelpCircle,
  AlertCircle,
  Sparkles,
  ArrowRight,
  ListFilter,
} from 'lucide-react'
import type { StudentProfileItem } from '../../../hooks/useStudentProfiles'
import { studentService } from '../../student/services/studentService'
import type {
  StudentCompetencyItem,
  StudentTopicItem,
} from '../../student/types/student.types'
import type { StartPracticeInput } from '../types/practice.types'

interface PracticeConfigCardProps {
  activeProfile: StudentProfileItem | null
  onStartPractice: (config: StartPracticeInput) => Promise<void>
  loading: boolean
  error: string | null
}

const DIFFICULTY_OPTIONS = [
  { value: '', label: 'Cualquier dificultad' },
  { value: 'baja', label: 'Baja' },
  { value: 'media', label: 'Media' },
  { value: 'alta', label: 'Alta' },
]

const LIMIT_OPTIONS = [5, 10, 15, 20, 30, 50]

export const PracticeConfigCard: React.FC<PracticeConfigCardProps> = ({
  activeProfile,
  onStartPractice,
  loading,
  error,
}) => {
  const [competencies, setCompetencies] = useState<StudentCompetencyItem[]>([])
  const [topics, setTopics] = useState<StudentTopicItem[]>([])
  const [catalogsLoading, setCatalogsLoading] = useState(false)

  const [selectedCompetencyId, setSelectedCompetencyId] = useState<string>('')
  const [selectedTopicId, setSelectedTopicId] = useState<string>('')
  const [selectedDifficulty, setSelectedDifficulty] = useState<string>('')
  const [selectedLimit, setSelectedLimit] = useState<number>(10)

  // Cargar catálogo de competencias y temas del perfil activo
  useEffect(() => {
    if (!activeProfile) return

    let isMounted = true
    const loadCatalogs = async () => {
      try {
        setCatalogsLoading(true)
        const [compData, topData] = await Promise.allSettled([
          studentService.getCompetenciesProgress(),
          studentService.getTopicsProgress(),
        ])

        if (!isMounted) return

        if (compData.status === 'fulfilled' && compData.value.competencies) {
          setCompetencies(compData.value.competencies)
        }
        if (topData.status === 'fulfilled' && (topData.value as any)?.topics) {
          setTopics((topData.value as any).topics)
        }
      } catch {
        // En caso de error silencioso al cargar filtros opcionales
      } finally {
        if (isMounted) setCatalogsLoading(false)
      }
    }

    loadCatalogs()
    return () => {
      isMounted = false
    }
  }, [activeProfile])

  // Filtrar temas según la competencia seleccionada
  const filteredTopics = selectedCompetencyId
    ? topics.filter((t) => String(t.competency_id) === selectedCompetencyId)
    : topics

  const handleCompetencyChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const val = e.target.value
    setSelectedCompetencyId(val)
    setSelectedTopicId('')
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!activeProfile || loading) return

    const payload: StartPracticeInput = {
      limit: selectedLimit,
    }

    if (selectedCompetencyId) {
      payload.competency_id = Number(selectedCompetencyId)
    }

    if (selectedTopicId) {
      payload.topic_id = Number(selectedTopicId)
    }

    if (selectedDifficulty) {
      payload.difficulty = selectedDifficulty
    }

    onStartPractice(payload)
  }

  if (!activeProfile) {
    return (
      <div className="bg-amber-50 border border-amber-200 rounded-2xl p-6 text-amber-900 shadow-sm">
        <div className="flex items-start gap-4">
          <div className="p-3 bg-amber-100 rounded-xl text-amber-700 shrink-0">
            <AlertCircle className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-amber-900">
              Perfil de preparación no seleccionado
            </h3>
            <p className="mt-1 text-sm text-amber-800">
              Para iniciar una sesión de práctica libre debes contar con un perfil de preparación
              activo. Selecciona o activa tu perfil para que el generador cargue las preguntas
              apropiadas a tu convocatoria y empleo.
            </p>
            <div className="mt-4">
              <Link
                to="/estudiante/perfil"
                className="inline-flex items-center gap-2 px-4 py-2 bg-amber-700 hover:bg-amber-800 text-white font-medium text-sm rounded-lg transition-colors"
              >
                <span>Configurar Perfil Activo</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
      {/* Cabecera */}
      <div className="bg-gradient-to-r from-indigo-700 to-indigo-900 p-6 text-white">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-white/10 text-indigo-100 text-xs font-semibold rounded-full mb-2">
              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              <span>Entrenamiento Libre</span>
            </div>
            <h2 className="text-xl md:text-2xl font-bold">
              Configura tu Sesión de Práctica
            </h2>
            <p className="text-indigo-200 text-sm mt-1">
              Practica a tu propio ritmo con retroalimentación pedagógica y explicaciones al finalizar.
            </p>
          </div>

          <div className="bg-white/10 backdrop-blur-sm rounded-xl p-3 border border-white/10 max-w-xs text-xs">
            <div className="text-indigo-200 font-medium">Perfil Activo:</div>
            <div className="font-semibold text-white truncate text-sm">
              {activeProfile.name}
            </div>
            <div className="text-indigo-300 text-[11px] truncate">
              {activeProfile.knowledge_area} • {activeProfile.education_level}
            </div>
          </div>
        </div>
      </div>

      {/* Formulario */}
      <form onSubmit={handleSubmit} className="p-6 space-y-6">
        {error && (
          <div className="p-4 bg-red-50 border border-red-200 text-red-700 rounded-xl flex items-start gap-3 text-sm">
            <AlertCircle className="w-5 h-5 shrink-0 mt-0.5 text-red-600" />
            <div>
              <p className="font-semibold">No se pudo iniciar la práctica</p>
              <p className="mt-0.5">{error}</p>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Competencia */}
          <div>
            <label
              htmlFor="competency_select"
              className="block text-sm font-semibold text-slate-700 mb-2 flex items-center gap-2"
            >
              <Layers className="w-4 h-4 text-indigo-600" />
              <span>Competencia (Opcional)</span>
            </label>
            <select
              id="competency_select"
              value={selectedCompetencyId}
              onChange={handleCompetencyChange}
              disabled={catalogsLoading || loading}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors disabled:bg-slate-100 disabled:cursor-not-allowed"
            >
              <option value="">Todas las competencias del perfil</option>
              {competencies.map((comp) => (
                <option key={comp.competency_id} value={comp.competency_id}>
                  {comp.name}
                </option>
              ))}
            </select>
            <p className="mt-1 text-xs text-slate-500">
              Puedes enfocarte en una competencia específica o entrenar con todas.
            </p>
          </div>

          {/* Tema */}
          <div>
            <label
              htmlFor="topic_select"
              className="block text-sm font-semibold text-slate-700 mb-2 flex items-center gap-2"
            >
              <BookOpen className="w-4 h-4 text-indigo-600" />
              <span>Tema Curricular (Opcional)</span>
            </label>
            <select
              id="topic_select"
              value={selectedTopicId}
              onChange={(e) => setSelectedTopicId(e.target.value)}
              disabled={catalogsLoading || loading}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors disabled:bg-slate-100 disabled:cursor-not-allowed"
            >
              <option value="">Todos los temas</option>
              {filteredTopics.map((topic) => (
                <option key={topic.topic_id} value={topic.topic_id}>
                  {topic.name}
                </option>
              ))}
            </select>
            <p className="mt-1 text-xs text-slate-500">
              {selectedCompetencyId
                ? 'Filtrado por la competencia seleccionada.'
                : 'Selecciona una competencia previa para acotar los temas.'}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Dificultad */}
          <div>
            <label
              htmlFor="difficulty_select"
              className="block text-sm font-semibold text-slate-700 mb-2 flex items-center gap-2"
            >
              <Gauge className="w-4 h-4 text-indigo-600" />
              <span>Nivel de Dificultad</span>
            </label>
            <select
              id="difficulty_select"
              value={selectedDifficulty}
              onChange={(e) => setSelectedDifficulty(e.target.value)}
              disabled={loading}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors disabled:bg-slate-100 disabled:cursor-not-allowed"
            >
              {DIFFICULTY_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
            <p className="mt-1 text-xs text-slate-500">
              Ajusta el nivel de exigencia según tu fase de preparación.
            </p>
          </div>

          {/* Cantidad de preguntas */}
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2 flex items-center gap-2">
              <ListFilter className="w-4 h-4 text-indigo-600" />
              <span>Número de Preguntas ({selectedLimit})</span>
            </label>
            <div className="grid grid-cols-6 gap-2">
              {LIMIT_OPTIONS.map((limit) => {
                const isSelected = selectedLimit === limit
                return (
                  <button
                    key={limit}
                    type="button"
                    disabled={loading}
                    onClick={() => setSelectedLimit(limit)}
                    className={`py-2 text-sm font-semibold rounded-xl border transition-all ${
                      isSelected
                        ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                        : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    {limit}
                  </button>
                )
              })}
            </div>
            <p className="mt-1.5 text-xs text-slate-500">
              Límite entre 1 y 50 preguntas según tu disponibilidad de tiempo.
            </p>
          </div>
        </div>

        {/* Resumen y Botón de Inicio */}
        <div className="pt-4 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="text-xs text-slate-500 flex items-center gap-2">
            <HelpCircle className="w-4 h-4 text-slate-400 shrink-0" />
            <span>
              La práctica libre no tiene temporizador límite. Podrás guardar y finalizar cuando desees.
            </span>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-6 py-3 bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 text-white font-semibold rounded-xl shadow-sm transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                <span>Generando práctica...</span>
              </>
            ) : (
              <>
                <Play className="w-4 h-4 fill-current" />
                <span>Comenzar Práctica</span>
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  )
}
