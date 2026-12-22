#!/usr/bin/env python3
"""Fail when too many files are staged for one commit.

Usage: python3 check_staged_size.py [--max N]
Default limit comes from .claude/skill-config/atomic-commits.json (maxFiles), else 8.
"""
import argparse
import json
import subprocess
import sys
from pathlib import Path

DEFAULT_MAX = 8


def configured_max() -> int:
    path = Path(".claude/skill-config/atomic-commits.json")
    if path.is_file():
        return int(json.loads(path.read_text()).get("maxFiles", DEFAULT_MAX))
    return DEFAULT_MAX


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--max", type=int, default=None)
    limit = parser.parse_args().max or configured_max()

    out = subprocess.run(
        ["git", "diff", "--cached", "--name-only"],
        capture_output=True, text=True, check=True,
    ).stdout.split()
    if len(out) > limit:
        scopes = sorted({"/".join(p.split("/")[:3]) for p in out})
        print(f"{len(out)} staged files (limit {limit}). Split by scope/layer:")
        for s in scopes:
            print(f"  {s}")
        return 1
    print(f"{len(out)} staged files (limit {limit}): ok")
    return 0


if __name__ == "__main__":
    sys.exit(main())
