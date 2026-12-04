import React from 'react'
import {
  GitBranch,
  CheckCircle2,
  XCircle,
  HelpCircle,
  Layers,
  Landmark,
  BookMarked,
  Calendar,
  FolderTree,
} from 'lucide-react'
import type { Question } from '../types/questions.types'

interface QuestionDetailModalProps {
  isOpen: boolean
  onClose: () => void
  question: Question | null
}

export const QuestionDetailModal: React.FC<QuestionDetailModalProps> = ({
  isOpen,
  onClose,
  question,
}) => {
  if (!isOpen || !question) return null

  const getDifficultyBadge = (diff?: string | null) => {
    switch (diff?.toLowerCase()) {
      case 'baja':
        return (
          <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800 border border-emerald-200">
            Dificultad Baja
          </span>
        )
      case 'media':
        return (
          <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-sky-100 text-sky-800 border border-sky-200">
            Dificultad Media
          </span>
        )
      case 'alta':
        return (
          <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-100 text-amber-800 border border-amber-200">
            Dificultad Alta
          </span>
        )
      default:
        return (
          <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-100 text-slate-700">
            {diff || 'Sin dificultad'}
          </span>
        )
    }
  }

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/50 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6">
      <div className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[92vh] flex flex-col overflow-hidden border border-slate-200">
        {/* Cabecera */}
        <div className="p-6 border-b border-slate-200 bg-slate-50/70 shrink-0">
          <div className="flex items-start justify-between gap-4">
            <div className="space-y-2 flex-1 min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-xs px-2 py-0.5 rounded bg-slate-200 text-slate-800 font-bold">
                  ID #{question.id}
                </span>

                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-indigo-100 text-indigo-800 border border-indigo-200">
                  <GitBranch className="w-3 h-3" />
                  Versión {question.version}
                </span>

                <span
                  className={`px-2.5 py-0.5 rounded-full text-xs font-semibold border ${
                    question.scope_type === 'common'
                      ? 'bg-slate-100 text-slate-700 border-slate-200'
                      : 'bg-purple-100 text-purple-800 border-purple-200'
                  }`}
                >
                  {question.scope_type === 'common' ? 'Alcance Común' : 'Alcance Específico'}
                </span>

                {getDifficultyBadge(question.difficulty)}

                {question.is_active ? (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Activa
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-100 text-slate-600">
                    <XCircle className="w-3.5 h-3.5" /> Inactiva
                  </span>
                )}
              </div>

              <div className="flex items-center gap-2 text-xs text-slate-500 pt-1">
                <FolderTree className="w-4 h-4 text-indigo-500 shrink-0" />
                <span className="font-semibold text-slate-700">
                  [{question.competency?.code}] {question.competency?.name}
                </span>
                <span>/</span>
                <span>
                  [{question.topic?.code}] {question.topic?.name}
                </span>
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
        </div>

        {/* Cuerpo scrolleable */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Enunciado */}
          <div className="space-y-2">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">
              Enunciado de la Pregunta
            </h3>
            <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 text-base font-medium text-slate-900 leading-relaxed whitespace-pre-wrap">
              {question.statement}
            </div>
          </div>

          {/* Opciones de Respuesta */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center justify-between">
              <span>Opciones de Respuesta ({question.options?.length || 0})</span>
              <span className="text-emerald-700 font-semibold normal-case text-xs flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" /> 1 clave correcta
              </span>
            </h3>

            <div className="space-y-2.5">
              {(question.options ?? []).map((opt) => (
                <div
                  key={opt.id || opt.label}
                  className={`p-3.5 rounded-xl border transition flex items-start gap-3.5 ${
                    opt.is_correct
                      ? 'border-emerald-300 bg-emerald-50/70 shadow-xs'
                      : 'border-slate-200 bg-white'
                  }`}
                >
                  <div
                    className={`w-7 h-7 rounded-lg font-mono text-xs font-bold flex items-center justify-center shrink-0 ${
                      opt.is_correct
                        ? 'bg-emerald-600 text-white'
                        : 'bg-slate-100 text-slate-700'
                    }`}
                  >
                    {opt.label}
                  </div>

                  <div className="flex-1 min-w-0 pt-0.5">
                    <p
                      className={`text-sm leading-snug ${
                        opt.is_correct ? 'font-bold text-slate-900' : 'text-slate-700'
                      }`}
                    >
                      {opt.option_text}
                    </p>
                  </div>

                  {opt.is_correct && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-bold bg-emerald-200 text-emerald-900 shrink-0">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Respuesta Correcta
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Explicación / Retroalimentación */}
          {question.explanation && (
            <div className="space-y-2">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                <HelpCircle className="w-4 h-4 text-indigo-500" />
                <span>Justificación Pedagógica</span>
              </h3>
              <div className="p-4 bg-indigo-50/50 border border-indigo-100 rounded-xl text-sm text-slate-700 leading-relaxed whitespace-pre-wrap">
                {question.explanation}
              </div>
            </div>
          )}

          {/* Perfiles de Preparación Vinculados */}
          <div className="space-y-2">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
              <Layers className="w-4 h-4 text-indigo-500" />
              <span>Perfiles de Preparación Asignados ({question.preparation_profiles?.length || 0})</span>
            </h3>

            {question.preparation_profiles && question.preparation_profiles.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {question.preparation_profiles.map((pp, idx) => (
                  <div
                    key={idx}
                    className="p-3 bg-white border border-slate-200 rounded-xl text-xs space-y-1"
                  >
                    <p className="font-bold text-slate-800">
                      [{pp.preparation_profile?.code || `#${pp.preparation_profile_id}`}] {pp.preparation_profile?.name || 'Perfil'}
                    </p>
                    {pp.assessment_component && (
                      <p className="text-[11px] text-slate-500">
                        Componente: <span className="font-semibold text-slate-700">{pp.assessment_component.name}</span>
                      </p>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-400 italic">
                Aplica de forma transversal (Común a todos los perfiles).
              </p>
            )}
          </div>

          {/* Contextos y Fuentes */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Contextos */}
            <div className="space-y-2">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                <Landmark className="w-4 h-4 text-indigo-500" />
                <span>Contextos de Convocatoria ({question.contexts?.length || 0})</span>
              </h3>

              {question.contexts && question.contexts.length > 0 ? (
                <div className="space-y-2">
                  {question.contexts.map((ctx, idx) => (
                    <div key={idx} className="p-3 bg-white border border-slate-200 rounded-xl text-xs space-y-1">
                      <p className="font-bold text-slate-800">
                        {ctx.selection_process?.name || `Convocatoria #${ctx.selection_process_id}`}
                      </p>
                      {ctx.teaching_position && (
                        <p className="text-[11px] text-slate-500">
                          Empleo: {ctx.teaching_position.opec_code} - {ctx.teaching_position.title}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-slate-400 italic">Sin contextos específicos.</p>
              )}
            </div>

            {/* Fuentes */}
            <div className="space-y-2">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                <BookMarked className="w-4 h-4 text-indigo-500" />
                <span>Fuentes Oficiales ({question.sources?.length || 0})</span>
              </h3>

              {question.sources && question.sources.length > 0 ? (
                <div className="space-y-2">
                  {question.sources.map((src, idx) => (
                    <div key={idx} className="p-3 bg-white border border-slate-200 rounded-xl text-xs space-y-1">
                      <p className="font-bold text-slate-800">
                        {src.official_source?.title || `Fuente #${src.official_source_id}`}
                      </p>
                      <p className="text-[11px] text-slate-500 font-mono">
                        Versión snapshot: {src.source_version_snapshot}
                      </p>
                      {src.reference_excerpt && (
                        <p className="text-[11px] text-slate-600 italic">
                          "{src.reference_excerpt}"
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-slate-400 italic">Sin fuentes oficiales citadas.</p>
              )}
            </div>
          </div>

          <div className="pt-2 text-[11px] text-slate-400 flex items-center gap-2 border-t border-slate-100">
            <Calendar className="w-3.5 h-3.5" />
            <span>
              Creado el {question.created_at ? new Date(question.created_at).toLocaleString() : 'N/A'} · Última actualización: {question.updated_at ? new Date(question.updated_at).toLocaleString() : 'N/A'}
            </span>
          </div>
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
