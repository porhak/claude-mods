import type { Session } from '../types'

const ID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/

/** The session id a transcript's file name holds, or undefined for another file. */
export const idOf = (fileName: string): string | undefined => {
  const id = fileName.endsWith('.jsonl') ? fileName.slice(0, -6) : ''
  return ID.test(id) ? id : undefined
}

export const splitPath = (path: string): { dir: string; name: string } => {
  const at = Math.max(path.lastIndexOf('/'), path.lastIndexOf('\\'))
  return { dir: path.slice(0, at), name: path.slice(at + 1) }
}

const oneLine = (value: unknown): string =>
  typeof value === 'string'
    ? value.replace(/[\u0000-\u001f\u007f-\u009f\s]+/g, ' ').trim()
    : ''

type Row = Record<string, unknown>

/** The rows of a piece of a transcript; lines the piece cuts are skipped. */
const rowsOf = (text: string): Row[] =>
  text.split('\n').flatMap(line => {
    if (!line.startsWith('{')) return []
    try {
      return [JSON.parse(line) as Row]
    } catch {
      return []
    }
  })

/** What a person typed in a `user` row; empty for tool results and engine text. */
const typedText = (row: Row): string => {
  if (row.type !== 'user' || row.isMeta === true || row.isSidechain === true) return ''
  const content = (row.message as Row | undefined)?.content
  const text = Array.isArray(content)
    ? content.find((part: Row) => part?.type === 'text')?.text
    : content
  const line = oneLine(text)
  return line.startsWith('<') ? '' : line
}

/** The folder name Claude Code files a project's sessions under. */
const folderOf = (cwd: string) => cwd.replace(/[^a-zA-Z0-9]/g, '-')

/**
 * Reads a session from the start and the end of its transcript; undefined when
 * nothing was ever asked in it. The end repeats the title and the last prompt.
 */
export const parseSession = (
  head: string,
  tail: string,
  folder: string,
): Pick<Session, 'title' | 'lastPrompt' | 'cwd'> & { usedAt?: number } | undefined => {
  let custom = ''
  let ai = ''
  let last = ''
  let first = ''
  let cwd = ''
  let usedAt: number | undefined

  for (const row of [...rowsOf(head), ...rowsOf(tail)]) {
    if (row.type === 'custom-title') custom = oneLine(row.customTitle)
    if (row.type === 'ai-title') ai = oneLine(row.aiTitle) || ai
    if (row.type === 'last-prompt') last = oneLine(row.lastPrompt) || last
    const typed = typedText(row)
    first ||= typed
    if (typeof row.cwd === 'string' && (cwd === '' || folderOf(cwd) !== folder)) cwd = row.cwd
    if ((row.type === 'user' || row.type === 'assistant') && typeof row.timestamp === 'string') {
      const at = Date.parse(row.timestamp)
      if (!Number.isNaN(at)) usedAt = at
    }
  }

  const lastPrompt = last || first
  if (lastPrompt === '') return undefined
  return { title: custom || ai || first || lastPrompt, lastPrompt, cwd, usedAt }
}

export const filterSessions = (sessions: readonly Session[], query: string): Session[] => {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean)
  return sessions.filter(one => {
    const text = `${one.title} ${one.lastPrompt}`.toLowerCase()
    return words.every(word => text.includes(word))
  })
}

export const ageOf = (usedAt: number, now: number): string => {
  const minutes = Math.floor(Math.max(0, now - usedAt) / 60_000)
  if (minutes < 1) return 'just now'
  if (minutes < 60) return `${minutes}m ago`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours}h ago`
  const days = Math.floor(hours / 24)
  if (days < 30) return `${days}d ago`
  return days < 365 ? `${Math.floor(days / 30)}mo ago` : `${Math.floor(days / 365)}y ago`
}

/** The line that resumes a session from a new terminal: PowerShell's on Windows. */
export const resumeCommand = (id: string, cwd: string): string => {
  const isWindows = /^([a-zA-Z]:|\\\\)/.test(cwd)
  const quoted = cwd.replace(/'/g, isWindows ? "''" : "'\\''")
  return `cd '${quoted}'${isWindows ? ';' : ' &&'} claude --resume ${id}`
}
