# Fix a problem

Find what you see, then try the steps in order.

## The mod does not appear

1. Type `/reload-plugins` in Claude Code, or open a new session.
2. In a normal terminal, run `claude plugin list`. The mod must be there and say **enabled**.
   - Not there? [Install it](install-update-uninstall.md).
   - Disabled? Run `claude plugin enable session-picker@claude-mods`.
3. Update Claude Code with `claude update`. An old version may not support mods.

## session-picker

| What you see | What to do |
| --- | --- |
| No **[ Sessions ]** button | The strip may be folded. Press Ctrl+X, then Ctrl+A to unfold it. `/sessions` still works |
| Clicking does nothing | Your terminal may not send mouse clicks. Type `/sessions` and use the arrow keys |
| "Could not resume" | Claude is probably still working. Wait for the reply to finish, then try again |
| "The folder … no longer exists" | That project's folder was moved or deleted, so the session cannot open there |
| An old session is missing | Press `a` to show all projects. The mod reads only the 100 newest files |
| "No previous sessions yet" | This project has no other session with a prompt in it |

## "Marketplace file not found" or "Plugin not found"

Check the spelling. The marketplace is `porhak/claude-mods`. The mod names are in the
[main README](../../README.md).

## Look for the real error

1. Start Claude Code with `claude --debug`.
2. Do the thing that fails.
3. Look in the debug log for a line that starts with the mod's name.

Still stuck? [Open an issue](https://github.com/porhak/claude-mods/issues). Say what you did, what you
saw, and what `claude --version` prints. Remove private information from anything you paste.
