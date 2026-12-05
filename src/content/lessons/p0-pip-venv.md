## What, why and how

**What.** `pip` is Python's package installer: it downloads packages from the **Python Package Index (PyPI)** and installs them into a Python environment. A **virtual environment** ("venv") is an isolated directory containing its own `python` executable link and its own `site-packages` folder, so each project can have its own package versions.

**Why.** Python's default behaviour is to install packages *globally per interpreter*. Without isolation, Project A needing `pandas 1.5` and Project B needing `pandas 2.2` cannot coexist, and upgrading a package for one project silently breaks another. Data Science projects have deep dependency trees (NumPy → Pandas → scikit-learn → …), so reproducibility depends on pinned, isolated environments.

**How.** For every project:

```bash
python -m venv .venv              # 1. create once per project
source .venv/bin/activate         # 2. activate (macOS/Linux); Windows below
python -m pip install pandas      # 3. install into the venv
python -m pip freeze > requirements.txt   # 4. record exact versions
```

> [!COMPARE]
> You already know this model:
> - **npm**: `node_modules/` in each project is isolation by default; `package.json` lists dependencies; `package-lock.json` pins exact versions.
> - **.NET**: NuGet packages are referenced per project in the `.csproj`, restored to a shared cache, with `packages.lock.json` for pinning.
> - **Python**: isolation is *opt-in*. You create a venv yourself. `requirements.txt` or `pyproject.toml` lists dependencies, and pinned versions (or a lock file) make builds reproducible.

## Installing Python packages with pip

