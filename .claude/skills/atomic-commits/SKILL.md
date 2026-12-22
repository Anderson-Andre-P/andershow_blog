---
name: atomic-commits
description: Use when about to stage or commit more than a couple of files, when `git status` shows many modified or untracked files, when a commit would span several scopes, folders or layers, or when asked to split, break up or tidy commits. Also before any `git commit` that follows a long implementation.
compatibility: Requires python3 >= 3.9 and git.
metadata:
  version: "1.0"
  scope: project
---

# atomic-commits

Extends **git-commit-conventions** (format, trailers, local-only). Read it first; this skill adds the size and splitting rules. Messages are **English**, short, semantic, with no co-author trailer.

## The rule

**One commit = one logical change = one scope = as few files as possible.**

- Target **1–5 files**. Over **8 files** needs a reason that is one sentence long and true of every file (a rename, a mechanical import change). Over **15** is never one commit.
- A commit builds and passes `npm run build` on its own: do not leave a commit that imports a file added in a later one.
- Never `git add -A`, `git add .` or `git commit -a`. Stage by explicit path.

## Splitting recipe

1. `git status --short` and list every changed file.
2. Group by the first that applies: **scope** (post/page/area) → **layer** (content, component, layout, styles, config) → **kind** (code, docs, config).
3. Order the commits so each one builds: content schema → components → layouts → pages → styles → docs.
4. Per group: `git add <paths>`, then `python3 .claude/skills/atomic-commits/scripts/check_staged_size.py`, then the checks and message from git-commit-conventions, then commit.
5. One file with two unrelated changes: `git add -p <file>` and split the hunks.

## Where to cut

| Change | Commits |
|---|---|
| New feature | content schema · component · layout · page/route · styles |
| New blog post | the post · its images in `src/assets/` |
| New shared component | the component · the pages that use it |
| New skill | the skill · the CLAUDE.md table line · the README line |
| Rename or move | the move alone, no edits inside the files |
| Bug fix | failing test · fix (or both when tiny) |
| Formatting or lint sweep | own commit, `style` or `chore`, never mixed with logic |

## Message

`type(scope): short imperative message` — English, lowercase, ≤ 72 chars, no period.
Good: `feat(post): add rss feed link`. Bad: `feat(post): add rss link, tag page, styles and sitemap`. An "and" or a list in the subject means two commits.

## Red flags — stop and split

| Thought | Reality |
|---|---|
| "They are all part of the same feature" | A feature is many commits; the unit is the layer or file group. |
| "I'll split it later" | Later never comes; split before the first `git add`. |
| "Splitting would break the build" | Then the order is wrong; reorder, do not merge. |
| "It is only generated or boilerplate files" | Still one scope per commit; generated output goes layer by layer. |
| "More commits is noise" | A 20-file commit cannot be reviewed or reverted. |

## Already staged too much

`git restore --staged <paths>` unstages without touching the working tree. Do not `reset --hard` or discard changes: the owner's work lives there.

## Config

`maxFiles` (default 8) in `.claude/skill-config/atomic-commits.json`; `check_staged_size.py` exits 1 above it.
