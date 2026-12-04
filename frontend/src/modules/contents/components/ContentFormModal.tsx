import React, { useEffect, useState } from 'react'
import { AlertCircle, BookOpen, Layers, CheckCircle2, ShieldAlert } from 'lucide-react'
import type {
  OfficialSource,
  PreparationProfile,
  Topic,
} from '../../academic/types/academic.types'
import { contentService } from '../services/contentService'
import type {
  Content,
  ContentScopeType,
  ContentType,
  CreateContentInput,
  UpdateContentInput,
} from '../types/contents.types'
import { MarkdownEditor } from './MarkdownEditor'

interface ContentFormModalProps {
  isOpen: boolean
  onClose: () => void
  content: Content | null
  topics: Topic[]
  profiles: PreparationProfile[]
  officialSources: OfficialSource[]
  onSaved: () => void
}

export const ContentFormModal: React.FC<ContentFormModalProps> = ({
  isOpen,
  onClose,
  content,
  topics,
  profiles,
  officialSources,
  onSaved,
}) => {
  const isEditing = Boolean(content)

  const [topicId, setTopicId] = useState<number | ''>('')
  const [title, setTitle] = useState('')
  const [slug, setSlug] = useState('')
  const [contentType, setContentType] = useState<ContentType>('study_guide')
  const [scopeType, setScopeType] = useState<ContentScopeType>('common')
  const [bodyMarkdown, setBodyMarkdown] = useState('')
  const [officialSourceId, setOfficialSourceId] = useState<number | null>(null)
  const [isPublished, setIsPublished] = useState(false)
  const [displayOrder, setDisplayOrder] = useState(0)
  const [selectedProfileIds, setSelectedProfileIds] = useState<number[]>([])

  const [submitting, setSubmitting] = useState(false)
  const [errorBanner, setErrorBanner] = useState<string | null>(null)
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({})

  useEffect(() => {
    if (content) {
      setTopicId(content.topic_id)
      setTitle(content.title)
      setSlug(content.slug || '')
      setContentType(content.content_type)
      setScopeType(content.scope_type)
      setBodyMarkdown(content.body_markdown)
      setOfficialSourceId(content.official_source_id)
      setIsPublished(content.is_published)
      setDisplayOrder(content.display_order)
      setSelectedProfileIds((content.preparation_profiles ?? []).map((p) => p.id))
    } else {
      setTopicId(topics[0]?.id || '')
      setTitle('')
      setSlug('')
      setContentType('study_guide')
      setScopeType('common')
      setBodyMarkdown(
        '# Introducción\n\nDescribe aquí el material conceptual o teórico para los aspirantes.\n\n## Puntos Clave\n\n- Punto 1\n- Punto 2\n\n> Recuerda citar las directrices oficiales correspondientes.'
      )
      setOfficialSourceId(null)
      setIsPublished(false)
      setDisplayOrder(0)
      setSelectedProfileIds([])
    }
    setErrorBanner(null)
    setFieldErrors({})
  }, [content, topics, isOpen])

  if (!isOpen) return null

  const handleToggleProfile = (pid: number) => {
    setSelectedProfileIds((prev) =>
      prev.includes(pid) ? prev.filter((id) => id !== pid) : [...prev, pid]
    )
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setErrorBanner(null)
    setFieldErrors({})

    if (!topicId) {
      setErrorBanner('Debes seleccionar un tema curricular válido.')
      return
    }

    if (!title.trim()) {
      setErrorBanner('El título del contenido es obligatorio.')
      return
    }

    if (!bodyMarkdown.trim()) {
      setErrorBanner('El contenido en formato Markdown no puede estar vacío.')
      return
    }

    if (scopeType === 'specific' && selectedProfileIds.length === 0) {
      setErrorBanner(
        'Un contenido de alcance específico debe asociarse al menos a un perfil de preparación.'
      )
      return
    }

    try {
      setSubmitting(true)

      if (isEditing && content) {
        const payload: UpdateContentInput = {
          topic_id: Number(topicId),
          title: title.trim(),
          slug: slug.trim() || undefined,
          content_type: contentType,
          scope_type: scopeType,
          body_markdown: bodyMarkdown,
          official_source_id: officialSourceId,
          is_published: isPublished,
          display_order: displayOrder,
          preparation_profile_ids: selectedProfileIds,
        }
        await contentService.updateContent(content.id, payload)
      } else {
        const payload: CreateContentInput = {
          topic_id: Number(topicId),
          title: title.trim(),
          slug: slug.trim() || undefined,
          content_type: contentType,
          scope_type: scopeType,
          body_markdown: bodyMarkdown,
          official_source_id: officialSourceId,
          is_published: isPublished,
          display_order: displayOrder,
          preparation_profile_ids: selectedProfileIds,
        }
        await contentService.createContent(payload)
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
            'Corrige los errores de validación señalados a continuación.'
        )
      } else {
        setErrorBanner(
          e.response?.data?.message ||
            e.message ||
            'Ocurrió un error al guardar el contenido.'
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
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50/70 shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-indigo-50 text-indigo-600 rounded-lg">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-900">
                {isEditing ? 'Editar Contenido Educativo' : 'Nuevo Contenido Educativo'}
              </h3>
              <p className="text-xs text-slate-500">
                Material conceptual y teórico en formato Markdown.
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

        {/* Formulario scrolleable */}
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

          {/* Información Básica */}
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                Título del Contenido *
              </label>
              <input
                type="text"
                required
                maxLength={255}
                placeholder="Ej. Fundamentos de la Evaluación Formativa en el Aula"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 font-medium"
              />
              {fieldErrors.title && (
                <p className="text-xs text-red-600 mt-1">{fieldErrors.title[0]}</p>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                  Slug / Identificador URL
                </label>
                <input
                  type="text"
                  maxLength={255}
                  placeholder="Se genera automáticamente si está vacío"
                  value={slug}
                  onChange={(e) => setSlug(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 font-mono text-slate-700"
                />
                {fieldErrors.slug && (
                  <p className="text-xs text-red-600 mt-1">{fieldErrors.slug[0]}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                  Tipo de Contenido *
                </label>
                <select
                  value={contentType}
                  onChange={(e) => setContentType(e.target.value as ContentType)}
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 font-medium"
                >
                  <option value="study_guide">Guía de Estudio (study_guide)</option>
                  <option value="official_reference">Referencia Oficial (official_reference)</option>
                  <option value="summary">Resumen Teórico (summary)</option>
                  <option value="example">Caso / Ejemplo (example)</option>
                </select>
                {fieldErrors.content_type && (
                  <p className="text-xs text-red-600 mt-1">{fieldErrors.content_type[0]}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                  Alcance (Scope) *
                </label>
                <select
                  value={scopeType}
                  onChange={(e) => setScopeType(e.target.value as ContentScopeType)}
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 font-medium"
                >
                  <option value="common">Común a todos los perfiles (common)</option>
                  <option value="specific">Específico de perfil docente (specific)</option>
                </select>
                {fieldErrors.scope_type && (
                  <p className="text-xs text-red-600 mt-1">{fieldErrors.scope_type[0]}</p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                  Tema Curricular Asignado *
                </label>
                <select
                  required
                  value={topicId}
                  onChange={(e) => setTopicId(Number(e.target.value))}
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                >
                  <option value="">Selecciona un tema...</option>
                  {topics.map((t) => (
                    <option key={t.id} value={t.id}>
                      [{t.code}] {t.name} (Nivel {t.depth} · {t.competency?.name || 'Competencia'})
                    </option>
                  ))}
                </select>
                {fieldErrors.topic_id && (
                  <p className="text-xs text-red-600 mt-1">{fieldErrors.topic_id[0]}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                  Orden de Visualización
                </label>
                <input
                  type="number"
                  min={0}
                  value={displayOrder}
                  onChange={(e) => setDisplayOrder(Number(e.target.value))}
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                Fuente Oficial Asociada (Opcional)
              </label>
              <select
                value={officialSourceId || ''}
                onChange={(e) =>
                  setOfficialSourceId(e.target.value ? Number(e.target.value) : null)
                }
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
              >
                <option value="">Ninguna fuente oficial asociada</option>
                {officialSources.map((source) => (
                  <option key={source.id} value={source.id}>
                    {source.title} ({source.issuing_entity}) - Versión {source.version_label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Asignación de Perfiles de Preparación */}
          <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                  <Layers className="w-4 h-4 text-indigo-600" />
                  <span>Perfiles de Preparación Vinculados ({selectedProfileIds.length})</span>
                </h4>
                <p className="text-xs text-slate-500 mt-0.5">
                  {scopeType === 'specific'
                    ? 'Obligatorio: Selecciona al menos un perfil. Nota: El tema debe formar parte del temario curricular de cada perfil seleccionado.'
                    : 'Opcional para contenidos de alcance común.'}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-44 overflow-y-auto pr-1">
              {profiles.map((p) => {
                const isSelected = selectedProfileIds.includes(p.id)
                return (
                  <label
                    key={p.id}
                    className={`flex items-start gap-2.5 p-2 rounded-lg border text-xs cursor-pointer transition ${
                      isSelected
                        ? 'border-indigo-300 bg-indigo-50/70 text-indigo-900 font-medium'
                        : 'border-slate-200 bg-white hover:bg-slate-50 text-slate-700'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={isSelected}
                      onChange={() => handleToggleProfile(p.id)}
                      className="mt-0.5 h-3.5 w-3.5 rounded text-indigo-600 border-slate-300 focus:ring-indigo-500"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="font-semibold truncate">
                        [{p.code}] {p.name}
                      </p>
                      <p className="text-[10px] text-slate-500 truncate">{p.knowledge_area}</p>
                    </div>
                  </label>
                )
              })}
            </div>
            {fieldErrors.preparation_profile_ids && (
              <p className="text-xs text-red-600 font-semibold flex items-center gap-1">
                <ShieldAlert className="w-3.5 h-3.5" />
                {fieldErrors.preparation_profile_ids[0]}
              </p>
            )}
          </div>

          {/* Editor Markdown */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-2">
              Contenido Teórico en Markdown *
            </label>
            <MarkdownEditor
              value={bodyMarkdown}
              onChange={setBodyMarkdown}
              minHeight="340px"
              placeholder="Redacta el contenido de estudio con encabezados, listas, citas y ejemplos..."
            />
            {fieldErrors.body_markdown && (
              <p className="text-xs text-red-600 mt-1">{fieldErrors.body_markdown[0]}</p>
            )}
          </div>

          {/* Estado de publicación */}
          <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 flex items-center gap-3">
            <input
              type="checkbox"
              id="is_published_checkbox"
              checked={isPublished}
              onChange={(e) => setIsPublished(e.target.checked)}
              className="h-4 w-4 text-indigo-600 border-slate-300 rounded focus:ring-indigo-500"
            />
            <label htmlFor="is_published_checkbox" className="text-xs text-slate-700 cursor-pointer">
              <span className="font-bold text-slate-900 block">
                Publicar contenido inmediatamente
              </span>
              <span className="text-slate-500">
                Los contenidos publicados estarán visibles para los estudiantes inscritos en los perfiles correspondientes.
              </span>
            </label>
          </div>
        </form>

        {/* Pie de acciones */}
        <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 flex items-center justify-end gap-3 shrink-0">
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
                <span>{isEditing ? 'Guardar Cambios' : 'Crear Contenido'}</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  )
}
