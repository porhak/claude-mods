# Release a new version

People get your change only when the **version number** goes up.

## Choose the number

A version looks like `1.4.2`.

| You did this | Change this part | Example |
| --- | --- | --- |
| Fixed a problem | The last | 1.4.2 → 1.4.3 |
| Added something new | The middle | 1.4.2 → 1.5.0 |
| Changed or removed something people use | The first | 1.4.2 → 2.0.0 |

## Steps

These use `session-picker`. On Windows, use Git Bash.

1. Change `version` in `mods/session-picker/.claude-plugin/plugin.json`.
2. Write what changed at the top of `mods/session-picker/CHANGELOG.md`.
3. Check everything:

   ```bash
   bash scripts/check.sh
   ```

4. Save and send it:

   ```bash
   git add .
   git commit -m "Release session-picker 1.0.1"
   git push
   ```

5. Wait for the green tick on the [Actions page](https://github.com/porhak/claude-mods/actions).
6. Mark this version in Git, so you can find it later:

   ```bash
   claude plugin tag mods/session-picker --push
   ```

People can now [update](install-update-uninstall.md#update).

## If the new version is broken

Undo the change, raise the version again, and push:

```bash
git revert HEAD
```

Then do steps 1 to 6 with a new number. Do not use the old number again: people who already have the
broken version would not get the fix.
