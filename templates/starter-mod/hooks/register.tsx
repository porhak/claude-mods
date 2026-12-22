import { atom, read, update } from 'claude-code'
import type { Register } from 'claude-code'

const PANE = 'starter-mod'

// A value that redraws the pane when it changes.
const count = atom({ plugin: 'starter-mod', key: 'count' } as const, 0)

export const register: Register = on => {
  // 1. When a session starts, add the /starter command.
  on('session.start', async ($, e, next) => {
    await $.command.register({ name: 'starter', description: 'Open the starter mod' })
    return next(e)
  })

  // 2. When someone runs /starter, open the pane.
  on('command.run', { command: 'starter' }, async $ => {
    await $.ui.open({ id: PANE, title: 'Starter', focus: true, closeOnEscape: true })
    return {}
  })

  // 3. Draw what is inside the pane.
  on('ui.render', { component: 'Pane', requestId: PANE }, async ($, e) => {
    const { Box, Button, Text } = $.ui.resolve(e)
    return (
      <Box flexDirection="column" gap={1}>
        <Text>You pressed the button {await read($, count)} times.</Text>
        <Button
          key="add"
          label="Press me"
          autoFocus
          onPress={() => update($, count, n => n + 1)}
        />
      </Box>
    )
  })
}
