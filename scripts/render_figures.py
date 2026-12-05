#!/usr/bin/env python3
"""Render lesson figures: run every ```python block of a lesson (same conditions as the verifier) and copy any
.png / .json files it writes into public/figures/<lesson-id>/, where the lesson embeds them with
![caption](/figures/<lesson-id>/name.png) or a ```plotly fence. Fails if any block raises.

    .venv-verify/bin/python scripts/render_figures.py p8-matplotlib-seaborn
"""
import os
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
import verify_python_examples as v  # noqa: E402


def main() -> int:
    lesson_id = sys.argv[1]
    md = (v.LESSONS / f"{lesson_id}.md").read_text(encoding="utf-8")
    out_dir = v.ROOT / "public" / "figures" / lesson_id
    out_dir.mkdir(parents=True, exist_ok=True)
    data_dir = Path(tempfile.mkdtemp(prefix="dsa-data-"))
    subprocess.run(["npx", "--yes", "vite-node", "scripts/dump-datasets.ts", str(data_dir)], cwd=v.ROOT, check=True, capture_output=True)
    (data_dir / "sitecustomize.py").write_text(v.SITECUSTOMIZE)
    produced, failures = [], 0
    for lang, code, line, _ in v.blocks(md):
        if lang != "python" or ("savefig(" not in code and "write_json(" not in code):
            continue
        with tempfile.TemporaryDirectory(prefix="dsa-fig-") as wd:
            for f in data_dir.iterdir():
                if f.suffix == ".csv":
                    shutil.copy(f, wd)
            (Path(wd) / "main.py").write_text(code + "\n", encoding="utf-8")
            env = {**os.environ, "PYTHONPATH": str(data_dir), "PYTHONHASHSEED": "0", "MPLBACKEND": "AGG"}
            proc = subprocess.run([sys.executable, "main.py"], cwd=wd, env=env, capture_output=True, text=True, timeout=120)
            if proc.returncode != 0:
                failures += 1
                print(f"✗ block at line {line} failed:\n{proc.stderr[-1500:]}")
                continue
            for f in Path(wd).iterdir():
                if f.suffix in {".png", ".json"}:
                    shutil.copy(f, out_dir / f.name)
                    produced.append(f"{f.name} ({f.stat().st_size // 1024} KB)")
    print(f"{len(produced)} figures -> {out_dir.relative_to(v.ROOT)}: {', '.join(produced)}")
    return 1 if failures else 0


if __name__ == "__main__":
    sys.exit(main())
