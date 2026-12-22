import { expect, test } from 'claude-code/testing'

import { ageOf, filterSessions, idOf, parseSession, resumeCommand } from '../hooks/sessions'

const NOW = Date.parse('2026-12-22T12:00:00Z')
const id = (n: number) => `00000000-0000-4000-8000-00000000000${n}`
// Windows, then Mac and Linux.
const ROOTS = ['C:\\u\\.claude\\projects', '/u/.claude/projects'] as const
// The engine may put a drive or a folder before a path of the other system, so
// the made-up files are found by what follows the projects folder.
const under = (path: string) => path.replace(/\\/g, '/').split('.claude/projects')[1] ?? ''
const line = (row: object) => JSON.stringify(row) + '\n'
const saved = (title: string, prompt: string, at: string, cwd: string) =>
  line({ type: 'user', cwd, timestamp: at, message: { role: 'user', content: prompt } }) +
  line({ type: 'last-prompt', lastPrompt: prompt }) +
  line({ type: 'ai-title', aiTitle: title })

const FILES: Record<string, string> = {
  [`/C--app/${id(1)}.jsonl`]: saved('Now', 'hi', '2026-12-22T11:59:00Z', 'C:\\app'),
  [`/C--app/${id(2)}.jsonl`]: saved('Older', 'fix login', '2026-12-20T12:00:00Z', 'C:\\app'),
  [`/C--app/${id(3)}.jsonl`]: saved('Newer', 'add search', '2026-12-22T10:00:00Z', 'C:\\app'),
  [`/C--app/${id(4)}.jsonl`]: line({ type: 'mode', mode: 'normal' }),
  [`/C--web/${id(5)}.jsonl`]: saved('Elsewhere', 'deploy', '2026-12-21T12:00:00Z', 'C:\\web'),
}

const PANE = {
  plugin: 'session-picker',
  component: 'Pane',
  requestId: 'session-picker',
  surface: 'terminal',
  props: {
    title: 'Sessions',
    isFocused: true,
    bodyColumns: 70,
    placement: 'dock',
    scroll: { offset: 0, bodyRows: 24 },
    view: {},
  },
} as const

const engine = (on: any, root: string = ROOTS[0]) => {
  const sep = root.includes('\\') ? '\\' : '/'
  const calls = { loaded: [] as string[], copied: [] as string[], opened: [] as any[], closed: [] as string[], toasts: [] as string[] }
  on('session.info', () => ({ value: { transcriptPath: [root, 'C--app', `${id(1)}.jsonl`].join(sep) } }))
  on('session.id', () => ({ value: id(1) }))
  on('clock.now', () => ({ value: NOW }))
  on('fs.list', (_: any, e: any) => {
    const names = new Map<string, object>()
    const dir = under(e.path)
    for (const [path, text] of Object.entries(FILES)) {
      if (!path.startsWith(dir + '/')) continue
      const [name = '', more] = path.slice(dir.length + 1).split('/')
      names.set(name, {
        name,
        kind: more ? 'dir' : 'file',
        size: more ? 0 : text.length,
        mtimeMs: 1,
        isLink: false,
      })
    }
    return { value: [...names.values()] }
  })
  on('fs.read', (_: any, e: any) => ({ value: FILES[under(e.path)] }))
  on('fs.exists', () => ({ value: true }))
  on('ui.open', (_: any, e: any) => (calls.opened.push(e), { value: { isPlaced: true } }))
  on('ui.close', (_: any, e: any) => (calls.closed.push(e.id), { value: undefined }))
  on('ui.panes', () => ({ value: calls.opened.length > calls.closed.length ? [{ id: 'session-picker' }] : [] }))
  on('ui.toast', (_: any, e: any) => (calls.toasts.push(e.text), { value: undefined }))
  on('ui.copy', (_: any, e: any) => (calls.copied.push(e.text), { value: { isCopied: true } }))
  on('session.load', (_: any, e: any) => (calls.loaded.push(e.id), { skip: 'stopped by the test' }))
  return calls
}

