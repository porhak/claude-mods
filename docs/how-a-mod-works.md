# How a mod works

You do not need to know much code to follow this page. For new words, see the [glossary](glossary.md).

## The main idea

Claude Code tells your mod when something happens. Your mod can answer. For example:

| What happens | What session-picker answers |
| --- | --- |
| A session starts | "Please add a command called `/sessions`." |
| Claude Code draws the strip above the prompt | "Please put this button there." |
| You click the button | "Read the session files, then open my pane." |
| Claude Code draws my pane | "Here is the list." |
| You click a row | "Close the pane and resume that session." |

Each answer is a small function called a **hook**.

## The files

Every mod in this repository has the same shape:

```
my-mod/
├── .claude-plugin/plugin.json   name, version, description
├── hooks/hooks.json             says which code file to load
├── hooks/register.tsx           the hooks
├── types/index.d.ts             the values the mod remembers
├── tests/                       tests
├── tsconfig.json                lets your editor check the code
├── README.md                    how to use the mod
└── CHANGELOG.md                 what changed in each version
```

When Claude Code loads a mod, it also creates `.claude-plugin/types/`. That folder describes
everything a mod can do. Git ignores it, because Claude Code can always make it again.

## The smallest hook

This one adds a command when a session starts:

```tsx
on('session.start', async ($, e, next) => {
  await $.command.register({ name: 'starter', description: 'Open the starter mod' })
  return next(e)
})
```

- `'session.start'` is the **event**.
- `$` is the toolbox. The mod asks Claude Code for everything through it.
- `e` holds the details of the event.
- `next(e)` means "now carry on as normal".

## Drawing

To draw, a hook answers the `ui.render` event with elements such as `Box`, `Text` and `Button`:

```tsx
<Button key="add" label="Press me" onPress={() => update($, count, n => n + 1)} />
```

`count` is a value in the mod's **state**. When it changes, Claude Code draws the pane again, so the
new number appears by itself.

## See it for real

Open [the starter mod's code](../templates/starter-mod/hooks/register.tsx). It is about 40 lines and
uses everything on this page. Then follow [Add a new mod](runbooks/add-a-mod.md) to make your own.
