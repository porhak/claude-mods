import { atom, read, update } from 'claude-code'
import type { EngineInterface, Register } from 'claude-code'

import type { Listing, Scope, Session } from '../types'
import { ageOf, filterSessions, idOf, parseSession, resumeCommand, splitPath } from './sessions'

const PANE = 'session-picker'
const MAX_SESSIONS = 100
const HEAD_BYTES = 64 * 1024
const TAIL_BYTES = 256 * 1024

const EMPTY: Listing = { scope: 'project', sessions: [], readAt: 0, isCut: false }
const listing = atom({ plugin: 'session-picker', key: 'listing' } as const, EMPTY, {
  shape: 'listing-1',
})
const query = atom({ plugin: 'session-picker', key: 'query' } as const, '')

const readListing = async ($: EngineInterface, scope: Scope): Promise<Listing> => {
  const { transcriptPath } = await $.session.info()
  const readAt = await $.clock.now()
  if (!transcriptPath) return { ...EMPTY, scope, readAt }

  const sep = transcriptPath.includes('\\') ? '\\' : '/'
  const here = splitPath(transcriptPath).dir
  const root = splitPath(here).dir
  const currentId = await $.session.id()
  const dirs =
    scope === 'project'
      ? [here]
      : (await $.fs.list(root)).filter(one => one.kind === 'dir').map(one => root + sep + one.name)

  const files = (
    await Promise.all(
      dirs.map(async dir => {
        // A project with no saved session yet has no folder.
        const entries = await $.fs.list(dir).catch(() => [])
        return entries.flatMap(entry => {
          const id = entry.kind === 'file' ? idOf(entry.name) : undefined
          return id ? [{ ...entry, id, dir }] : []
        })
      }),
    )
  )
    .flat()
    .sort((a, b) => b.mtimeMs - a.mtimeMs)

  const sessions = await Promise.all(
    files.slice(0, MAX_SESSIONS).map(async (file): Promise<Session | undefined> => {
      try {
        const path = file.dir + sep + file.name
        const tailAt = Math.max(0, file.size - TAIL_BYTES)
        const [head, tail] = await Promise.all([
          tailAt > 0 ? $.fs.read(path, { length: HEAD_BYTES }) : '',
          $.fs.read(path, { offset: tailAt, length: TAIL_BYTES }),
        ])
        const parsed = parseSession(head, tail, splitPath(file.dir).name)
        return (
          parsed && {
            ...parsed,
            id: file.id,
            usedAt: parsed.usedAt ?? file.mtimeMs,
            isCurrent: file.id === currentId,
            isHere: file.dir === here,
          }
        )
      } catch {
        // One unreadable file must not take the list down.
        return undefined
      }
    }),
  )

  return {
    scope,
    readAt,
    isCut: files.length > MAX_SESSIONS,
    sessions: sessions
      .filter(one => one !== undefined)
      .sort((a, b) => b.usedAt - a.usedAt),
  }
}

const show = async ($: EngineInterface, scope: Scope) => {
  const next = await readListing($, scope)
  await update($, listing, () => next)
}

const resume = async ($: EngineInterface, session: Session) => {
  await $.ui.close({ id: PANE })
  try {
    const loaded = await $.session.load({ id: session.id })
    if (loaded.skip !== undefined) $.ui.toast(`Not resumed: ${loaded.skip}`)
  } catch (error) {
    const reason = error instanceof Error ? error.message : String(error)
    $.ui.toast(`Could not resume "${session.title}": ${reason}`)
  }
}

const copyCommand = async ($: EngineInterface, session: Session) => {
  if (!session.cwd || !(await $.fs.exists(session.cwd).catch(() => false))) {
    $.ui.toast(`The folder of "${session.title}" no longer exists, so it cannot be resumed.`)
    return
  }
  const text = resumeCommand(session.id, session.cwd)
  const { isCopied } = await $.ui.copy({ text })
  await $.ui.close({ id: PANE })
  $.ui.toast(isCopied ? 'Resume command copied. Paste it in a new terminal.' : text)
}

const openPicker = async ($: EngineInterface) => {
  await update($, query, () => '')
  // Read first: the pane then opens with the newest session under the focus.
  await show($, 'project')
  await $.ui.open({
    id: PANE,
    title: 'Sessions',
    focus: true,
    closeOnEscape: true,
    rows: 24,
    columns: 72,
  })
}

