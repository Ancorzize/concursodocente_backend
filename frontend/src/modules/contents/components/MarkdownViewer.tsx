import React from 'react'

interface MarkdownViewerProps {
  content: string
  className?: string
}

/**
 * Parses inline markdown: bold, italic, inline code, and links.
 * Returns an array of ReactNodes safely without innerHTML.
 */
function parseInline(text: string): React.ReactNode[] {
  const nodes: React.ReactNode[] = []
  // Regex to match code `...`, bold **...**, italic *...*, and links [text](url)
  const regex = /(`[^`]+`|\*\*[^*]+\*\*|\*[^*]+\*|\[[^\]]+\]\([^)]+\))/g

  let lastIndex = 0
  let match: RegExpExecArray | null

  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(text.slice(lastIndex, match.index))
    }

    const token = match[0]
    if (token.startsWith('`') && token.endsWith('`')) {
      nodes.push(
        <code
          key={match.index}
          className="px-1.5 py-0.5 rounded bg-slate-100 text-indigo-700 font-mono text-xs font-semibold border border-slate-200"
        >
          {token.slice(1, -1)}
        </code>
      )
    } else if (token.startsWith('**') && token.endsWith('**')) {
      nodes.push(
        <strong key={match.index} className="font-bold text-slate-900">
          {token.slice(2, -2)}
        </strong>
      )
    } else if (token.startsWith('*') && token.endsWith('*')) {
      nodes.push(
        <em key={match.index} className="italic text-slate-800">
          {token.slice(1, -1)}
        </em>
      )
    } else if (token.startsWith('[') && token.includes('](') && token.endsWith(')')) {
      const closingBracket = token.indexOf('](')
      const label = token.slice(1, closingBracket)
      const url = token.slice(closingBracket + 2, -1)
      nodes.push(
        <a
          key={match.index}
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          className="text-indigo-600 hover:text-indigo-800 underline font-medium"
        >
          {label}
        </a>
      )
    } else {
      nodes.push(token)
    }

    lastIndex = regex.lastIndex
  }

  if (lastIndex < text.length) {
    nodes.push(text.slice(lastIndex))
  }

  return nodes
}

export const MarkdownViewer: React.FC<MarkdownViewerProps> = ({ content, className = '' }) => {
  if (!content || !content.trim()) {
    return (
      <div className={`text-slate-400 italic text-sm py-4 ${className}`}>
        Sin contenido redactado.
      </div>
    )
  }

  const lines = content.split('\n')
  const blocks: React.ReactNode[] = []

  let inCodeBlock = false
  let codeBlockLines: string[] = []
  let codeBlockLang = ''
  let inUnorderedList = false
  let unorderedListItems: React.ReactNode[] = []
  let inOrderedList = false
  let orderedListItems: React.ReactNode[] = []

  const flushUnorderedList = () => {
    if (inUnorderedList && unorderedListItems.length > 0) {
      blocks.push(
        <ul
          key={`ul-${blocks.length}`}
          className="list-disc pl-6 my-2 space-y-1 text-slate-700 text-sm"
        >
          {unorderedListItems}
        </ul>
      )
      unorderedListItems = []
      inUnorderedList = false
    }
  }

  const flushOrderedList = () => {
    if (inOrderedList && orderedListItems.length > 0) {
      blocks.push(
        <ol
          key={`ol-${blocks.length}`}
          className="list-decimal pl-6 my-2 space-y-1 text-slate-700 text-sm"
        >
          {orderedListItems}
        </ol>
      )
      orderedListItems = []
      inOrderedList = false
    }
  }

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]

    // Code blocks ```
    if (line.trim().startsWith('```')) {
      if (inCodeBlock) {
        // End code block
        blocks.push(
          <div
            key={`code-${blocks.length}`}
            className="my-3 rounded-lg overflow-hidden bg-slate-900 text-slate-100 p-4 font-mono text-xs border border-slate-800 shadow-inner"
          >
            {codeBlockLang && (
              <div className="text-[10px] text-slate-400 uppercase tracking-widest pb-2 mb-2 border-b border-slate-800">
                {codeBlockLang}
              </div>
            )}
            <pre className="overflow-x-auto whitespace-pre">
              <code>{codeBlockLines.join('\n')}</code>
            </pre>
          </div>
        )
        codeBlockLines = []
        codeBlockLang = ''
        inCodeBlock = false
      } else {
        // Start code block
        flushUnorderedList()
        flushOrderedList()
        inCodeBlock = true
        codeBlockLang = line.trim().slice(3).trim()
      }
      continue
    }

    if (inCodeBlock) {
      codeBlockLines.push(line)
      continue
    }

    // Blank line
    if (!line.trim()) {
      flushUnorderedList()
      flushOrderedList()
      continue
    }

    // Headings
    if (line.startsWith('# ')) {
      flushUnorderedList()
      flushOrderedList()
      blocks.push(
        <h1
          key={`h1-${i}`}
          className="text-2xl font-bold text-slate-900 mt-5 mb-2 pb-1 border-b border-slate-200"
        >
          {parseInline(line.slice(2))}
        </h1>
      )
      continue
    }
    if (line.startsWith('## ')) {
      flushUnorderedList()
      flushOrderedList()
      blocks.push(
        <h2
          key={`h2-${i}`}
          className="text-xl font-bold text-slate-900 mt-4 mb-2 pb-0.5 border-b border-slate-100"
        >
          {parseInline(line.slice(3))}
        </h2>
      )
      continue
    }
    if (line.startsWith('### ')) {
      flushUnorderedList()
      flushOrderedList()
      blocks.push(
        <h3 key={`h3-${i}`} className="text-lg font-semibold text-slate-900 mt-3 mb-1">
          {parseInline(line.slice(4))}
        </h3>
      )
      continue
    }
    if (line.startsWith('#### ')) {
      flushUnorderedList()
      flushOrderedList()
      blocks.push(
        <h4 key={`h4-${i}`} className="text-base font-semibold text-slate-800 mt-2 mb-1">
          {parseInline(line.slice(5))}
        </h4>
      )
      continue
    }

    // Horizontal Rule
    if (/^(---|___|\*\*\*)$/.test(line.trim())) {
      flushUnorderedList()
      flushOrderedList()
      blocks.push(<hr key={`hr-${i}`} className="my-4 border-slate-200" />)
      continue
    }

    // Blockquote
    if (line.startsWith('> ')) {
      flushUnorderedList()
      flushOrderedList()
      blocks.push(
        <blockquote
          key={`quote-${i}`}
          className="my-2 border-l-4 border-indigo-400 bg-indigo-50/50 px-4 py-2 text-sm text-slate-700 italic rounded-r-md"
        >
          {parseInline(line.slice(2))}
        </blockquote>
      )
      continue
    }

    // Unordered List (- or *)
    if (/^(\s*[-*+]\s+)/.test(line)) {
      flushOrderedList()
      inUnorderedList = true
      const itemText = line.replace(/^\s*[-*+]\s+/, '')
      unorderedListItems.push(<li key={`li-${i}`}>{parseInline(itemText)}</li>)
      continue
    }

    // Ordered List (1. 2.)
    if (/^(\s*\d+\.\s+)/.test(line)) {
      flushUnorderedList()
      inOrderedList = true
      const itemText = line.replace(/^\s*\d+\.\s+/, '')
      orderedListItems.push(<li key={`oli-${i}`}>{parseInline(itemText)}</li>)
      continue
    }

    // Regular Paragraph
    flushUnorderedList()
    flushOrderedList()
    blocks.push(
      <p key={`p-${i}`} className="text-sm text-slate-700 leading-relaxed my-2">
        {parseInline(line)}
      </p>
    )
  }

  // Final flush
  flushUnorderedList()
  flushOrderedList()
  if (inCodeBlock && codeBlockLines.length > 0) {
    blocks.push(
      <div
        key={`code-end`}
        className="my-3 rounded-lg overflow-hidden bg-slate-900 text-slate-100 p-4 font-mono text-xs"
      >
        <pre className="overflow-x-auto whitespace-pre">
          <code>{codeBlockLines.join('\n')}</code>
        </pre>
      </div>
    )
  }

  return <div className={`markdown-body space-y-1 ${className}`}>{blocks}</div>
}
