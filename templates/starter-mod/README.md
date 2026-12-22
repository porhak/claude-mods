# starter-mod

A small working mod to copy when you start a new one. `/starter` opens a pane
with a button that counts how often you press it.

To make your own mod from it, follow [Add a new mod](../../docs/runbooks/add-a-mod.md).

| File | What it is for |
| --- | --- |
| `.claude-plugin/plugin.json` | The mod's name, version and description |
| `hooks/hooks.json` | Tells Claude Code which code file to load |
| `hooks/register.tsx` | The code: a command, a pane and a button |
| `types/index.d.ts` | The list of values the mod remembers |
| `tests/starter-mod.test.tsx` | A test that presses the button |
| `tsconfig.json` | Settings that let your editor check the code |
