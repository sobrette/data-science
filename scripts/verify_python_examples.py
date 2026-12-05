#!/usr/bin/env python3
"""Verify that every lesson example with a printed output really produces that output.

Rule: a ```python block that is immediately followed (blank lines only) by an ```output
block is executed as a standalone script (main.py) in a temporary directory that also
contains the playground's synthetic datasets. Its combined stdout+stderr must equal the
output block.

Normalisation:
  * trailing whitespace and trailing blank lines are ignored;
  * absolute paths to main.py in tracebacks become "main.py";
  * traceback caret lines (only ^ and ~) are ignored, since they vary across versions;
  * an output line that is exactly "..." matches any number of lines, and "..." inside a line
    matches any characters (use for memory addresses, timings and other run-dependent values).

Run with the interpreter that matches the in-browser runtime (see scripts/requirements-verify.txt):
    .venv-verify/bin/python scripts/verify_python_examples.py [lesson-id ...]
"""
from __future__ import annotations

import os
import re
import subprocess
import sys
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
LESSONS = ROOT / "src" / "content" / "lessons"
FENCE = re.compile(r"^```(\w*)\s*$")
CARET = re.compile(r"^\s*[\^~]+\s*$")
SITECUSTOMIZE = '''
import os, warnings
os.environ.setdefault("MPLBACKEND", "AGG")
warnings.filterwarnings("ignore", message=r"(?s).*Pyarrow will become a required dependency")
'''


def blocks(md: str):
    """Yield (lang, code, start_line, end_line) for each fenced block."""
    lines = md.split("\n")
    i = 0
    while i < len(lines):
        m = FENCE.match(lines[i])
        if m and m.group(1):
            lang, start = m.group(1), i
            body = []
            i += 1
            while i < len(lines) and lines[i].rstrip() != "```":
                body.append(lines[i])
                i += 1
            yield lang, "\n".join(body), start + 1, i + 1
        i += 1


def pairs(md: str):
    bl = list(blocks(md))
    lines = md.split("\n")
    for a, b in zip(bl, bl[1:]):
        if a[0] == "python" and b[0] == "output":
            between = lines[a[3] : b[2] - 1]
            if all(not s.strip() for s in between):
                yield a[1], b[1], a[2]


def normalise(text: str, workdir: str) -> list[str]:
    text = text.replace(os.path.join(workdir, "main.py"), "main.py")
    out = [ln.rstrip() for ln in text.split("\n") if not CARET.match(ln)]
    while out and not out[-1]:
        out.pop()
    return out


def line_matches(expected: str, actual: str) -> bool:
    """Exact match, except that "..." inside a line matches any run of characters."""
    if "..." not in expected:
        return expected == actual
    pattern = ".*".join(re.escape(part) for part in expected.split("..."))
    return re.fullmatch(pattern, actual) is not None


def matches(expected: list[str], actual: list[str]) -> bool:
    if not expected:
        return not actual
    if expected[0] == "...":
        return any(matches(expected[1:], actual[k:]) for k in range(len(actual) + 1))
    return bool(actual) and line_matches(expected[0], actual[0]) and matches(expected[1:], actual[1:])


def main() -> int:
    only = set(sys.argv[1:])
    data_dir = Path(tempfile.mkdtemp(prefix="dsa-data-"))
    subprocess.run(["npx", "--yes", "vite-node", "scripts/dump-datasets.ts", str(data_dir)], cwd=ROOT, check=True, capture_output=True)
    (data_dir / "sitecustomize.py").write_text(SITECUSTOMIZE)
    total = failed = 0
    for path in sorted(LESSONS.glob("*.md")):
        if only and path.stem not in only:
            continue
        for code, expected, line in pairs(path.read_text(encoding="utf-8")):
            total += 1
            with tempfile.TemporaryDirectory(prefix="dsa-ex-") as wd:
                for f in data_dir.iterdir():
                    if f.suffix == ".csv":
                        (Path(wd) / f.name).write_bytes(f.read_bytes())
                (Path(wd) / "main.py").write_text(code + "\n", encoding="utf-8")
                env = {**os.environ, "PYTHONPATH": str(data_dir), "PYTHONHASHSEED": "0", "PYTHONIOENCODING": "utf-8"}
                try:
                    proc = subprocess.run([sys.executable, "main.py"], cwd=wd, env=env, capture_output=True, text=True, timeout=60)
                    actual_raw = proc.stdout + proc.stderr
                except subprocess.TimeoutExpired:
                    actual_raw = "<timeout>"
                exp = normalise(expected, wd)
                act = normalise(actual_raw, wd)
                if not matches(exp, act):
                    failed += 1
                    print(f"\n✗ {path.name}:{line}")
                    print("--- expected")
                    print("\n".join(exp))
                    print("--- actual")
                    print("\n".join(act))
    print(f"\n{total - failed}/{total} examples match their documented output.")
    return 1 if failed else 0


if __name__ == "__main__":
    sys.exit(main())