Packages are published on [PyPI](https://pypi.org) (more than 500,000 projects). A package's **distribution name** (what you install) is not always its **import name** (what you write in code):

| Install with | Import as |
| --- | --- |
| `pip install numpy` | `import numpy` |
| `pip install pandas` | `import pandas` |
| `pip install scikit-learn` | `import sklearn` |
| `pip install pillow` | `import PIL` |
| `pip install python-dateutil` | `import dateutil` |
| `pip install beautifulsoup4` | `import bs4` |
| `pip install opencv-python` | `import cv2` |

### Always use `python -m pip`

```bash
python -m pip install requests
```

On a machine with several Pythons (system Python, python.org, Homebrew, Anaconda, a venv), the `pip` command on your `PATH` may belong to a *different* interpreter than `python`. Then you install a package, run your script and still get `ModuleNotFoundError`. `python -m pip` runs the pip module **of that exact interpreter**, so the package lands where your code will look.

### Everyday commands

```bash
python -m pip install pandas                 # latest compatible version
python -m pip install "pandas==2.2.2"        # exact version
python -m pip install "pandas>=2.1,<3"       # version range (quote it: < and > are shell operators)
python -m pip install -U pandas              # upgrade
python -m pip uninstall pandas               # remove
python -m pip list                           # installed packages
python -m pip show pandas                    # version, location, dependencies
python -m pip install -r requirements.txt    # install everything listed in a file
python -m pip install --upgrade pip          # upgrade pip itself
```

### Version specifiers

| Specifier | Meaning | npm equivalent |
| --- | --- | --- |
| `==2.2.2` | exactly this version | `2.2.2` |
| `>=2.1` | at least | `>=2.1` |
| `>=2.1,<3` | range | `>=2.1 <3` |
| `~=2.2.0` | compatible release: `>=2.2.0, <2.3` | `~2.2.0` |
| `!=2.0.1` | exclude a version | — |

### What pip actually installs

Most data packages are distributed as **wheels** (`.whl`): pre-built zip archives, often with compiled C code for your OS and Python version (for example `numpy-1.26.4-cp312-cp312-win_amd64.whl` = CPython 3.12, Windows 64-bit). If no wheel matches your platform, pip falls back to a **source distribution** and tries to compile it, which needs a C compiler and often fails with long error messages. The usual fix is not to install a compiler but to use a Python version for which wheels exist — another reason to avoid brand-new Python releases for Data Science.

You can check from Python whether, and which version of, a package is installed — without importing it:

```python
from importlib.metadata import version, PackageNotFoundError

for name in ["numpy", "pandas", "definitely-not-installed"]:
    try:
        print(name, version(name))
    except PackageNotFoundError:
        print(name, "is not installed")
```

```output
numpy 1.26.4
pandas 2.2.0
definitely-not-installed is not installed
```

(The versions shown are those in this app's in-browser Python; yours will differ. `try`/`except` is covered in Phase 4.)

## Understanding virtual environments

A virtual environment is just a folder. After `python -m venv .venv` on macOS/Linux it contains:

```text
.venv/
├── bin/
│   ├── activate          # shell script that edits PATH
│   ├── python -> /usr/bin/python3.12   # link to the base interpreter
│   └── pip
├── lib/python3.12/site-packages/       # this project's packages
└── pyvenv.cfg            # records the base interpreter's location
```

On Windows, `bin` is named `Scripts` and `lib/python3.12/site-packages` is `Lib\site-packages`.

Key properties:

- The venv **does not copy Python itself**; it points at the base interpreter, which is why creating one takes about a second.
- Each venv is tied to the Python version it was created with. If you upgrade Python from 3.11 to 3.12, create a new venv.
- Venvs are **not portable**. Do not copy them between machines or commit them to Git. Recreate them from `requirements.txt` instead. Add `.venv/` to `.gitignore`.
- A venv is disposable: if it gets into a strange state, delete the folder and recreate it.

You can ask Python whether it is running inside a venv:

```python
import sys

in_venv = sys.prefix != sys.base_prefix
print("inside a virtual environment:", in_venv)
```

`sys.prefix` is the environment's root folder and `sys.base_prefix` is the base installation's. They differ only inside a venv.

## Creating and activating virtual environments

### Create

Run this in your project's root folder. The name `.venv` is a convention that VS Code and most tools detect automatically:

```bash
python -m venv .venv        # Windows (or: py -3.12 -m venv .venv)
python3 -m venv .venv       # macOS / Linux
```

On Debian/Ubuntu, if you get "ensurepip is not available", install the `python3-venv` package first.

### Activate

Activation modifies the current terminal's `PATH` so that `python` and `pip` refer to the venv's copies. The prompt changes to show `(.venv)`.

```powershell
# Windows PowerShell
.venv\Scripts\Activate.ps1
# Windows cmd.exe
.venv\Scripts\activate.bat
```

```bash
# macOS / Linux (bash, zsh)
source .venv/bin/activate
```

> [!WARNING]
> On Windows, PowerShell may refuse with "running scripts is disabled on this system". Allow locally created scripts for your user once with:
> `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned`

Verify that activation worked — the path must point **into** your project's `.venv`:

```bash
python -c "import sys; print(sys.executable)"
```

```text
/home/you/projects/churn/.venv/bin/python
```

### Deactivate and delete

```bash
deactivate          # restore the previous PATH
rm -rf .venv        # macOS/Linux: delete the environment entirely
```

On Windows, delete the folder with `Remove-Item -Recurse -Force .venv`.

### Activation is a convenience, not magic

Activation only changes `PATH` (and sets `VIRTUAL_ENV`). You can always skip it and call the venv's interpreter directly, which is what scripts, cron jobs and CI pipelines usually do:

```bash
.venv/bin/python train.py               # macOS / Linux
.venv\Scripts\python.exe train.py       # Windows
```

> [!TIP]
> In VS Code, after creating `.venv`, run *Python: Select Interpreter* and choose `.venv`. New integrated terminals then activate it automatically, and notebooks can use it as their kernel.

## Understanding requirements.txt

`requirements.txt` is a plain list of packages that pip can install with `-r`. It is the simplest and most common way to share an environment's contents.

```text
# requirements.txt - top-level dependencies
pandas>=2.2,<3
matplotlib>=3.8
scikit-learn==1.5.1
```

`pip freeze` prints every installed package **with its exact version**, including dependencies of dependencies:

```bash
python -m pip freeze > requirements.txt
```

```text
contourpy==1.2.1
cycler==0.12.1
matplotlib==3.9.0
numpy==1.26.4
pandas==2.2.2
python-dateutil==2.9.0.post0
pytz==2024.1
...
```

Two styles, two purposes:

| File style | Content | Good for |
| --- | --- | --- |
| Loose top-level requirements | `pandas>=2.2,<3` | Libraries; projects that want compatible updates |
| Fully pinned (frozen) | every package `==` exact version | Applications, model training and deployment that must be reproducible |

A professional pattern is to keep both: `requirements.in` for the direct dependencies you chose, and a fully pinned `requirements.txt` generated from it by a tool such as `pip-tools` (`pip-compile`) or `uv`. Commit both. This is the same idea as `package.json` plus `package-lock.json`.

> [!DS]
> A model's predictions can change when a library version changes. scikit-learn's defaults, NumPy's random number generation and Pandas' handling of dtypes have all changed between versions. Pin exact versions for anything that trains or serves a model, and record them with the model artefact.

## Introduction to pyproject.toml

`pyproject.toml` is the modern, standard configuration file for a Python project (PEP 517, 518 and 621). It plays the role of `package.json` or a `.csproj`: project metadata, dependencies, and settings for tools such as pytest, Ruff and mypy, all in one file.

```toml
[project]
name = "churn-model"
version = "0.1.0"
description = "Customer churn prediction"
requires-python = ">=3.11"
dependencies = [
    "pandas>=2.2,<3",
    "scikit-learn>=1.5",
    "matplotlib>=3.8",
]

[project.optional-dependencies]
dev = ["pytest>=8", "ruff>=0.5", "jupyter"]

[build-system]
requires = ["setuptools>=69"]
build-backend = "setuptools.build_meta"

[tool.pytest.ini_options]
testpaths = ["tests"]

[tool.ruff]
line-length = 100
```

With this file in place, inside an active venv:

```bash
python -m pip install -e ".[dev]"
```

- `-e` (*editable*) installs your project so that `import churn_model` works from anywhere in the venv, while changes to your source files take effect immediately without reinstalling.
- `.[dev]` means "this project, plus its `dev` optional dependencies".

TOML syntax in brief: `[section]` headers, `key = value` pairs, strings in quotes, arrays in `[...]`. Python 3.11+ can read TOML with the standard-library `tomllib` module:

```python
import tomllib

text = """
[project]
name = "churn-model"
dependencies = ["pandas>=2.2,<3", "scikit-learn>=1.5"]
"""
config = tomllib.loads(text)
print(config["project"]["name"])
print(len(config["project"]["dependencies"]))
```

```output
churn-model
2
```

`pyproject.toml` declares *compatible* versions; it does not lock them. Pair it with a lock file or a frozen `requirements.txt` for exact reproducibility.

### Modern tools you will hear about

- **uv** — a very fast drop-in replacement for pip, venv and pip-tools, written in Rust (`uv venv`, `uv pip install`, `uv lock`). It is increasingly common.
- **Poetry** and **PDM** — project managers that create venvs, resolve dependencies and write lock files from `pyproject.toml`.
- **conda / mamba** — environment *and* package manager from the Anaconda ecosystem. They can install non-Python libraries (CUDA, GDAL, MKL).

They all build on the same ideas — isolated environments, declared dependencies, pinned versions — so learn plain `venv` and `pip` first.

## Examples

### Basic: start a new analysis project

```bash
mkdir sales-analysis && cd sales-analysis
python -m venv .venv
source .venv/bin/activate                  # Windows: .venv\Scripts\Activate.ps1
python -m pip install --upgrade pip
python -m pip install pandas matplotlib jupyter
python -m pip freeze > requirements.txt
echo ".venv/" >> .gitignore
```

### Intermediate: reproduce a colleague's environment

```bash
git clone https://github.com/example-org/churn-model.git
cd churn-model
python -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt
python -m pytest            # confirm the environment works
```

### Real-world Data Science: a reproducibility check

Record the exact environment next to a model's results so they can be explained later. This uses only the standard library:

```python
import json
import platform
import sys
from importlib.metadata import version

env = {
    "python": f"{sys.version_info.major}.{sys.version_info.minor}",
    "implementation": platform.python_implementation(),
    "numpy": version("numpy"),
    "pandas": version("pandas"),
}
print(json.dumps(env, indent=2))
```

```output
{
  "python": "3.12",
  "implementation": "CPython",
  "numpy": "1.26.4",
  "pandas": "2.2.0"
}
```

In a real project, write this JSON next to the saved model file. Phase 19 covers experiment tracking tools such as MLflow, which do this automatically.

## Comparisons with other languages

| Concept | Python | Node.js | .NET |
| --- | --- | --- | --- |
| Registry | PyPI | npm registry | nuget.org |
| Installer | `pip` (or `uv`) | `npm` / `pnpm` / `yarn` | `dotnet add package` |
| Isolation | venv — **you create it** | `node_modules` per project — automatic | per-project references — automatic |
| Manifest | `pyproject.toml` / `requirements.txt` | `package.json` | `.csproj` |
| Lock file | frozen `requirements.txt`, `uv.lock`, `poetry.lock` | `package-lock.json` | `packages.lock.json` |
| Dev dependencies | `[project.optional-dependencies] dev` | `devDependencies` | `PrivateAssets` / test projects |
| Run a tool | `python -m pytest` | `npx jest` | `dotnet test` |

## Common mistakes

1. **Installing into the wrong interpreter.** `pip install` succeeds but `import` fails. Use `python -m pip`, and check `sys.executable`.
2. **Forgetting to activate** the venv in a new terminal, then installing globally.
3. **Committing `.venv/`** to Git. It is large, platform-specific and not relocatable.
4. **Unpinned dependencies for a model.** "Works on my machine" becomes "the model's accuracy changed" six months later.
5. **Confusing install name and import name** (`pip install sklearn` installs a deprecated dummy package; the real one is `scikit-learn`).
6. **Using `sudo pip`** on Linux or macOS, which breaks the system Python.
7. **Typos in package names.** Attackers publish look-alike packages ("typosquatting"), such as `reqeusts`. Check the spelling and the PyPI page before installing unfamiliar packages.
8. **Not quoting version ranges** in the shell: `pip install pandas>=2` redirects output to a file named `=2`. Write `"pandas>=2"`.

## Under the hood

- **How `import` finds packages.** Python searches the directories in `sys.path` in order. Inside a venv, that list contains the venv's `site-packages` instead of the global one — that is the whole isolation mechanism. `pyvenv.cfg` tells the interpreter at start-up that it is running in a venv.
- **Activation** prepends `.venv/bin` (or `.venv\Scripts`) to `PATH`, sets `VIRTUAL_ENV`, and changes the prompt. Nothing else.
- **Dependency resolution.** pip has a backtracking resolver: it finds a set of versions that satisfies every package's constraints, or fails with `ResolutionImpossible`, naming the conflict.
- **Wheel tags** such as `cp312-cp312-manylinux_2_17_x86_64` encode Python version, ABI and platform, which is how pip picks a pre-built binary.
- **Editable installs** add a link (a `.pth` file or import hook) in `site-packages` pointing at your source directory instead of copying the code.

```python
import sys

site_dirs = [p for p in sys.path if p.endswith("site-packages")]
print(len(site_dirs) >= 1)
```

```output
True
```

## Interview questions

1. **Why use virtual environments?** To isolate each project's dependencies so different projects can use different versions, and so environments can be reproduced exactly from a requirements file.
2. **What is the difference between `requirements.txt` and `pyproject.toml`?** `requirements.txt` is a list of packages for pip to install, often fully pinned. `pyproject.toml` is the standard project configuration: metadata, declared dependencies (usually ranges), optional extras, build system and tool settings.
3. **Why prefer `python -m pip` over `pip`?** It guarantees packages are installed for the interpreter you are actually going to run.
4. **How do you make a model's training environment reproducible?** Pin exact versions (a lock file or `pip freeze`), record the Python version, fix random seeds, version the data, and ideally build the environment in a container.
5. **What happens when you activate a venv?** The venv's `bin`/`Scripts` directory is prepended to `PATH` and `VIRTUAL_ENV` is set. Isolation itself comes from the venv interpreter's `sys.path`.

## Summary

- `pip` installs packages from PyPI. Always run it as `python -m pip`.
- A venv is a per-project folder (`.venv`) with its own `site-packages`. Create it with `python -m venv .venv`, activate it per terminal, and never commit it.
- `requirements.txt` lists packages; `pip freeze` pins exact versions. `pyproject.toml` is the modern project manifest with dependencies and tool configuration.
- Pin exact versions for anything that trains or serves models.
- Tools such as uv, Poetry and conda build on the same concepts.

**Next:** notebooks, Google Colab, troubleshooting installs and laying out a Data Science project.
