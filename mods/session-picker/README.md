# session-picker

See your previous Claude Code sessions in a list, and resume one with a click.

![The session-picker list open beside a chat](images/session-picker.svg)

*The sessions in this picture are made up.*

## Install

In a Claude Code terminal session:

```
/plugin install session-picker --marketplace porhak/claude-mods
```

## Use it

1. Click **[ Sessions ]** above the box where you type. Or type `/sessions`.
2. Click a session, or move to it with the arrow keys and press Enter.

| Key | What it does |
| --- | --- |
| ↑ ↓ | Move through the list |
| Enter | Resume the highlighted session |
| `/` | Go to search. It looks in titles and last prompts |
| `a` | Switch between this project and all projects |
| Esc | Close the list |

**What each row shows:** the title and how long ago you used it, then the last thing you typed.
The newest session is at the top. The session you are in now is marked **● active**.

**Sessions from another project** cannot open in the same window. Picking one copies a command.
Paste it in a new terminal to resume that session.

## Good to know

- It needs Claude Code in a **terminal**. It does not work in the desktop or VS Code apps.
- You cannot switch while Claude is working. Wait for the reply to finish, then try again.
- It reads the 100 newest session files. Sessions with no prompts are hidden.
- To hide the button, click `[-]` at the end of its line. `/sessions` still works.

## Your privacy

The mod reads the session files that Claude Code already keeps on your computer. It does not change
or delete them, and it sends nothing over the internet.

## For developers

| File | What it does |
| --- | --- |
| `hooks/register.tsx` | Talks to Claude Code: the button, the command, the list and the keys |
| `hooks/sessions.ts` | Plain functions: read a session file, search, format an age. Easy to test |
| `types/index.d.ts` | The values the mod remembers |
| `tests/` | Tests for all of the above |

Read [How we built session-picker](https://github.com/porhak/claude-mods/blob/main/docs/how-we-built-session-picker.md) for the reasons behind the design.
