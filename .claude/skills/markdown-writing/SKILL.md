---
name: markdown-writing
description: Use when writing, editing or reviewing any Markdown file (README, docs, specs, plans, SKILL.md, CHANGELOG), when adding a Mermaid diagram, table, list or code block to one, or when a paragraph shows unwanted line breaks in the rendered reading view.
compatibility: Requires python3 >= 3.9 (standard library only) for the line-break checker.
metadata:
  version: "1.0"
  scope: project
---

# markdown-writing

How Markdown is written in this project so it reads well **rendered**, not only in the editor.

## One paragraph = one line

**Never hard-wrap a sentence or a paragraph.** A single newline inside a paragraph shows up as a visible line break in the reading view of the owner's viewer; the text then looks ragged. Write the whole paragraph on one line and let the viewer wrap it.

```markdown
Wrong (wrapped at 80 columns):
The post is read from the content collection
and rendered by the layout, so the page only rebuilds.

Right:
The post is read from the content collection and rendered by the layout, so the page only rebuilds.
```

- A list item is also one line, including its continuation: `- item text on a single line`.
- A deliberate break is a **blank line** (a new paragraph), never a trailing double space or a backslash.
- Only these use several lines: code blocks, tables (one row per line), Mermaid, front matter, and list items that are separate items.
- Applies to **new and edited** text. Do not reflow a whole existing file just to unwrap it: that is its own commit (`style(docs): unwrap paragraphs in <file>`), done only when the owner asks, and kept apart from content changes (see `atomic-commits`).

Check a file: `python3 .claude/skills/markdown-writing/scripts/check_md_wrap.py <file>...` (exit 1 lists each wrapped paragraph; it skips code blocks, tables, headings and front matter).

## Structure

- One `#` title per file, then `##` / `###` without skipping a level.
- One idea per paragraph; lead with the point, then the detail.
- Use a **table** for comparisons and "A → B" mappings, a **numbered list** for ordered steps, a **bullet list** for unordered facts. Do not use a table for prose.
- Code and commands go in fenced blocks with a language (`bash`, `astro`, `ts`, `yaml`, `json`, `text`). Inline `code` for identifiers, paths and flags.
- Links between repo files are relative to the current file, never absolute paths.
- Language: English, user-facing copy examples included, per CLAUDE.md.

## Mermaid diagrams

Use a diagram when a flow, a layering or a sequence is clearer than prose; a three-step list does not need one. Fence with ` ```mermaid `; GitHub and most readers render it.

| Show | Type | Start with |
|---|---|---|
| Layers, dependency flow, decisions | flowchart | `flowchart TD` (top-down) or `LR` |
| Calls over time (page → collection → layout) | sequence | `sequenceDiagram` |
| States of a page or component | state | `stateDiagram-v2` |
| Entities and fields | class | `classDiagram` |

```mermaid
flowchart TD
    Page[Page] -->|getCollection| Content
    Content -->|returns posts| Page
    Page -->|props| Layout
    Layout -->|renders| HTML
```

Rules that keep it rendering:

- **Quote labels with special characters**: `A["Result<T> (sealed)"]`; unquoted `()`, `<>`, `:` or `/` break the parser.
- Ids are short and without spaces (`Page`, `Content`); the readable text goes in the label.
- Keep it under ~12 nodes; split a bigger one into two diagrams.
- Direction `TD` for layers, `LR` for pipelines. No custom colours or styles: they break in dark mode.
- One diagram, one question. Say in the sentence before it what to look at.
- You cannot preview it here: re-read each arrow and bracket, and tell the owner it was not rendered.

## Red flags

| Thought | Reality |
|---|---|
| "I will wrap at 80 columns like the rest of the file" | The wrap shows in the rendered view; write the paragraph on one line. |
| "A trailing double space makes a clean break" | Invisible and fragile; use a blank line. |
| "I will unwrap the whole file while I am here" | A separate commit, only on request. |
| "A diagram makes it look complete" | Only when it replaces a paragraph of explanation. |
| "Labels like `A(Result<T>)` should be fine" | Quote them: `A["Result<T>"]`. |
