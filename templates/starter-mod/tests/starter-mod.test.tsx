import { expect, test } from 'claude-code/testing'

test('pressing the button counts up', async $ => {
  const ui = await $.ui.mount({
    plugin: 'starter-mod',
    component: 'Pane',
    requestId: 'starter-mod',
    surface: 'terminal',
    props: {
      title: 'Starter',
      isFocused: true,
      bodyColumns: 40,
      placement: 'dock',
      scroll: { offset: 0, bodyRows: 20 },
      view: {},
    },
  })
  expect(await ui.find({ type: 'Text', text: /0 times/ })).toBeDefined()
  await ui.press({ key: 'add' })
  expect(await ui.find({ type: 'Text', text: /1 times/ })).toBeDefined()
  await ui.unmount()
})
