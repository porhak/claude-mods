# Prompts to make a mod

You can make a mod by describing it to Claude Code. This page shows every request that made
[session-picker](../mods/session-picker/), in order, with a better version of each one to copy.

- **What we typed** is the real request, with small typos fixed.
- **Better prompt** was written afterwards, using what we learned. It would have saved some questions
  and corrections.

New words are in the [glossary](glossary.md).

**On this page:** [What makes a good prompt](#what-makes-a-good-prompt) ·
[The session-picker prompts](#the-session-picker-prompts) · [Templates](#templates-to-fill-in) ·
[A second example](#a-second-example-a-to-do-list)

## What makes a good prompt

Try to answer these six questions. If you do not know an answer, say so and ask Claude to suggest one.

| Question | Example from session-picker |
| --- | --- |
| **Goal:** what do you want to be able to do? | Find an old session and resume it |
| **Place:** where should it appear? | A button above the prompt box, and a pane |
| **Use:** what do you click or press? | Click a row, or use the arrow keys and Enter |
| **Content:** what should it show? | Title, age and last prompt |
| **Limits:** what must it never do? | Never change or delete a session |
| **Check:** how will you know it works? | Open it in a real window and resume a session |

Your first prompt does not have to be perfect. Ours was not. Start, use the result, then ask for the
next improvement.

## The session-picker prompts

| Step | Request | Result |
| --- | --- | --- |
| 1 | [Make the mod](#1-make-the-mod) | The list and the `/sessions` command |
| 2 | [Answer Claude's questions](#2-answer-claudes-questions) | A clear plan before any code |
| 3 | [Show which session is active](#3-show-which-session-is-active) | The green **● active** badge |
| 4 | [Add a button to click](#4-add-a-button-to-click) | The **[ Sessions ]** button |
| 5 | [Share it](#5-share-it) | This repository |
| 6 | [Improve the guides](#6-improve-the-guides) | This page |

### 1. Make the mod

**What we typed**

> I want you to create a Claude mod to list the previous sessions for me to pick and resume. You can
> create the mod with row bands for easy use, according to best design. You can open a pane.

**Better prompt**

```text
Make a Claude Code mod that lists my previous sessions so I can pick one and resume it.

- Place: a pane that opens only when I ask for it.
- Each row: the title, how long ago I used it, and my last prompt in dim text.
- Look: striped rows, newest first, easy to read in a small window too.
- Use: arrow keys and Enter, and a search box.
- Limits: never change or delete my sessions.

First check what a mod is able to do. Then ask me about anything that is not clear, with a few
choices and your recommendation. Do not write code until I agree to the plan.
When it is built, test it in a real Claude Code window, not only with automated tests.
```

**Why it is better:** "best design" means something different to everyone. This version says what to
show, how to use it and what it must not do. It also asks for a real test.

### 2. Answer Claude's questions

We started the first request with `/mattpocock-skills:grilling`. This is a skill from a
[separate plugin](https://github.com/mattpocock/skills) that makes Claude ask questions before it
starts. You do not need it: the last lines of the prompt above ask for the same thing.

**What we chose**

| Claude asked | Our answer |
| --- | --- |
| Where should the list appear? | A pop-up pane |
| What does "row band" mean? | Striped rows |
| Which sessions? | This project, with a switch to all projects |
| What should each row show? | The last prompt, besides title and age |
| How should it open? | Only when I ask |
| How do you find a session? | Newest first, with search |
| What else can it do? | Nothing. Resume only |
| Where is it installed? | In every project |

**Better reply when you are not sure**

```text
I am not sure. Explain the difference in simple words, tell me which one you recommend and why,
and use that one unless I say something else.
```

### 3. Show which session is active

**What we typed**

> Let's improve the mod for the active state when the pane is open on the current Claude session.

**Better prompt**

```text
Improve session-picker: when the list is open, I cannot easily see which session I am in now.

- Make the current session's row stand out with a colour and a badge that says "active".
- It must look different from the row I am about to pick.
- Keep the order of the list the same.

Show me how it looks when you are done.
```

**Why it is better:** it describes the **problem** ("I cannot easily see…"), not only the feature.
"Active state" could also mean the highlighted row, so Claude had to guess what we meant.

### 4. Add a button to click

**What we typed**

> Can you improve it more? Instead of typing /sessions, add an interface or UI for me to click to open
> that pane, somewhere easy for me to click.

**Better prompt**

```text
Improve session-picker: I want to open the list with one mouse click instead of typing /sessions.

- Put a small button close to the box where I type, always visible, using only one line.
- Clicking it opens the list, and I can use the arrow keys straight away.
- Clicking it again closes the list.
- Keep /sessions working too.

Test it with real mouse clicks, in a small window and in a large one.
```

**Why it is better:** it says where "easy to click" is, and what happens **after** the click. Testing
in a small window matters: that is how we found that ↓ scrolled the list but did not move the highlight.

### 5. Share it

**What we typed**

> Create a repo for this mod so that I can install it anywhere and easily share it with anyone. The repo
> can contain many good mods in the future, so structure and organize it well. Also include documents
> and runbooks that are easy to follow and explain what we did to create the mod, so any beginner can
> understand and use it.

**Better prompt**

```text
Create a public GitHub repository called claude-mods for this mod, so that anyone can install it with
one line. I will add more mods later.

- Structure: one folder for each mod, with its own code, tests and README.
- Include a small starter mod to copy.
- Guides in simple English for beginners: how to install, update and uninstall, how to fix problems,
  how to add a mod, how to release a version, a glossary, and the story of how we built this one.
- Checks: one command that tests every mod, also run by GitHub on each push.
- Privacy: before publishing, look for keys and personal information. Use made-up data in pictures.

Show me the plan first. After publishing, install the mod from GitHub to prove that it works.
```

**Why it is better:** it decides the important things: public or private, the name, and who the guides
are for. "After publishing, install it" checks what other people will really get.

### 6. Improve the guides

**What we typed**

> Please improve the document with an enhanced version of my prompts, where I interacted with you or
> asked you, as an example use case to create the sessions mod. Commit and push.
>
> Make sure it includes everything, also my feedback prompts, such as adding a sessions button.

**Better prompt**

```text
Add a guide to claude-mods that shows every prompt I used to make session-picker, in order, including
my feedback such as "add a sessions button".

For each one, show what I typed, a better version to copy, and why it is better.
Add templates with blanks, and one example for a different mod. Link it from the README.
Leave out anything personal. Run all checks, then commit and push.
```

**Why it is better:** it lists what each part of the page must contain, and what must be true before
Claude publishes it.

## Templates to fill in

Replace the words in `[brackets]`. Delete the lines you do not need.

### Make a new mod

```text
Make a Claude Code mod that [what you want to be able to do].

- Place: [a pane / a button above the prompt / a slash command / I am not sure, suggest one].
- It shows: [the information you want to see].
- Use: [what you click or press, and what happens then].
- Limits: it must never [what it must not do or change].

First check what a mod is able to do. Then ask me about anything that is not clear, with a few
choices and your recommendation. Do not write code until I agree to the plan.
When it is built, test it in a real Claude Code window, not only with automated tests.
```

### Improve a mod

```text
Improve [mod name]: [what is difficult or missing now].

- I want: [what should happen instead].
- Keep: [what must stay the same].

Test it in a real window, small and large, and show me the result.
```

### Report a problem

```text
[Mod name] has a problem.

- What I did: [the steps, one by one].
- What I expected: [ ... ].
- What happened: [what you saw, or the exact message].

Find the cause before you change anything. Fix it, and add a test so it does not come back.
```

### Add the mod to this repository

```text
Add my mod [mod name] to this repository. Follow docs/runbooks/add-a-mod.md step by step.
Write its README in simple English, and say what the mod reads or changes on the computer.
Look for keys and personal information, and run scripts/check.sh.
Show me the changes before you commit and push.
```

## A second example: a to-do list

This mod does not exist. It shows how the same steps work for a different idea.

**A first idea**

> Make a to-do mod.

**Better prompt**

```text
Make a Claude Code mod that keeps a small to-do list beside my chat.

- Place: a pane, opened with /todo or a button above the prompt.
- It shows: my tasks, unfinished ones first, and how many are left.
- Use: type a task and press Enter to add it. Click a task to mark it as done.
- Remember the tasks when I close Claude Code, separately for each project.
- Limits: do not send my tasks to Claude unless I ask, and do not write files in my project.

First check what a mod is able to do. Then ask me about anything that is not clear, with a few
choices and your recommendation. Do not write code until I agree to the plan.
When it is built, test it in a real Claude Code window, not only with automated tests.
```

**Feedback after using it**

```text
Improve the to-do mod: finished tasks fill the pane, and I cannot see the unfinished ones.

- I want: finished tasks hidden, with a button to show them.
- Keep: the order of the unfinished tasks.

Test it in a real window, small and large, and show me the result.
```

## What next?

- [How we built session-picker](how-we-built-session-picker.md): what happened after each prompt
- [Add a new mod](runbooks/add-a-mod.md): the steps to put your mod in this repository