const togglePicker = async ($: EngineInterface) => {
  const isOpen = (await $.ui.panes()).some(pane => pane.id === PANE)
  await (isOpen ? $.ui.close({ id: PANE }) : openPicker($))
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    await $.command.register({
      name: 'sessions',
      description: 'Pick a previous session and resume it',
      isTerminalOnly: true,
    })
    return next(e)
  })

  on('command.run', { command: 'sessions' }, async $ => {
    await openPicker($)
    return {}
  })

  on('ui.render', { component: 'AbovePrompt' }, ($, e, next) => {
    // Only the terminal can resume a session in place.
    if (e.surface !== 'terminal' || e.props.hasSurvey) return next(e)
    const { Box, Button } = $.ui.resolve(e)
    return (
      <Box>
        <Button key="open" variant="primary" label="Sessions" onPress={() => togglePicker($)} />
      </Box>
    )
  })

  // Which element holds the pane's focus.
  let focused: string | undefined

  on('ui.focus', { requestId: PANE }, async ($, e, next) => {
    const moved = await next(e)
    if (moved.deny === undefined) focused = e.element
    return moved
  })

  // In a list taller than the pane the engine scrolls on an arrow key. Move the
  // highlight instead; the wheel (it has a pointer) and page keys still scroll.
  on('ui.scroll', { requestId: PANE }, async ($, e, next) => {
    const isArrow =
      e.origin.kind === 'person' && e.pointer === undefined && Math.abs(e.by) < e.bodyRows
    if (!isArrow) return next(e)
    const { sessions } = await read($, listing)
    const keys = filterSessions(sessions, await read($, query))
      .filter(one => !one.isCurrent)
      .map(one => one.id)
    const to = keys.indexOf(focused ?? '') + e.by
    const key = to < 0 ? 'search' : keys[Math.min(to, keys.length - 1)]
    if (key === undefined) return next(e)
    await $.ui.focus({ requestId: PANE, key })
    if (key !== 'search') await $.ui.scroll({ in: PANE, to: { key } })
    return {}
  })

  on('ui.render', { component: 'Pane', requestId: PANE }, async ($, e) => {
    const { Box, Button, Input, Text } = $.ui.resolve(e)
    const { scope, sessions, readAt, isCut } = await read($, listing)
    const text = await read($, query)
    const shown = filterSessions(sessions, text)
    const firstPick = shown.find(one => !one.isCurrent)
    const width = Math.max(20, e.props.bodyColumns - 3)
    const count = `${shown.length} ${shown.length === 1 ? 'session' : 'sessions'}`

    return (
      <Box flexDirection="column">
        <Input
          key="search"
          label="Search"
          placeholder="title or last prompt"
          value={text}
          submitLabel="go to first match"
          onInput={value => void update($, query, () => value)}
          onSubmit={async () => {
            if (firstPick) await $.ui.focus({ requestId: PANE, key: firstPick.id })
          }}
        />
        <Box justifyContent="space-between" width={width} marginBottom={1}>
          <Text dimColor wrap="truncate-end">
            {scope === 'project' ? 'This project' : 'All projects'} · {count}
            {text.trim() ? ` matching "${text.trim()}"` : ''}
            {isCut ? ` (newest ${MAX_SESSIONS} files)` : ''}
          </Text>
          <Box gap={2} flexShrink={0}>
            <Button
              key="scope"
              plain
              hotkey="a"
              label={scope === 'project' ? 'all projects' : 'this project'}
              onPress={() => show($, scope === 'project' ? 'all' : 'project')}
            />
            <Button
              key="find"
              plain
              hotkey="/"
              label="search"
              onPress={() => $.ui.focus({ requestId: PANE, key: 'search' })}
            />
          </Box>
        </Box>
        <Box flexDirection="column" overflowY="scroll" paddingRight={1}>
          {shown.length === 0 && (
            <Text dimColor>
              {text.trim() ? 'No session matches your search.' : 'No previous sessions yet.'}
            </Text>
          )}
          {shown.map((one, index) => {
            const folder = one.isHere ? '' : splitPath(one.cwd).name
            const project = folder.length > 18 ? `${folder.slice(0, 17)}…` : folder
            const body = (
              <Box flexDirection="column" width={width - 1}>
                <Box justifyContent="space-between" gap={2}>
                  <Text bold wrap="truncate-end" {...(one.isCurrent ? { color: 'claude' } : {})}>
                    {one.title}
                  </Text>
                  <Box flexShrink={0}>
                    {one.isCurrent ? (
                      <Text bold color="success">
                        ● active
                      </Text>
                    ) : (
                      <Text dimColor>
                        {project ? `${project} · ` : ''}
                        {ageOf(one.usedAt, readAt)}
                      </Text>
                    )}
                  </Box>
                </Box>
                <Text dimColor wrap="truncate-end">
                  {one.lastPrompt}
                </Text>
              </Box>
            )
            const stripe = index % 2 === 0 ? { backgroundColor: 'userMessageBackground' } : {}
            return (
              <Box key={`row-${one.id}`} width={width} {...stripe}>
                {one.isCurrent ? (
                  <Box paddingLeft={1}>{body}</Box>
                ) : (
                  <Button
                    key={one.id}
                    plain
                    label={one.title}
                    {...(one === firstPick ? { autoFocus: true as const } : {})}
                    onPress={() => (one.isHere ? resume($, one) : copyCommand($, one))}
                  >
                    {body}
                  </Button>
                )}
              </Box>
            )
          })}
        </Box>
        <Text dimColor>
          ↑↓ move · Enter {scope === 'all' ? 'resume or copy command' : 'resume'} · Esc close
        </Text>
      </Box>
    )
  })
}
