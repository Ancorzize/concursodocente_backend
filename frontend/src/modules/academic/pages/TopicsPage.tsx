import React, { useState, useEffect, useMemo } from 'react'
import {
  FolderTree,
  Plus,
  Search,
  Filter,
  Layers,
  Eye,
  Edit2,
  Move,
  PowerOff,
  AlertCircle,
  Bookmark,
  CheckCircle2,
  XCircle,
} from 'lucide-react'
import { academicService } from '../services/academicService'
import type {
  Topic,
  Competency,
  OfficialSource,
  CreateTopicInput,
  UpdateTopicInput,
  MoveTopicInput,
} from '../types/academic.types'

export const TopicsPage: React.FC = () => {
  const [topics, setTopics] = useState<Topic[]>([])
  const [competencies, setCompetencies] = useState<Competency[]>([])
  const [officialSources, setOfficialSources] = useState<OfficialSource[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [successMessage, setSuccessMessage] = useState<string | null>(null)

  // Filtros
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedCompetencyId, setSelectedCompetencyId] = useState<string>('')
  const [selectedDepth, setSelectedDepth] = useState<string>('')
  const [selectedStatus, setSelectedStatus] = useState<string>('')

  // Modales
  const [isFormModalOpen, setIsFormModalOpen] = useState(false)
  const [isMoveModalOpen, setIsMoveModalOpen] = useState(false)
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false)
  const [isDeactivateConfirmOpen, setIsDeactivateConfirmOpen] = useState(false)

  // Elementos seleccionados
  const [editingTopic, setEditingTopic] = useState<Topic | null>(null)
  const [detailTopic, setDetailTopic] = useState<Topic | null>(null)
  const [movingTopic, setMovingTopic] = useState<Topic | null>(null)
  const [targetTopicForDeactivation, setTargetTopicForDeactivation] = useState<Topic | null>(null)
  const [isActionLoading, setIsActionLoading] = useState(false)

  // Estado del formulario de creación / edición
  const [formData, setFormData] = useState<{
    competency_id: number | ''
    parent_id: number | null
    code: string
    name: string
    description: string
    display_order: number
    official_source_id: number | null
    is_active: boolean
  }>({
    competency_id: '',
    parent_id: null,
    code: '',
    name: '',
    description: '',
    display_order: 0,
    official_source_id: null,
    is_active: true,
  })

  // Estado del modal de movimiento
  const [moveData, setMoveData] = useState<{
    parent_id: number | null
    display_order: number
  }>({
    parent_id: null,
    display_order: 0,
  })

  // Carga inicial
  const loadInitialData = async () => {
    try {
      setLoading(true)
      setError(null)

      const [topicsRes, compRes, sourcesRes] = await Promise.all([
        academicService.getTopics({ per_page: 100 }),
        academicService.getCompetencies({ per_page: 100 }),
        academicService.getOfficialSources({ per_page: 100 }),
      ])

      setTopics(topicsRes.items)
      setCompetencies(compRes.items)
      setOfficialSources(sourcesRes.items)
    } catch (err: unknown) {
      const e = err as { response?: { data?: { message?: string } }; message?: string }
      setError(e.response?.data?.message || e.message || 'Error al cargar los temas y datos curriculares.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadInitialData()
  }, [])

  // Refrescar solo temas con filtros de backend
  const refreshTopics = async () => {
    try {
      setLoading(true)
      const params: {
        competency_id?: number
        depth?: number
        is_active?: boolean
        per_page?: number
      } = { per_page: 100 }

      if (selectedCompetencyId) {
        params.competency_id = Number(selectedCompetencyId)
      }
      if (selectedDepth) {
        params.depth = Number(selectedDepth)
      }
      if (selectedStatus !== '') {
        params.is_active = selectedStatus === 'active'
      }

      const res = await academicService.getTopics(params)
      setTopics(res.items)
    } catch (err: unknown) {
      const e = err as { response?: { data?: { message?: string } }; message?: string }
      setError(e.response?.data?.message || e.message || 'Error al filtrar temas.')
    } finally {
      setLoading(false)
    }
  }

  // Filtrado local por término de búsqueda (código o nombre)
  const filteredTopics = useMemo(() => {
    if (!searchTerm.trim()) return topics
    const term = searchTerm.toLowerCase()
    return topics.filter(
      (t) =>
        t.name.toLowerCase().includes(term) ||
        t.code.toLowerCase().includes(term) ||
        t.competency?.name.toLowerCase().includes(term)
    )
  }, [topics, searchTerm])

  // Opciones de tema padre disponibles para un tema dado (solo profundidad < 3 y misma competencia)
  const availableParentsForCompetency = useMemo(() => {
    const compId = typeof formData.competency_id === 'number' ? formData.competency_id : null
    if (!compId) return []

    return topics.filter((t) => {
      if (t.competency_id !== compId) return false
      // No puede ser padre de sí mismo
      if (editingTopic && t.id === editingTopic.id) return false
      // La profundidad debe ser estrictamente menor a 3 (depth 1 o 2)
      return t.depth < 3
    })
  }, [topics, formData.competency_id, editingTopic])

  // Opciones de padres para el modal de mover
  const availableParentsForMove = useMemo(() => {
    if (!movingTopic) return []
    return topics.filter((t) => {
      if (t.competency_id !== movingTopic.competency_id) return false
      if (t.id === movingTopic.id) return false
      // Máximo nivel permitido es 3; solo puede ser hijo de nivel 1 o nivel 2
      return t.depth < 3
    })
  }, [topics, movingTopic])

  // Acciones de modal
  const handleOpenCreateModal = (presetParent?: Topic) => {
    setEditingTopic(null)
    setFormData({
      competency_id: presetParent ? presetParent.competency_id : competencies[0]?.id || '',
      parent_id: presetParent ? presetParent.id : null,
      code: '',
      name: '',
      description: '',
      display_order: 0,
      official_source_id: null,
      is_active: true,
    })
    setIsFormModalOpen(true)
  }

  const handleOpenEditModal = (topic: Topic) => {
    setEditingTopic(topic)
    setFormData({
      competency_id: topic.competency_id,
      parent_id: topic.parent_id,
      code: topic.code,
      name: topic.name,
      description: topic.description || '',
      display_order: topic.display_order || 0,
      official_source_id: topic.official_source_id,
      is_active: topic.is_active,
    })
    setIsFormModalOpen(true)
  }

  const handleOpenMoveModal = (topic: Topic) => {
    setMovingTopic(topic)
    setMoveData({
      parent_id: topic.parent_id,
      display_order: topic.display_order || 0,
    })
    setIsMoveModalOpen(true)
  }

  const handleOpenDetailModal = async (topic: Topic) => {
    try {
      setIsActionLoading(true)
      const full = await academicService.getTopic(topic.id)
      setDetailTopic(full)
      setIsDetailModalOpen(true)
    } catch {
      setDetailTopic(topic)
      setIsDetailModalOpen(true)
    } finally {
      setIsActionLoading(false)
    }
  }

  const handleOpenDeactivateConfirm = (topic: Topic) => {
    setTargetTopicForDeactivation(topic)
    setIsDeactivateConfirmOpen(true)
  }

  // Guardar creación / edición
  const handleSubmitForm = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!formData.competency_id) {
      setError('Debes seleccionar una competencia.')
      return
    }

    try {
      setIsActionLoading(true)
      setError(null)

      if (editingTopic) {
        const payload: UpdateTopicInput = {
          competency_id: Number(formData.competency_id),
          parent_id: formData.parent_id,
          code: formData.code,
          name: formData.name,
          description: formData.description || null,
          display_order: formData.display_order,
          official_source_id: formData.official_source_id,
          is_active: formData.is_active,
        }
        await academicService.updateTopic(editingTopic.id, payload)
        setSuccessMessage('Tema actualizado exitosamente.')
      } else {
        const payload: CreateTopicInput = {
          competency_id: Number(formData.competency_id),
          parent_id: formData.parent_id,
          code: formData.code,
          name: formData.name,
          description: formData.description || null,
          display_order: formData.display_order,
          official_source_id: formData.official_source_id,
          is_active: formData.is_active,
        }
        await academicService.createTopic(payload)
        setSuccessMessage('Tema curricular creado exitosamente.')
      }

      setIsFormModalOpen(false)
      await loadInitialData()
    } catch (err: unknown) {
      const e = err as { response?: { data?: { message?: string } }; message?: string }
      setError(e.response?.data?.message || e.message || 'Error al guardar el tema.')
    } finally {
      setIsActionLoading(false)
    }
  }

  // Ejecutar movimiento en el árbol
  const handleSubmitMove = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!movingTopic) return

    try {
      setIsActionLoading(true)
      setError(null)

      const payload: MoveTopicInput = {
        parent_id: moveData.parent_id,
        display_order: moveData.display_order,
      }

      await academicService.moveTopic(movingTopic.id, payload)
      setSuccessMessage(`Tema "${movingTopic.name}" reubicado exitosamente en la jerarquía.`)
      setIsMoveModalOpen(false)
      await loadInitialData()
    } catch (err: unknown) {
      const e = err as { response?: { data?: { message?: string } }; message?: string }
      setError(e.response?.data?.message || e.message || 'Error al mover el tema en el árbol.')
    } finally {
      setIsActionLoading(false)
    }
  }

  // Desactivar tema
  const handleConfirmDeactivate = async () => {
    if (!targetTopicForDeactivation) return

    try {
      setIsActionLoading(true)
      setError(null)

      await academicService.deactivateTopic(targetTopicForDeactivation.id)
      setSuccessMessage(`Tema "${targetTopicForDeactivation.name}" desactivado correctamente.`)
      setIsDeactivateConfirmOpen(false)
      await loadInitialData()
    } catch (err: unknown) {
      const e = err as { response?: { data?: { message?: string } }; message?: string }
      setError(e.response?.data?.message || e.message || 'Error al desactivar el tema.')
    } finally {
      setIsActionLoading(false)
    }
  }

  // Estilos de badge según profundidad
  const getDepthBadge = (depth: number) => {
    switch (depth) {
      case 1:
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold bg-blue-100 text-blue-800 border border-blue-200">
            Nivel 1 (Raíz)
          </span>
        )
      case 2:
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800 border border-emerald-200">
            Nivel 2 (Subtema)
          </span>
        )
      case 3:
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold bg-amber-100 text-amber-800 border border-amber-200">
            Nivel 3 (Sub-subtema)
          </span>
        )
      default:
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold bg-gray-100 text-gray-800 border border-gray-200">
            Nivel {depth}
          </span>
        )
    }
  }

  return (
    <div className="space-y-6">
      {/* Encabezado */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
        <div>
          <div className="flex items-center gap-3">
            <div className="p-2 bg-indigo-50 text-indigo-600 rounded-lg">
              <FolderTree className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Gestión de Temas Curriculares</h1>
              <p className="text-sm text-gray-500">
                Administración de la taxonomía y jerarquía de contenidos evaluativos (hasta 3 niveles de profundidad).
              </p>
            </div>
          </div>
        </div>
        <button
          onClick={() => handleOpenCreateModal()}
          className="inline-flex items-center justify-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 shadow-sm transition-colors"
        >
          <Plus className="w-4 h-4" />
          Nuevo Tema Raíz
        </button>
      </div>

      {/* Alertas */}
      {error && (
        <div className="p-4 bg-red-50 border-l-4 border-red-500 rounded-md flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
          <div className="flex-1 text-sm text-red-700">{error}</div>
          <button onClick={() => setError(null)} className="text-red-400 hover:text-red-600 font-bold">
            ×
          </button>
        </div>
      )}

      {successMessage && (
        <div className="p-4 bg-emerald-50 border-l-4 border-emerald-500 rounded-md flex items-start gap-3">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
          <div className="flex-1 text-sm text-emerald-700">{successMessage}</div>
          <button onClick={() => setSuccessMessage(null)} className="text-emerald-400 hover:text-emerald-600 font-bold">
            ×
          </button>
        </div>
      )}

      {/* Filtros */}
      <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="relative">
            <Search className="w-4 h-4 text-gray-400 absolute left-3 top-3" />
            <input
              type="text"
              placeholder="Buscar por código, tema o competencia..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
            />
          </div>

          <div>
            <select
              value={selectedCompetencyId}
              onChange={(e) => {
                setSelectedCompetencyId(e.target.value)
              }}
              className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
            >
              <option value="">Todas las competencias</option>
              {competencies.map((comp) => (
                <option key={comp.id} value={comp.id}>
                  {comp.code} - {comp.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <select
              value={selectedDepth}
              onChange={(e) => {
                setSelectedDepth(e.target.value)
              }}
              className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
            >
              <option value="">Todos los niveles</option>
              <option value="1">Nivel 1 (Raíz)</option>
              <option value="2">Nivel 2 (Subtema)</option>
              <option value="3">Nivel 3 (Sub-subtema)</option>
            </select>
          </div>

          <div className="flex gap-2">
            <select
              value={selectedStatus}
              onChange={(e) => {
                setSelectedStatus(e.target.value)
              }}
              className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
            >
              <option value="">Todos los estados</option>
              <option value="active">Activos</option>
              <option value="inactive">Inactivos</option>
            </select>

            <button
              onClick={refreshTopics}
              title="Aplicar filtros"
              className="px-3 py-2 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg flex items-center gap-1 transition-colors"
            >
              <Filter className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Listado jerárquico */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-gray-500">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600 mx-auto mb-2"></div>
            Cargando árbol de temas curriculares...
          </div>
        ) : filteredTopics.length === 0 ? (
          <div className="p-12 text-center text-gray-400">
            <FolderTree className="w-12 h-12 mx-auto mb-3 opacity-40" />
            <p className="text-base font-semibold text-gray-600">No se encontraron temas</p>
            <p className="text-sm">Ajusta los filtros de búsqueda o registra un nuevo tema raíz.</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-100">
            {filteredTopics.map((topic) => {
              // Sangría visual basada en profundidad
              const depthPadding =
                topic.depth === 1 ? 'pl-6' : topic.depth === 2 ? 'pl-14 border-l-4 border-l-emerald-400' : 'pl-20 border-l-4 border-l-amber-400'

              return (
                <div
                  key={topic.id}
                  className={`p-4 hover:bg-gray-50/80 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${depthPadding}`}
                >
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      <span className="font-mono text-xs px-2 py-0.5 rounded bg-gray-100 text-gray-700 font-bold border border-gray-200">
                        {topic.code}
                      </span>
                      {getDepthBadge(topic.depth)}
                      {topic.competency && (
                        <span className="text-xs px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 font-medium">
                          {topic.competency.name}
                        </span>
                      )}
                      <span className="text-xs text-gray-400">Orden: #{topic.display_order}</span>
                      {topic.is_active ? (
                        <span className="inline-flex items-center gap-1 text-xs text-emerald-600 font-medium">
                          <CheckCircle2 className="w-3.5 h-3.5" /> Activo
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-xs text-gray-400 font-medium">
                          <XCircle className="w-3.5 h-3.5" /> Inactivo
                        </span>
                      )}
                    </div>

                    <div className="flex items-baseline gap-2">
                      {topic.depth > 1 && (
                        <span className="text-gray-400 font-mono text-sm shrink-0">└─</span>
                      )}
                      <h3 className="text-base font-semibold text-gray-900 truncate">{topic.name}</h3>
                    </div>

                    {topic.description && (
                      <p className="text-xs text-gray-500 mt-1 line-clamp-1">
                        {topic.description}
                      </p>
                    )}
                  </div>

                  {/* Acciones */}
                  <div className="flex items-center gap-1 shrink-0 self-end sm:self-center">
                    {/* Botón para agregar subtema rápido si depth < 3 */}
                    {topic.depth < 3 && (
                      <button
                        onClick={() => handleOpenCreateModal(topic)}
                        title={`Crear subtema de nivel ${topic.depth + 1}`}
                        className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 rounded-md transition-colors"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        Subtema
                      </button>
                    )}

                    <button
                      onClick={() => handleOpenDetailModal(topic)}
                      title="Ver detalle"
                      className="p-1.5 text-gray-500 hover:text-indigo-600 hover:bg-indigo-50 rounded-md transition-colors"
                    >
                      <Eye className="w-4 h-4" />
                    </button>

                    <button
                      onClick={() => handleOpenEditModal(topic)}
                      title="Editar tema"
                      className="p-1.5 text-gray-500 hover:text-amber-600 hover:bg-amber-50 rounded-md transition-colors"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>

                    <button
                      onClick={() => handleOpenMoveModal(topic)}
                      title="Mover en el árbol"
                      className="p-1.5 text-gray-500 hover:text-emerald-600 hover:bg-emerald-50 rounded-md transition-colors"
                    >
                      <Move className="w-4 h-4" />
                    </button>

                    {topic.is_active && (
                      <button
                        onClick={() => handleOpenDeactivateConfirm(topic)}
                        title="Desactivar tema"
                        className="p-1.5 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-md transition-colors"
                      >
                        <PowerOff className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>

      {/* ========================================================= */}
      {/* MODAL: CREAR / EDITAR TEMA */}
      {/* ========================================================= */}
      {isFormModalOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-xl w-full overflow-hidden border border-gray-100">
            <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between bg-gray-50/50">
              <h3 className="text-lg font-bold text-gray-900">
                {editingTopic ? 'Editar Tema Curricular' : 'Nuevo Tema Curricular'}
              </h3>
              <button
                onClick={() => setIsFormModalOpen(false)}
                className="text-gray-400 hover:text-gray-600 text-xl font-bold"
              >
                ×
              </button>
            </div>

            <form onSubmit={handleSubmitForm} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1">
                  Competencia Asignada *
                </label>
                <select
                  required
                  value={formData.competency_id}
                  disabled={Boolean(editingTopic)} // La competencia de un tema existente está protegida
                  onChange={(e) => {
                    setFormData({
                      ...formData,
                      competency_id: Number(e.target.value),
                      parent_id: null, // Resetear padre al cambiar competencia
                    })
                  }}
                  className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 disabled:bg-gray-100"
                >
                  <option value="">Selecciona una competencia</option>
                  {competencies.map((comp) => (
                    <option key={comp.id} value={comp.id}>
                      {comp.code} - {comp.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1">
                  Tema Superior (Padre)
                </label>
                <select
                  value={formData.parent_id || ''}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      parent_id: e.target.value ? Number(e.target.value) : null,
                    })
                  }
                  className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                >
                  <option value="">Ninguno (Tema Raíz - Nivel 1)</option>
                  {availableParentsForCompetency.map((p) => (
                    <option key={p.id} value={p.id}>
                      [Nivel {p.depth}] {p.code} - {p.name}
                    </option>
                  ))}
                </select>
                <p className="text-xs text-gray-500 mt-1">
                  Nota: Solo se permiten hasta 3 niveles de profundidad. Temas de nivel 3 no pueden recibir subtemas.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1">
                    Código Identificador *
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={60}
                    placeholder="Ej. PED-01"
                    value={formData.code}
                    onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 font-mono"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1">
                    Orden de Visualización
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={formData.display_order}
                    onChange={(e) => setFormData({ ...formData, display_order: Number(e.target.value) })}
                    className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1">
                  Nombre del Tema *
                </label>
                <input
                  type="text"
                  required
                  maxLength={200}
                  placeholder="Ej. Modelos Pedagógicos y Evaluación Formativa"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1">
                  Descripción / Alcance
                </label>
                <textarea
                  rows={3}
                  placeholder="Detalles sobre los conocimientos evaluados en este tema..."
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1">
                  Fuente Oficial de Referencia
                </label>
                <select
                  value={formData.official_source_id || ''}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      official_source_id: e.target.value ? Number(e.target.value) : null,
                    })
                  }
                  className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                >
                  <option value="">Sin fuente oficial asociada</option>
                  {officialSources.map((source) => (
                    <option key={source.id} value={source.id}>
                      {source.title} ({source.issuing_entity})
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center gap-2 pt-2">
                <input
                  type="checkbox"
                  id="topic_is_active"
                  checked={formData.is_active}
                  onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })}
                  className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
                />
                <label htmlFor="topic_is_active" className="text-sm font-medium text-gray-700">
                  Tema activo en la oferta académica
                </label>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setIsFormModalOpen(false)}
                  className="px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={isActionLoading}
                  className="px-4 py-2 text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-colors disabled:opacity-50"
                >
                  {isActionLoading ? 'Guardando...' : editingTopic ? 'Guardar Cambios' : 'Crear Tema'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* MODAL: MOVER TEMA EN EL ÁRBOL */}
      {/* ========================================================= */}
      {isMoveModalOpen && movingTopic && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-lg w-full overflow-hidden border border-gray-100">
            <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between bg-emerald-50/50">
              <div className="flex items-center gap-2 text-emerald-800">
                <Move className="w-5 h-5 text-emerald-600" />
                <h3 className="text-lg font-bold">Reubicar Tema en la Jerarquía</h3>
              </div>
              <button
                onClick={() => setIsMoveModalOpen(false)}
                className="text-gray-400 hover:text-gray-600 text-xl font-bold"
              >
                ×
              </button>
            </div>

            <form onSubmit={handleSubmitMove} className="p-6 space-y-4">
              <div className="p-3 bg-gray-50 rounded-lg border border-gray-200">
                <p className="text-xs text-gray-500 font-medium">Tema a reubicar:</p>
                <p className="text-sm font-bold text-gray-900 mt-0.5">
                  [{movingTopic.code}] {movingTopic.name}
                </p>
                <div className="flex items-center gap-2 mt-2">
                  {getDepthBadge(movingTopic.depth)}
                  <span className="text-xs text-gray-500">
                    Padre actual: {movingTopic.parent ? movingTopic.parent.name : 'Ninguno (Tema Raíz)'}
                  </span>
                </div>
              </div>

              <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg text-xs text-blue-800 flex items-start gap-2">
                <Layers className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                <div>
                  <strong>Regla de jerarquía:</strong> El sistema admite una profundidad máxima de 3 niveles.
                  Si este tema posee subtemas, moverlo a un nivel inferior podría ser rechazado si se supera el límite.
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1">
                  Nuevo Padre (Tema Superior) *
                </label>
                <select
                  value={moveData.parent_id ?? ''}
                  onChange={(e) =>
                    setMoveData({
                      ...moveData,
                      parent_id: e.target.value ? Number(e.target.value) : null,
                    })
                  }
                  className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500"
                >
                  <option value="">Raíz (Nivel 1 - Sin padre)</option>
                  {availableParentsForMove.map((p) => (
                    <option key={p.id} value={p.id}>
                      [Nivel {p.depth}] {p.code} - {p.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1">
                  Nuevo Orden de Visualización
                </label>
                <input
                  type="number"
                  min={0}
                  value={moveData.display_order}
                  onChange={(e) => setMoveData({ ...moveData, display_order: Number(e.target.value) })}
                  className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setIsMoveModalOpen(false)}
                  className="px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={isActionLoading}
                  className="px-4 py-2 text-sm font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg transition-colors disabled:opacity-50"
                >
                  {isActionLoading ? 'Moviendo...' : 'Confirmar Reubicación'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* MODAL: DETALLE DEL TEMA */}
      {/* ========================================================= */}
      {isDetailModalOpen && detailTopic && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-2xl w-full overflow-hidden border border-gray-100">
            <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between bg-gray-50/50">
              <div className="flex items-center gap-2">
                <Bookmark className="w-5 h-5 text-indigo-600" />
                <h3 className="text-lg font-bold text-gray-900">Detalle del Tema Curricular</h3>
              </div>
              <button
                onClick={() => setIsDetailModalOpen(false)}
                className="text-gray-400 hover:text-gray-600 text-xl font-bold"
              >
                ×
              </button>
            </div>

            <div className="p-6 space-y-4">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-sm px-2.5 py-1 rounded bg-gray-100 text-gray-800 font-bold border border-gray-200">
                  {detailTopic.code}
                </span>
                {getDepthBadge(detailTopic.depth)}
                {detailTopic.is_active ? (
                  <span className="inline-flex items-center gap-1 text-xs text-emerald-600 font-medium">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Activo
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-xs text-gray-400 font-medium">
                    <XCircle className="w-3.5 h-3.5" /> Inactivo
                  </span>
                )}
              </div>

              <h2 className="text-xl font-bold text-gray-900">{detailTopic.name}</h2>

              {detailTopic.description && (
                <div className="p-3 bg-gray-50 rounded-lg text-sm text-gray-700 border border-gray-200">
                  {detailTopic.description}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-gray-500 font-medium block">Competencia:</span>
                  <span className="font-semibold text-gray-800">
                    {detailTopic.competency?.name || 'No cargada'} ({detailTopic.competency?.code})
                  </span>
                </div>

                <div>
                  <span className="text-gray-500 font-medium block">Tema Padre:</span>
                  <span className="font-semibold text-gray-800">
                    {detailTopic.parent ? `[${detailTopic.parent.code}] ${detailTopic.parent.name}` : 'Ninguno (Tema Raíz)'}
                  </span>
                </div>

                <div>
                  <span className="text-gray-500 font-medium block">Orden de visualización:</span>
                  <span className="font-semibold text-gray-800">#{detailTopic.display_order}</span>
                </div>

                <div>
                  <span className="text-gray-500 font-medium block">Fuente Oficial:</span>
                  <span className="font-semibold text-gray-800">
                    {detailTopic.official_source?.title || 'Sin fuente asociada'}
                  </span>
                </div>
              </div>

              {/* Subtemas directos */}
              <div className="pt-4 border-t border-gray-100">
                <h4 className="text-xs font-semibold text-gray-700 uppercase tracking-wider mb-2 flex items-center justify-between">
                  <span>Subtemas Directos ({detailTopic.children?.length || 0})</span>
                  {detailTopic.depth < 3 && (
                    <button
                      onClick={() => {
                        setIsDetailModalOpen(false)
                        handleOpenCreateModal(detailTopic)
                      }}
                      className="text-xs text-indigo-600 hover:text-indigo-800 font-semibold inline-flex items-center gap-1"
                    >
                      <Plus className="w-3.5 h-3.5" /> Agregar Subtema
                    </button>
                  )}
                </h4>

                {detailTopic.children && detailTopic.children.length > 0 ? (
                  <div className="divide-y divide-gray-100 border border-gray-200 rounded-lg overflow-hidden">
                    {detailTopic.children.map((child) => (
                      <div key={child.id} className="p-3 bg-gray-50/50 flex items-center justify-between text-sm">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs font-bold text-gray-600 bg-white px-1.5 py-0.5 rounded border border-gray-200">
                            {child.code}
                          </span>
                          <span className="font-medium text-gray-800">{child.name}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs text-gray-400">Orden #{child.display_order}</span>
                          {child.is_active ? (
                            <span className="text-xs text-emerald-600">Activo</span>
                          ) : (
                            <span className="text-xs text-gray-400">Inactivo</span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-gray-400 italic">No tiene subtemas directos registrados.</p>
                )}
              </div>
            </div>

            <div className="px-6 py-4 bg-gray-50 border-t border-gray-100 flex justify-end">
              <button
                onClick={() => setIsDetailModalOpen(false)}
                className="px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-200 rounded-lg transition-colors"
              >
                Cerrar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* MODAL: CONFIRMAR DESACTIVACIÓN */}
      {/* ========================================================= */}
      {isDeactivateConfirmOpen && targetTopicForDeactivation && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-md w-full overflow-hidden border border-gray-100">
            <div className="p-6 text-center space-y-3">
              <div className="w-12 h-12 bg-red-100 text-red-600 rounded-full flex items-center justify-center mx-auto">
                <PowerOff className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-gray-900">¿Desactivar Tema Curricular?</h3>
              <p className="text-sm text-gray-500">
                Estás a punto de desactivar el tema{' '}
                <strong className="text-gray-800">
                  [{targetTopicForDeactivation.code}] {targetTopicForDeactivation.name}
                </strong>
                . El tema y sus dependencias dejarán de estar disponibles para nuevas asignaciones.
              </p>
            </div>

            <div className="px-6 py-4 bg-gray-50 border-t border-gray-100 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setIsDeactivateConfirmOpen(false)}
                className="px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-200 rounded-lg transition-colors"
              >
                Cancelar
              </button>
              <button
                type="button"
                disabled={isActionLoading}
                onClick={handleConfirmDeactivate}
                className="px-4 py-2 text-sm font-semibold text-white bg-red-600 hover:bg-red-700 rounded-lg transition-colors disabled:opacity-50"
              >
                {isActionLoading ? 'Desactivando...' : 'Sí, Desactivar'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
