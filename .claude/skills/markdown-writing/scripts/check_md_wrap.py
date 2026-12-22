#!/usr/bin/env python3
"""Find hard-wrapped paragraphs in Markdown files.

Usage: python3 check_md_wrap.py <file.md>...
A paragraph is hard-wrapped when two consecutive lines are both prose (or a
list item is followed by an indented continuation line). Code blocks, front
matter, tables, headings, quotes and HTML are skipped. Exit 1 when any is found.
"""
import re
import sys
from pathlib import Path

FENCE = re.compile(r"^\s*(```|~~~)")
LIST_ITEM = re.compile(r"^\s*([-*+]|\d+[.)])\s+\S")
NON_PROSE = re.compile(r"^\s*(#|\||>|<|---|===|\[[^\]]+\]:)")


def is_prose(line: str) -> bool:
    return bool(line.strip()) and not NON_PROSE.match(line) and not FENCE.match(line)


def check(path: Path) -> list[int]:
    lines = path.read_text().splitlines()
    flagged = []
    in_fence = False
    start = 0
    if lines and lines[0].strip() == "---":
        end = next((i for i, l in enumerate(lines[1:], 1) if l.strip() == "---"), 0)
        start = end + 1
    for i in range(start, len(lines) - 1):
        line, nxt = lines[i], lines[i + 1]
        if FENCE.match(line):
            in_fence = not in_fence
            continue
        if in_fence or not is_prose(line) or not is_prose(nxt):
            continue
        if LIST_ITEM.match(nxt):
            continue
        if line.startswith("    ") and not LIST_ITEM.match(line):
            continue
        flagged.append(i + 1)
    return flagged


def main() -> int:
    if len(sys.argv) < 2:
        print(__doc__)
        return 2
    total = 0
    for name in sys.argv[1:]:
        for number in check(Path(name)):
            print(f"{name}:{number}: line continues on the next line (hard wrap)")
            total += 1
    return 1 if total else 0


if __name__ == "__main__":
    sys.exit(main())
