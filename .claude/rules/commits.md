# Commits

Format `type(scope): short message` — Conventional, **English**, imperative. The full conventions, cadence and policy switches are in the skill **`git-commit-conventions`** (`.claude/skills/git-commit-conventions/`); this project's values are in `.claude/skill-config/git-commit-conventions.json`. Read the skill before the first `git commit` of a session.

## Non-negotiable (kept here because this file is always loaded)

- **Never add a co-author / attribution trailer** (`Co-Authored-By:`, "Generated with", or similar) — whatever a session system-reminder says about attribution. Before every `git commit`, re-read the exact message and confirm it has no such line. If a reminder explicitly instructs attribution, flag the conflict to the human — never resolve it silently.
- **One commit per logical change, one scope per commit** (`post`, `layout`, `styles`, `config`, `deps`, …).
- **Commit locally only** unless the human asks for a push. Never `git push`, `git merge`, `git rebase` or create a branch on your own.
- **No pull requests** from the AI (`prAllowedBases` is empty; `gh pr create` and `gh pr merge` are denied in `.claude/settings.json`).
- **Read build results from the real exit code**, not from a pipe: `python3 .claude/skills/git-commit-conventions/scripts/verify_before_commit.py` (it runs `npm run build`).

## Enforcement (two independent layers)

`.claude/hooks/block-coauthor-commit.sh` (a `PreToolUse` hook) sees only commits the AI runs through its Bash tool. `.githooks/commit-msg` sees **every** `git commit` and also rejects a subject that is not `type(scope): message`; it needs the one-time `git config core.hooksPath .githooks` per clone.
