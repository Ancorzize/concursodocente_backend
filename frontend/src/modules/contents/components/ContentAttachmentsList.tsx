import React, { useState } from 'react'
import {
  FileText,
  FileArchive,
  Image,
  Paperclip,
  Upload,
  AlertCircle,
  ShieldCheck,
  Calendar,
  HardDrive,
} from 'lucide-react'
import type { ContentAttachment } from '../types/contents.types'

interface ContentAttachmentsListProps {
  attachments?: ContentAttachment[]
  canManage?: boolean
}

function formatBytes(bytes: number, decimals = 2): string {
  if (bytes === 0) return '0 Bytes'
  const k = 1024
  const dm = decimals < 0 ? 0 : decimals
  const sizes = ['Bytes', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(dm))} ${sizes[i]}`
}

function getFileIcon(mimeType: string) {
  if (mimeType.includes('image')) {
    return <Image className="w-5 h-5 text-indigo-500" />
  }
  if (mimeType.includes('zip') || mimeType.includes('compressed') || mimeType.includes('tar')) {
    return <FileArchive className="w-5 h-5 text-amber-500" />
  }
  return <FileText className="w-5 h-5 text-slate-500" />
}

export const ContentAttachmentsList: React.FC<ContentAttachmentsListProps> = ({
  attachments = [],
  canManage = true,
}) => {
  const [selectedFileNotice, setSelectedFileNotice] = useState<string | null>(null)

  const handleSimulateFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    // Validaciones de tamaño (máx 10MB)
    const maxSizeBytes = 10 * 1024 * 1024
    if (file.size > maxSizeBytes) {
      setSelectedFileNotice(
        `El archivo "${file.name}" supera el límite máximo permitido de 10 MB (${formatBytes(file.size)}).`
      )
      return
    }

    // Explicación de la limitación backend
    setSelectedFileNotice(
      `Archivo seleccionado: "${file.name}" (${formatBytes(file.size)}). Nota: El backend actual persiste la estructura 'content_attachments' en almacenamiento privado seguro, pero aún no expone endpoints REST para carga multipart/form-data. El archivo está validado correctamente para cuando la ruta de carga sea habilitada.`
    )
  }

  return (
    <div className="space-y-4">
      {/* Banner de seguridad y política de almacenamiento privado */}
      <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-700 flex items-start gap-3">
        <ShieldCheck className="w-5 h-5 text-indigo-600 shrink-0 mt-0.5" />
        <div className="space-y-1">
          <p className="font-semibold text-slate-800">
            Custodia y Almacenamiento Privado de Adjuntos
          </p>
          <p className="text-slate-600 leading-relaxed">
            Los anexos educativos se almacenan en disco privado con validación de integridad
            (checksum SHA-256). El backend actual expone la lectura de metadatos de adjuntos
            vinculados.
          </p>
        </div>
      </div>

      {/* Selector de archivo para administradores */}
      {canManage && (
        <div className="border-2 border-dashed border-slate-200 hover:border-indigo-300 rounded-xl p-4 text-center transition bg-slate-50/50">
          <label className="cursor-pointer flex flex-col items-center justify-center gap-2">
            <div className="p-2 bg-indigo-50 text-indigo-600 rounded-full">
              <Upload className="w-5 h-5" />
            </div>
            <div>
              <span className="text-sm font-semibold text-indigo-600 hover:text-indigo-800">
                Seleccionar archivo adjunto
              </span>
              <p className="text-xs text-slate-500 mt-0.5">
                PDF, Word, imágenes o ZIP (Máx. 10 MB)
              </p>
            </div>
            <input
              type="file"
              onChange={handleSimulateFileSelect}
              className="hidden"
              accept=".pdf,.doc,.docx,.zip,.png,.jpg,.jpeg"
            />
          </label>

          {selectedFileNotice && (
            <div className="mt-3 p-3 bg-amber-50 border border-amber-200 rounded-lg text-xs text-amber-800 flex items-start gap-2 text-left">
              <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <div className="flex-1">{selectedFileNotice}</div>
              <button
                type="button"
                onClick={() => setSelectedFileNotice(null)}
                className="text-amber-500 hover:text-amber-800 font-bold"
              >
                ×
              </button>
            </div>
          )}
        </div>
      )}

      {/* Listado de adjuntos registrados */}
      <div>
        <h4 className="text-xs font-semibold text-slate-700 uppercase tracking-wider mb-2 flex items-center gap-1.5">
          <Paperclip className="w-4 h-4 text-slate-500" />
          <span>Archivos Asociados ({attachments.length})</span>
        </h4>

        {attachments.length === 0 ? (
          <div className="p-6 text-center text-slate-400 bg-slate-50/50 rounded-xl border border-slate-200">
            <Paperclip className="w-8 h-8 mx-auto mb-2 opacity-40" />
            <p className="text-sm font-medium text-slate-600">No hay archivos adjuntos</p>
            <p className="text-xs">Este contenido no posee material complementario descargable.</p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100 border border-slate-200 rounded-xl overflow-hidden bg-white">
            {attachments.map((att) => (
              <div
                key={att.id}
                className="p-3 hover:bg-slate-50/80 transition flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-sm"
              >
                <div className="flex items-start gap-3 min-w-0">
                  <div className="p-2 bg-slate-100 rounded-lg shrink-0 mt-0.5">
                    {getFileIcon(att.mime_type)}
                  </div>
                  <div className="min-w-0">
                    <p className="font-semibold text-slate-900 truncate">{att.title}</p>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 mt-0.5 font-mono">
                      <span>{att.file_name}</span>
                      <span>·</span>
                      <span className="flex items-center gap-1">
                        <HardDrive className="w-3 h-3" />
                        {formatBytes(att.size_bytes)}
                      </span>
                      {att.created_at && (
                        <>
                          <span>·</span>
                          <span className="flex items-center gap-1">
                            <Calendar className="w-3 h-3" />
                            {new Date(att.created_at).toLocaleDateString()}
                          </span>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                  <span className="text-[11px] px-2 py-0.5 bg-slate-100 text-slate-600 rounded-full font-medium">
                    Almacenamiento privado
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
