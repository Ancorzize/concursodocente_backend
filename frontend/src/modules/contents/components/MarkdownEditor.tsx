import React, { useRef, useState } from 'react'
import {
  Bold,
  Italic,
  Heading1,
  Heading2,
  Heading3,
  Quote,
  Code,
  List,
  ListOrdered,
  Link,
  Eye,
  Edit3,
  Columns,
} from 'lucide-react'
import { MarkdownViewer } from './MarkdownViewer'

interface MarkdownEditorProps {
  value: string
  onChange: (value: string) => void
  placeholder?: string
  minHeight?: string
  disabled?: boolean
}

type EditorMode = 'write' | 'preview' | 'split'

export const MarkdownEditor: React.FC<MarkdownEditorProps> = ({
  value,
  onChange,
  placeholder = 'Escribe el contenido educativo en formato Markdown...',
  minHeight = '320px',
  disabled = false,
}) => {
  const [mode, setMode] = useState<EditorMode>('write')
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  // Inserta sintaxis markdown en la selección actual
  const insertSyntax = (before: string, after: string = '', defaultText: string = '') => {
    const textarea = textareaRef.current
    if (!textarea) return

    const start = textarea.selectionStart
    const end = textarea.selectionEnd
    const selectedText = value.slice(start, end) || defaultText

    const replacement = `${before}${selectedText}${after}`
    const newValue = value.slice(0, start) + replacement + value.slice(end)

    onChange(newValue)

    // Restaurar cursor
    setTimeout(() => {
      textarea.focus()
      const newCursorPos = start + before.length + selectedText.length
      textarea.setSelectionRange(newCursorPos, newCursorPos)
    }, 10)
  }

  const wordCount = value.trim() ? value.trim().split(/\s+/).length : 0
  const charCount = value.length

  return (
    <div className="border border-slate-300 rounded-xl overflow-hidden bg-white shadow-xs focus-within:ring-2 focus-within:ring-indigo-500 focus-within:border-indigo-500 transition">
      {/* Barra superior de herramientas y modos */}
      <div className="flex flex-wrap items-center justify-between gap-2 p-2 border-b border-slate-200 bg-slate-50/80">
        {/* Herramientas de formato */}
        <div className="flex flex-wrap items-center gap-1">
          <button
            type="button"
            disabled={disabled || mode === 'preview'}
            onClick={() => insertSyntax('**', '**', 'texto en negrita')}
            title="Negrita (**texto**)"
            className="p-1.5 text-slate-600 hover:text-indigo-600 hover:bg-slate-200/70 rounded transition disabled:opacity-40"
          >
            <Bold className="w-4 h-4" />
          </button>
          <button
            type="button"
            disabled={disabled || mode === 'preview'}
            onClick={() => insertSyntax('*', '*', 'texto en cursiva')}
            title="Cursiva (*texto*)"
            className="p-1.5 text-slate-600 hover:text-indigo-600 hover:bg-slate-200/70 rounded transition disabled:opacity-40"
          >
            <Italic className="w-4 h-4" />
          </button>

          <span className="h-4 w-px bg-slate-300 mx-1" />

          <button
            type="button"
            disabled={disabled || mode === 'preview'}
            onClick={() => insertSyntax('# ', '', 'Título Principal')}
            title="Encabezado 1 (# Título)"
            className="p-1.5 text-slate-600 hover:text-indigo-600 hover:bg-slate-200/70 rounded transition disabled:opacity-40"
          >
            <Heading1 className="w-4 h-4" />
          </button>
          <button
            type="button"
            disabled={disabled || mode === 'preview'}
            onClick={() => insertSyntax('## ', '', 'Subtítulo')}
            title="Encabezado 2 (## Subtítulo)"
            className="p-1.5 text-slate-600 hover:text-indigo-600 hover:bg-slate-200/70 rounded transition disabled:opacity-40"
          >
            <Heading2 className="w-4 h-4" />
          </button>
          <button
            type="button"
            disabled={disabled || mode === 'preview'}
            onClick={() => insertSyntax('### ', '', 'Sección')}
            title="Encabezado 3 (### Sección)"
            className="p-1.5 text-slate-600 hover:text-indigo-600 hover:bg-slate-200/70 rounded transition disabled:opacity-40"
          >
            <Heading3 className="w-4 h-4" />
          </button>

          <span className="h-4 w-px bg-slate-300 mx-1" />

          <button
            type="button"
            disabled={disabled || mode === 'preview'}
            onClick={() => insertSyntax('> ', '', 'Cita o referencia')}
            title="Cita (> cita)"
            className="p-1.5 text-slate-600 hover:text-indigo-600 hover:bg-slate-200/70 rounded transition disabled:opacity-40"
          >
            <Quote className="w-4 h-4" />
          </button>
          <button
            type="button"
            disabled={disabled || mode === 'preview'}
            onClick={() => insertSyntax('```\n', '\n```', '// Código o ejemplo')}
            title="Bloque de código"
            className="p-1.5 text-slate-600 hover:text-indigo-600 hover:bg-slate-200/70 rounded transition disabled:opacity-40"
          >
            <Code className="w-4 h-4" />
          </button>
          <button
            type="button"
            disabled={disabled || mode === 'preview'}
            onClick={() => insertSyntax('- ', '', 'Elemento de lista')}
            title="Lista con viñetas"
            className="p-1.5 text-slate-600 hover:text-indigo-600 hover:bg-slate-200/70 rounded transition disabled:opacity-40"
          >
            <List className="w-4 h-4" />
          </button>
          <button
            type="button"
            disabled={disabled || mode === 'preview'}
            onClick={() => insertSyntax('1. ', '', 'Primer elemento')}
            title="Lista numerada"
            className="p-1.5 text-slate-600 hover:text-indigo-600 hover:bg-slate-200/70 rounded transition disabled:opacity-40"
          >
            <ListOrdered className="w-4 h-4" />
          </button>
          <button
            type="button"
            disabled={disabled || mode === 'preview'}
            onClick={() => insertSyntax('[', '](https://enlace.com)', 'texto del enlace')}
            title="Insertar enlace"
            className="p-1.5 text-slate-600 hover:text-indigo-600 hover:bg-slate-200/70 rounded transition disabled:opacity-40"
          >
            <Link className="w-4 h-4" />
          </button>
        </div>

        {/* Modos de visualización */}
        <div className="flex items-center gap-1 bg-slate-200/60 p-0.5 rounded-lg text-xs font-medium text-slate-600">
          <button
            type="button"
            onClick={() => setMode('write')}
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md transition ${
              mode === 'write' ? 'bg-white text-indigo-700 shadow-xs font-semibold' : 'hover:text-slate-900'
            }`}
          >
            <Edit3 className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Editor</span>
          </button>
          <button
            type="button"
            onClick={() => setMode('preview')}
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md transition ${
              mode === 'preview' ? 'bg-white text-indigo-700 shadow-xs font-semibold' : 'hover:text-slate-900'
            }`}
          >
            <Eye className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Vista previa</span>
          </button>
          <button
            type="button"
            onClick={() => setMode('split')}
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md transition ${
              mode === 'split' ? 'bg-white text-indigo-700 shadow-xs font-semibold' : 'hover:text-slate-900'
            }`}
          >
            <Columns className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Dividido</span>
          </button>
        </div>
      </div>

      {/* Área de trabajo */}
      <div className="relative">
        {mode === 'write' && (
          <textarea
            ref={textareaRef}
            disabled={disabled}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder={placeholder}
            style={{ minHeight }}
            className="w-full p-4 font-mono text-sm text-slate-800 placeholder-slate-400 focus:outline-hidden resize-y leading-relaxed bg-white"
          />
        )}

        {mode === 'preview' && (
          <div
            style={{ minHeight }}
            className="w-full p-5 bg-slate-50/50 overflow-y-auto max-h-[600px]"
          >
            <MarkdownViewer content={value} />
          </div>
        )}

        {mode === 'split' && (
          <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-slate-200">
            <textarea
              ref={textareaRef}
              disabled={disabled}
              value={value}
              onChange={(e) => onChange(e.target.value)}
              placeholder={placeholder}
              style={{ minHeight }}
              className="w-full p-4 font-mono text-sm text-slate-800 placeholder-slate-400 focus:outline-hidden resize-y leading-relaxed bg-white"
            />
            <div
              style={{ minHeight }}
              className="w-full p-5 bg-slate-50/50 overflow-y-auto max-h-[600px]"
            >
              <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-2">
                Vista Previa en Tiempo Real
              </div>
              <MarkdownViewer content={value} />
            </div>
          </div>
        )}
      </div>

      {/* Barra de estado inferior */}
      <div className="flex items-center justify-between px-3 py-1.5 bg-slate-50 border-t border-slate-200 text-xs text-slate-500">
        <span className="font-medium">Formato Markdown estándar admitido</span>
        <div className="flex items-center gap-3">
          <span>{wordCount} palabras</span>
          <span>{charCount} caracteres</span>
        </div>
      </div>
    </div>
  )
}
