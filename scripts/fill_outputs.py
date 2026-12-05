#!/usr/bin/env python3
"""Authoring helper: replace every ```output block whose body is exactly TODO with the real output
of the preceding ```python block, run under the same conditions as verify_python_examples.py.
Review the filled outputs (and the prose around them) before committing.

    .venv-verify/bin/python scripts/fill_outputs.py <lesson-id>
"""
import os
import subprocess
import sys
import tempfile
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
import verify_python_examples as v  # noqa: E402


def main() -> int:
    lesson = v.LESSONS / f"{sys.argv[1]}.md"
    md = lesson.read_text(encoding="utf-8")
    data_dir = Path(tempfile.mkdtemp(prefix="dsa-data-"))
    subprocess.run(["npx", "--yes", "vite-node", "scripts/dump-datasets.ts", str(data_dir)], cwd=v.ROOT, check=True, capture_output=True)
    (data_dir / "sitecustomize.py").write_text(v.SITECUSTOMIZE)
    filled = 0
    for code, expected, _ in list(v.pairs(md)):
        if expected.strip() != "TODO":
            continue
        with tempfile.TemporaryDirectory(prefix="dsa-ex-") as wd:
            for f in data_dir.iterdir():
                if f.suffix == ".csv":
                    (Path(wd) / f.name).write_bytes(f.read_bytes())
            (Path(wd) / "main.py").write_text(code + "\n", encoding="utf-8")
            env = {**os.environ, "PYTHONPATH": str(data_dir), "PYTHONHASHSEED": "0", "PYTHONIOENCODING": "utf-8"}
            proc = subprocess.run([sys.executable, "main.py"], cwd=wd, env=env, capture_output=True, text=True, timeout=120)
            out = "\n".join(v.normalise(proc.stdout + proc.stderr, wd)) or "(no output)"
        md = md.replace(f"```python\n{code}\n```\n\n```output\nTODO\n```", f"```python\n{code}\n```\n\n```output\n{out}\n```", 1)
        filled += 1
    lesson.write_text(md, encoding="utf-8")
    print(f"filled {filled} output blocks in {lesson.name}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
