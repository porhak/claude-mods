# How we built session-picker

This is the story of the first mod in this repository. We built it with Claude Code: a person
described what they wanted, and Claude wrote and tested the code. The steps work for any mod.

To see every request we typed, with a better version to copy, read
[Prompts to make a mod](prompts-to-make-a-mod.md).

## Step 1: Say what you want

The first request was one sentence: *list my previous sessions so I can pick one and resume it.*

That leaves many questions open. So before writing code, Claude asked them, each with a few choices:

| Question | Decision |
| --- | --- |
| Where does the list appear? | In a pane that opens only when asked |
| Which sessions? | This project, with a switch for all projects |
| What does a row show? | Title, age, and the last prompt |
| How do you find an old one? | Newest first, plus search |
| Can it delete sessions? | No. It only resumes, so you cannot lose anything by mistake |

**Lesson:** a few questions cost much less than building the wrong thing.

## Step 2: Check what is possible

The whole idea depended on one fact: *can a mod resume a session?* We looked in Claude Code's type
files and found `$.session.load({ id })`. We also found a limit: it works only for sessions of the
**same project**. That is why a session from another project copies a command instead.

**Lesson:** check the riskiest part first.

## Step 3: Find the data

Claude Code saves each session as a `.jsonl` file: a text file with one record per line. We looked at
some and found the title and the last prompt repeated near the end.

These files can be several megabytes. So the mod reads only the first 64 KB and the last 256 KB of each.

## Step 4: Split the code in two

- [`sessions.ts`](../mods/session-picker/hooks/sessions.ts) holds plain functions. Text goes in, an
  answer comes out. It knows nothing about Claude Code, so it is easy to test.
- [`register.tsx`](../mods/session-picker/hooks/register.tsx) talks to Claude Code: the button, the
  list, the keys, reading files.

**Lesson:** keep the thinking apart from the talking. Each part becomes simpler.

## Step 5: Test it in two ways

1. **Automated tests** run in under a second. They use made-up sessions and check, for example, that
   picking a row resumes the right one.
2. **Real use.** We opened Claude Code, pressed real keys, clicked the button and looked at the screen.

Real use, and the check on GitHub, found problems that our first tests did not:

| What we saw | Why | How we fixed it |
| --- | --- | --- |
| The label said `Search: :` | Claude Code adds its own colon | Changed our label to `Search` |
| After Enter, search looked empty, but the list was still filtered | The box clears itself on Enter | The line below now says `matching "…"` |
| The button had a strange gap | The terminal draws the icon ☰ wider than Claude Code expects | Used the plain word `Sessions` |
| In a long list, ↓ scrolled but the highlight stayed | Claude Code scrolls a list that is taller than its pane | The mod now moves the highlight itself |
| The tests passed on Windows but failed on GitHub | GitHub uses Linux, where file paths look different | The tests now try both kinds of path |

**Lesson:** passing tests are not enough. Use the thing you made.

## Step 6: Improve it after using it

The first version opened only with `/sessions`. After using it, two requests came:

- *Show clearly which session I am in now.* We added the green **● active** badge.
- *Let me click instead of typing.* We added the **[ Sessions ]** button.

**Lesson:** make a small version, use it, then improve it.

## Step 7: Share it

We moved the mod into this repository, wrote these guides, and scanned every file for keys and private
information before publishing. The picture in the README uses made-up sessions for the same reason.

## Make your own

Follow [Add a new mod](runbooks/add-a-mod.md). You can also open this repository in Claude Code and
describe the mod you want.
