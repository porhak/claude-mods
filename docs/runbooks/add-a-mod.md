# Add a new mod

You need Git, Claude Code, and a copy of this repository on your computer. New to mods? Read
[How a mod works](../how-a-mod-works.md) first.

On Windows, run the commands on this page in **Git Bash**, which comes with Git.

## 1. Copy the starter

Choose a short name with small letters and hyphens, such as `my-mod`:

```bash
cp -r templates/starter-mod mods/my-mod
mv mods/my-mod/tests/starter-mod.test.tsx mods/my-mod/tests/my-mod.test.tsx
```

## 2. Change the name

Replace `starter-mod` with `my-mod` in these files of your new folder:

- `.claude-plugin/plugin.json` (also change the description)
- `hooks/register.tsx`
- `types/index.d.ts`
- `tests/my-mod.test.tsx`

In `hooks/register.tsx`, also change the command name `starter` to your own, in **both** places.

## 3. Try it

```bash
claude --plugin-dir mods/my-mod
```

Type your command. You should see the pane with the button. While this session is open, Claude Code
loads the mod again each time you save a file.

## 4. Build your idea

Change `hooks/register.tsx`, or ask Claude Code to help. You can copy a request from
[Prompts to make a mod](../prompts-to-make-a-mod.md#templates-to-fill-in).
Keep everything inside your mod's folder. Files outside it are not installed.

Add a test for each important thing the mod does. Then use the mod yourself, because
[tests do not find everything](../how-we-built-session-picker.md#step-5-test-it-in-two-ways).

## 5. Write the documents

- `README.md`: what it does, how to install it, how to use it, and **what it reads or changes**.
- `CHANGELOG.md`: start with your first version.

[session-picker](../../mods/session-picker/) is a good example.

## 6. Add it to the list

Add an entry to `plugins` in `.claude-plugin/marketplace.json`:

```json
{
  "name": "my-mod",
  "source": "./mods/my-mod",
  "description": "What it does, in one line"
}
```

Then add a row to the table in the main `README.md`.

## 7. Check everything

```bash
bash scripts/check.sh
```

Every line must start with `ok`. If one says `FAIL`, the reason is below it.

## 8. Publish

Look through your files for passwords, keys and private names. Then:

```bash
git add .
git commit -m "Add my-mod"
git push
```

GitHub runs the same check. Look for a green tick on the
[Actions page](https://github.com/porhak/claude-mods/actions).
