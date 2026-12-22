export type Scope = 'project' | 'all'

export type Session = {
  id: string
  title: string
  lastPrompt: string
  /** When it was last used, milliseconds since the epoch. */
  usedAt: number
  /** The folder it ran in; empty when the file does not say. */
  cwd: string
  isCurrent: boolean
  /** Whether it belongs to the open project, so it can be resumed in place. */
  isHere: boolean
}

export type Listing = {
  scope: Scope
  sessions: Session[]
  /** When the list was read: ages are counted from here. */
  readAt: number
  /** Whether older sessions were left out. */
  isCut: boolean
}

declare module 'claude-code' {
  interface PluginState {
    'session-picker': { listing: Shaped<Listing>; query: string }
  }
}