const run = ($: any) =>
  $.command.run({ command: 'sessions', args: '' })

for (const root of ROOTS) {
  test(`lists this project newest first and resumes the picked session (${root})`, async ($, on) => {
    const calls = engine(on, root)
    await run($)
    expect(calls.opened[0].focus).toBe(true)
    expect(calls.opened[0].closeOnEscape).toBe(true)

    const ui = await $.ui.mount(PANE)
    expect(await ui.find({ type: 'Text', text: /This project · 3 sessions/ })).toBeDefined()
    expect(await ui.find({ type: 'Text', text: /2h ago/ })).toBeDefined()
    expect(await ui.find({ type: 'Text', text: /● active/ })).toBeDefined()
    expect(await ui.find({ key: id(1) })).toBeUndefined()
    expect(await ui.find({ key: id(4) })).toBeUndefined()
    expect(await ui.find({ key: id(5) })).toBeUndefined()

    await ui.press({ key: id(2) })
    expect(calls.loaded).toEqual([id(2)])
    expect(calls.toasts).toEqual(['Not resumed: stopped by the test'])
    await ui.unmount()
  })
}

test('search narrows the list', async ($, on) => {
  engine(on)
  await run($)
  const ui = await $.ui.mount(PANE)
  await ui.input({ key: 'search', text: 'LOGIN', kind: 'change' } as any)
  expect(await ui.find({ type: 'Text', text: /1 session matching "LOGIN"/ })).toBeDefined()
  expect(await ui.find({ key: id(2) })).toBeDefined()
  expect(await ui.find({ key: id(3) })).toBeUndefined()
  await ui.unmount()
})

for (const root of ROOTS) {
  test(`a session of another project copies its command and loads nothing (${root})`, async ($, on) => {
    const calls = engine(on, root)
    await run($)
    const ui = await $.ui.mount(PANE)
    await ui.press({ key: 'scope' })
    await ui.press({ key: id(5) })
    expect(calls.copied).toEqual([`cd 'C:\\web'; claude --resume ${id(5)}`])
    expect(calls.loaded).toEqual([])
    await ui.unmount()
  })
}

test('reads titles, prompts and folders', async () => {
  expect(idOf('notes.jsonl')).toBeUndefined()
  expect(parseSession('', line({ type: 'mode' }), 'x')).toBeUndefined()
  const row = parseSession(
    line({ type: 'user', cwd: 'C:\\tmp', message: { content: 'first\nask' } }),
    'cut line}\n' +
      line({ type: 'ai-title', aiTitle: 'AI' }) +
      line({ type: 'custom-title', customTitle: 'Mine' }) +
      line({ type: 'user', cwd: 'C:\\app', isMeta: true, message: { content: 'meta' } }),
    'C--app',
  )
  expect(row?.title).toBe('Mine')
  expect(row?.lastPrompt).toBe('first ask')
  expect(row?.cwd).toBe('C:\\app')
})

test('ages, filters and quoting', async () => {
  expect(ageOf(NOW - 3 * 86_400_000, NOW)).toBe('3d ago')
  expect(filterSessions([], 'x')).toEqual([])
  expect(resumeCommand('i', "C:\\it's")).toBe("cd 'C:\\it''s'; claude --resume i")
  expect(resumeCommand('i', "/it's")).toBe("cd '/it'\\''s' && claude --resume i")
})

test('the button above the prompt opens the list and closes it again', async ($, on) => {
  const calls = engine(on)
  const ui = await $.ui.mount({
    plugin: 'session-picker',
    component: 'AbovePrompt',
    requestId: 'band',
    surface: 'terminal',
    props: {
      hasSurvey: false,
      isCollapsed: false,
      isWorking: false,
      maxRows: 10,
      bodyColumns: 80,
      scroll: { offset: 0, bodyRows: 10 },
      view: {},
    },
  } as any)
  await ui.press({ key: 'open' })
  expect(calls.opened.length).toBe(1)
  await ui.press({ key: 'open' })
  expect(calls.closed).toEqual(['session-picker'])
  await ui.unmount()
})
