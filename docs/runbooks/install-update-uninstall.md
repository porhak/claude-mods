# Install, update and uninstall

These steps use `session-picker`. For another mod, change the name.

## Install

**In a Claude Code terminal session:**

```
/plugin install session-picker --marketplace porhak/claude-mods
```

1. When asked to add the marketplace, type `y`.
2. Choose the **user** scope and press Enter.

**Or from a normal terminal,** outside Claude Code:

```
claude plugin install session-picker --marketplace porhak/claude-mods
```

Then open a new Claude Code session, or type `/reload-plugins` in one that is already open.

**Check that it worked:** you see **[ Sessions ]** above the box where you type.

## Update

In a normal terminal:

```
claude plugin marketplace update claude-mods
claude plugin update session-picker@claude-mods
```

Then type `/reload-plugins` in Claude Code, or open a new session.

## Switch off for a while

```
claude plugin disable session-picker@claude-mods
claude plugin enable session-picker@claude-mods
```

## Uninstall

```
claude plugin uninstall session-picker@claude-mods
```

This removes the mod only. Your saved sessions stay.

To also remove this list of mods from Claude Code:

```
claude plugin marketplace remove claude-mods
```
