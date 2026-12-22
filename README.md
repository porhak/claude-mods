# claude-mods

Small, useful mods for [Claude Code](https://code.claude.com/docs).
A mod adds something new to Claude Code itself, such as a button, a list or a command.

## The mods

| Mod | What it does |
| --- | --- |
| [session-picker](mods/session-picker/) | Click a button to see your previous sessions, then pick one to resume |

![The session-picker list open beside a chat](mods/session-picker/images/session-picker.svg)

## Install a mod

1. Open Claude Code in a terminal.
2. Type this line and press Enter:

   ```
   /plugin install session-picker --marketplace porhak/claude-mods
   ```

3. Claude Code asks if you want to add the marketplace. Type `y`.
4. Choose the **user** scope, so the mod works in all your projects.

The mod works straight away. For updates, removal and other ways to install, see
[Install, update and uninstall](docs/runbooks/install-update-uninstall.md).

> A mod is code that runs on your computer. Before you install any mod, from here
> or anywhere else, look at what it does. Each mod's README says what it reads and changes.

## Learn and teach

- **[The lesson](https://porhak.github.io/claude-mods/)**: everything on one page, with a demo to try, diagrams,
  prompts to copy and a quiz
- **[The slides](https://porhak.github.io/claude-mods/slides.html)**: 14 slides for teaching a group. Press
  → for the next slide, `N` for speaker notes and `F` for full screen

Both are single files in `docs/`. They also open without the internet.

## Guides

**I want to use a mod**

- [Install, update and uninstall](docs/runbooks/install-update-uninstall.md)
- [Fix a problem](docs/runbooks/fix-a-problem.md)

**I want to understand mods**

- [Glossary](docs/glossary.md): the words, in plain English
- [How a mod works](docs/how-a-mod-works.md): the files and the main ideas
- [How we built session-picker](docs/how-we-built-session-picker.md): the full story, mistakes included

**I want to make a mod**

- [Prompts to make a mod](docs/prompts-to-make-a-mod.md): what to ask Claude Code, with examples and templates
- [Add a new mod](docs/runbooks/add-a-mod.md)
- [Release a new version](docs/runbooks/release-a-version.md)

## How this repository is organised

```
claude-mods/
├── .claude-plugin/marketplace.json   the list of mods people can install
├── mods/
│   └── session-picker/               one folder for each mod
├── templates/
│   └── starter-mod/                  a small working mod to copy
├── docs/                             guides, the lesson (index.html) and slides (slides.html)
├── scripts/check.sh                  checks every mod
└── .github/workflows/check.yml       runs the same check on GitHub
```

Three rules keep it tidy as it grows:

1. **One mod, one folder.** A mod's code, tests, pictures, README and changelog all live in its
   folder. To understand or change a mod, you only need to look there.
2. **Mods do not share code.** Claude Code installs only the mod's own folder, so a file outside it
   would be missing on someone else's computer.
3. **One command checks everything.** `bash scripts/check.sh` finds every mod by itself.

## Licence

[MIT](LICENSE). You may use, change and share this, if you keep the licence text with it.
