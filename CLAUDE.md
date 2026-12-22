# CLAUDE.md

Guidance for Claude Code when working in this repository. Astro commands and docs links are in [`AGENTS.md`](AGENTS.md).

## Rules for the whole repository

- **Everything in English** — code, comments, docs, commit messages (`type(scope): message`, one scope per commit; see `.claude/rules/commits.md`).
- **Scope discipline.** Only modify files the current task requires.
- **Commit locally**; pushing, branches and merges are the human's. The AI opens no pull requests.
- **Never invent a dependency version.** Adding a dependency requires asking the human first.
- **Tests are not disposable.** Never weaken a check just to make the build pass; report the conflict instead.

`.claude/settings.json` enforces the mechanical guardrails: confirmation before destructive git commands and dependency changes, merges, rebases and PRs denied, and `.claude/hooks/block-coauthor-commit.sh` blocks attribution trailers in commits.

## Skills

| Skill | Use it for |
|---|---|
| `git-commit-conventions` | Commit format, cadence, no attribution trailers |
| `atomic-commits` | Splitting work into small one-scope commits |
| `markdown-writing` | Posts and docs: one paragraph per line, Mermaid |

## Commands (from the repository root)

```bash
npm run build                                                                    # the check before a commit
npm run dev                                                                      # dev server, CMS at /keystatic (see README.md)
python3 .claude/skills/git-commit-conventions/scripts/verify_before_commit.py    # same, with the real exit code
python3 .claude/skills/markdown-writing/scripts/check_md_wrap.py <file>          # wrapped paragraphs
git config core.hooksPath .githooks                                              # once per clone: enables the commit-msg hook
```
