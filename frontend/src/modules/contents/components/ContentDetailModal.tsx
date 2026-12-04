import React, { useState } from 'react'
import {
  BookOpen,
  Calendar,
  Layers,
  Paperclip,
  CheckCircle2,
  XCircle,
  Code2,
  Copy,
  Check,
  FolderTree,
} from 'lucide-react'
import type { Content } from '../types/contents.types'
import { ContentAttachmentsList } from './ContentAttachmentsList'
import { MarkdownViewer } from './MarkdownViewer'

interface ContentDetailModalProps {
  isOpen: boolean
  onClose: () => void
  content: Content | null
}

export const ContentDetailModal: React.FC<ContentDetailModalProps> = ({
  isOpen,
  onClose,
  content,
}) => {
  const [activeTab, setActiveTab] = useState<'reading' | 'raw' | 'attachments'>('reading')
  const [copied, setCopied] = useState(false)

  if (!isOpen || !content) return null

  const handleCopyRaw = () => {
    navigator.clipboard.writeText(content.body_markdown)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const getTypeBadge = (type: string) => {
    switch (type) {
      case 'official_reference':
        return (
          <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-indigo-100 text-indigo-800 border border-indigo-200">
            Referencia Oficial
          </span>
        )
      case 'study_guide':
        return (
          <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800 border border-emerald-200">
            Guía de Estudio
          </span>
        )
      case 'summary':
        return (
          <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-sky-100 text-sky-800 border border-sky-200">
            Resumen Teórico
          </span>
        )
      case 'example':
        return (
          <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-100 text-amber-800 border border-amber-200">
            Caso Práctico
          </span>
        )
      default:
        return (
          <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-slate-100 text-slate-800 border border-slate-200">
            {type}
          </span>
        )
    }
  }

  const getScopeBadge = (scope: string) => {
    return scope === 'common' ? (
      <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-slate-100 text-slate-700 border border-slate-200">
        Alcance Común
      </span>
    ) : (
      <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-purple-100 text-purple-800 border border-purple-200">
        Alcance Específico
      </span>
    )
  }

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/50 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6">
      <div className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[92vh] flex flex-col overflow-hidden border border-slate-200">
        {/* Encabezado */}
        <div className="p-6 border-b border-slate-200 bg-slate-50/70 shrink-0">
          <div className="flex items-start justify-between gap-4">
            <div className="space-y-2 flex-1 min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                {getTypeBadge(content.content_type)}
                {getScopeBadge(content.scope_type)}
                {content.is_published ? (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800 border border-emerald-200">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Publicado
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-100 text-slate-600 border border-slate-200">
                    <XCircle className="w-3.5 h-3.5" /> Borrador / Oculto
                  </span>
                )}
                <span className="text-xs text-slate-400 font-mono">Orden #{content.display_order}</span>
              </div>

              <h2 className="text-xl font-bold text-slate-900 leading-snug">{content.title}</h2>

              {content.slug && (
                <p className="text-xs font-mono text-slate-500">
                  Slug: <span className="text-slate-800 font-semibold">{content.slug}</span>
                </p>
              )}
            </div>

            <button
              type="button"
              onClick={onClose}
              className="text-slate-400 hover:text-slate-600 text-2xl font-bold leading-none p-1"
            >
              ×
            </button>
          </div>

          {/* Metadatos curriculares */}
          <div className="mt-4 pt-3 border-t border-slate-200/80 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs text-slate-600">
            <div className="flex items-start gap-1.5">
              <FolderTree className="w-4 h-4 text-indigo-500 shrink-0 mt-0.5" />
              <div>
                <span className="font-semibold text-slate-800 block">Tema Curricular:</span>
                <span>
                  [{content.topic?.code || 'N/A'}] {content.topic?.name || 'Tema asociado'}
                </span>
              </div>
            </div>

            <div className="flex items-start gap-1.5">
              <Layers className="w-4 h-4 text-indigo-500 shrink-0 mt-0.5" />
              <div>
                <span className="font-semibold text-slate-800 block">Perfiles ({content.preparation_profiles?.length || 0}):</span>
                <span className="line-clamp-2">
                  {content.preparation_profiles && content.preparation_profiles.length > 0
                    ? content.preparation_profiles.map((p) => p.name).join(', ')
                    : 'Aplica transversalmente (Común)'}
                </span>
              </div>
            </div>

            <div className="flex items-start gap-1.5">
              <Calendar className="w-4 h-4 text-indigo-500 shrink-0 mt-0.5" />
              <div>
                <span className="font-semibold text-slate-800 block">Actualización:</span>
                <span>{content.updated_at ? new Date(content.updated_at).toLocaleString() : 'N/A'}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Pestañas de contenido */}
        <div className="px-6 border-b border-slate-200 bg-white flex items-center justify-between shrink-0">
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setActiveTab('reading')}
              className={`flex items-center gap-1.5 py-3 text-xs font-semibold border-b-2 transition ${
                activeTab === 'reading'
                  ? 'border-indigo-600 text-indigo-600'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              <BookOpen className="w-4 h-4" />
              <span>Lectura del Contenido</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('raw')}
              className={`flex items-center gap-1.5 py-3 text-xs font-semibold border-b-2 transition ${
                activeTab === 'raw'
                  ? 'border-indigo-600 text-indigo-600'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              <Code2 className="w-4 h-4" />
              <span>Código Markdown Fuente</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('attachments')}
              className={`flex items-center gap-1.5 py-3 text-xs font-semibold border-b-2 transition ${
                activeTab === 'attachments'
                  ? 'border-indigo-600 text-indigo-600'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              <Paperclip className="w-4 h-4" />
              <span>Archivos Adjuntos ({content.attachments?.length || 0})</span>
            </button>
          </div>

          {activeTab === 'raw' && (
            <button
              type="button"
              onClick={handleCopyRaw}
              className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-md transition"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                  <span className="text-emerald-700 font-semibold">Copiado</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copiar Markdown</span>
                </>
              )}
            </button>
          )}
        </div>

        {/* Cuerpo del modal según pestaña */}
        <div className="flex-1 overflow-y-auto p-6 bg-slate-50/40">
          {activeTab === 'reading' && (
            <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-xs max-w-none">
              <MarkdownViewer content={content.body_markdown} />
            </div>
          )}

          {activeTab === 'raw' && (
            <div className="bg-slate-900 text-slate-100 p-5 rounded-xl font-mono text-xs overflow-x-auto border border-slate-800 shadow-inner">
              <pre className="whitespace-pre-wrap leading-relaxed">{content.body_markdown}</pre>
            </div>
          )}

          {activeTab === 'attachments' && (
            <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-xs">
              <ContentAttachmentsList
                attachments={content.attachments ?? []}
                canManage={false}
              />
            </div>
          )}
        </div>

        {/* Pie */}
        <div className="px-6 py-3.5 bg-slate-50 border-t border-slate-200 flex justify-end shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-200/70 rounded-xl transition"
          >
            Cerrar
          </button>
        </div>
      </div>
    </div>
  )
}
