## What, why and how

**What.** A **Jupyter notebook** (`.ipynb`) is a document made of **cells**. Some cells contain code and some contain Markdown text, and the outputs of code cells (tables, charts, errors) are saved inside the document. The code runs in a separate process called a **kernel**, which keeps variables in memory between cells.

**Why.** Data work is exploratory: load data, look at it, plot it, adjust, repeat. A notebook keeps the code, the results and your explanation side by side, and lets you rerun a single step without reloading a 2 GB file. Notebooks are the standard medium for exploration, analysis reports, teaching and sharing results with non-engineers.

**How.** Install Jupyter into your project venv and start it:

```bash
source .venv/bin/activate            # Windows: .venv\Scripts\Activate.ps1
python -m pip install jupyterlab
jupyter lab                          # opens http://localhost:8888 in your browser
```

Or open any `.ipynb` file in VS Code with the Jupyter extension installed. Both use the same file format and kernels.

> [!WARNING]
> Notebooks trade software-engineering discipline for interactivity. The biggest risk — **hidden state from out-of-order execution** — is explained below. Professional data scientists explore in notebooks and move stable code into `.py` modules with tests.

## Introduction to Jupyter Notebook

The name combines **Ju**lia, **Pyt**hon and **R**, the first three supported languages. The ecosystem has several front ends, all reading the same `.ipynb` format:

| Front end | What it is |
| --- | --- |
| **JupyterLab** | The current browser-based IDE: file browser, notebooks, terminals, multiple tabs |
| **Jupyter Notebook 7** | The simpler single-document interface |
| **VS Code** | Native notebook editor with IntelliSense, debugging and Git integration |
| **Google Colab** | Hosted notebooks with free (limited) GPUs |
| **Kaggle, Databricks, SageMaker, Azure ML** | Hosted notebook platforms with data and compute attached |

An `.ipynb` file is JSON. Simplified:

```json
{
  "cells": [
    { "cell_type": "markdown", "source": ["# Sales analysis"] },
    { "cell_type": "code", "execution_count": 1,
      "source": ["total = 19.99 * 3\n", "total"],
      "outputs": [{ "output_type": "execute_result", "data": { "text/plain": ["59.97"] } }] }
  ],
  "metadata": { "kernelspec": { "name": "python3" } },
  "nbformat": 4
}
```

Because outputs (including base64-encoded images) are stored in the file, notebooks produce noisy Git diffs. Common remedies are clearing outputs before committing, or tools like `nbstripout` and `jupytext`.

### Essential keyboard shortcuts

Jupyter has two modes. **Edit mode** (typing inside a cell) and **command mode** (press **Esc**; the cell border changes colour).

| Keys | Action |
| --- | --- |
| **Shift+Enter** | Run cell and move to the next |
| **Ctrl+Enter** | Run cell and stay |
| **Esc**, then **A** / **B** | Insert cell above / below |
| **Esc**, then **M** / **Y** | Make cell Markdown / code |
| **Esc**, then **D D** | Delete cell |
| **Esc**, then **0 0** | Restart kernel |
| **Tab** / **Shift+Tab** | Autocomplete / show the function signature |

## Understanding notebook cells and execution order

Each code cell shows `In [n]:`, where `n` is the **execution counter**: the order in which cells were *actually run*, not their position on the page. Running a cell sends its code to the kernel; the kernel executes it in a single shared global namespace — exactly as if you had typed it into one long REPL session.

The last expression in a cell is displayed automatically (like the REPL echo). Use `print()` for anything else you want to see.

### Hidden state: the classic notebook bug

Consider a notebook with three cells, shown here with the execution counters after the author has been working for a while:

```text
In [1]:  price = 100
In [5]:  discount = 0.2
In [4]:  final = price * (1 - discount)
         final
Out[4]:  90.0
```

The page reads top to bottom as "discount 20% → final 80", yet the output says **90**. The counters show what happened: the author first ran `discount = 0.1` (since edited to `0.2` and rerun as cell 5), ran the third cell as execution 4, then changed the second cell and reran only that one. The output of cell 4 is stale.

The same thing can be reproduced in a plain script, which executes in the order the statements appear — which is exactly the order the kernel saw them:

```python
price = 100
discount = 0.1              # executions 2-3: the original cell content
final = price * (1 - discount)
print(final)                # execution 4
discount = 0.2              # execution 5: the edited cell, rerun alone
print(discount, final)      # the page now shows discount 0.2 next to a stale result
```

```output
90.0
0.2 90.0
```

Other hidden-state traps:

- **Deleted cells keep their effects.** If you define `df` in a cell and then delete that cell, `df` still exists in the kernel until restart. The notebook runs for you but fails for a colleague.
- **Mutating cells are not idempotent.** A cell containing `df["price"] = df["price"] * 1.2` increases prices by another 20% *every time* you run it.
- **Imports added late.** A cell at the bottom imports something a cell at the top uses.

> [!TIP]
> Before sharing or committing a notebook, always run **Kernel → Restart Kernel and Run All Cells**. If it runs cleanly from top to bottom with counters 1, 2, 3, …, the notebook is reproducible. Make this a habit as automatic as running the tests before a pull request.

## Markdown cells versus code cells

| | Code cell | Markdown cell |
| --- | --- | --- |
| Contains | Python (sent to the kernel) | Formatted text: headings, lists, links, images, tables, LaTeX maths |
| Running it | Executes code, shows output | Renders the formatting |
| Purpose | Compute | Explain: the question, the method, the conclusions |

Markdown cells support LaTeX maths between dollar signs, which is invaluable for documenting statistics: `$\bar{x} = \frac{1}{n}\sum x_i$` renders as $\bar{x} = \frac{1}{n}\sum x_i$.

A good analysis notebook reads like a short report:

1. **Title and question** (Markdown): what are we trying to find out, and why?
2. **Setup** (code): imports, configuration, data loading.
3. **Sections**, each with a Markdown heading, the code, the output, and a sentence interpreting it.
4. **Conclusions** (Markdown): the answer, its limitations and next steps.

### Magic commands

Lines starting with `%` (line magics) or `%%` (cell magics) are IPython commands, not Python. They work only in notebooks and IPython:

| Magic | Purpose |
| --- | --- |
| `%timeit sum(range(1000))` | Benchmark a statement over many runs |
| `%%time` | Time the whole cell once |
| `%pip install pandas` | Install into **the kernel's** environment (safer than `!pip`) |
| `%who` | List variables defined in the kernel |
| `%load_ext autoreload` then `%autoreload 2` | Reload your `.py` modules automatically when they change |
| `!ls` | Run a shell command |

## Understanding Jupyter kernels

The **kernel** is a separate process that executes your code (for Python, `ipykernel`). The browser or VS Code is just a client that sends code to it and displays the results.

Consequences:

- **Variables live in the kernel**, not in the notebook file. Closing the browser tab does not lose them; restarting the kernel does.
- **Restart** clears all state. **Interrupt** (the ■ button, or **Esc**, **I I**) stops a long-running cell by raising `KeyboardInterrupt`.
- **Kernel died / restarting** usually means the process crashed. The most common cause in Data Science is running out of memory while loading a large dataset.
- The kernel determines **which Python and which packages** are used — not the terminal you launched Jupyter from.

### Using your venv as a kernel

To make a notebook use your project's virtual environment, register the venv as a kernel once:

```bash
source .venv/bin/activate
python -m pip install ipykernel
python -m ipykernel install --user --name churn-venv --display-name "Python (churn)"
```

Then choose *Python (churn)* from the kernel picker in JupyterLab, or select the `.venv` interpreter in VS Code's kernel picker (VS Code detects `.venv` automatically). You can check which interpreter a notebook is using in a cell:

```python
import sys
print(sys.executable)
```

If this does not point into your project's `.venv`, packages you installed there will not be found.

> [!WARNING]
> `!pip install pandas` in a cell runs whichever `pip` the shell finds, which may not be the kernel's Python. Use `%pip install pandas`, which always targets the running kernel.

## Introduction to Google Colab

**Google Colab** ([colab.research.google.com](https://colab.research.google.com)) runs notebooks on Google's servers. Nothing is installed locally; you need only a Google account.

Strengths:

- NumPy, Pandas, scikit-learn, Matplotlib, PyTorch and TensorFlow are pre-installed.
- Free access to a GPU or TPU (*Runtime → Change runtime type*), within usage limits.
- Notebooks are stored in Google Drive and easily shared.

Limitations to understand:

- **The runtime is temporary.** Files you upload or create disappear when the session ends, typically after about 90 minutes idle or 12 hours at most on the free tier. Save results to Google Drive (`from google.colab import drive; drive.mount('/content/drive')`) or download them.
- **Package versions are chosen by Google** and change over time. Pin what matters with `%pip install "pandas==2.2.2"` at the top of the notebook.
- **Data privacy.** Do not upload confidential company or personal data to a personal Colab account. Follow your organisation's policy.

Other hosted options include Kaggle Notebooks (with Kaggle datasets attached), and enterprise platforms such as Databricks, SageMaker Studio and Azure Machine Learning.

## Choosing between scripts, notebooks and interactive shells

| Tool | Best for | Weak at |
| --- | --- | --- |
| **REPL** (`python`, `ipython`) | Quick checks: "what does this function return?" | Anything longer than a few lines |
| **Notebook** | Exploration, visualisation, analysis reports, teaching | Testing, code review, reuse, scheduling, long-running jobs |
| **Script / module** (`.py`) | Reusable functions, pipelines, training jobs, APIs, anything tested or deployed | Seeing intermediate results and charts |

A sound workflow combines them:

1. **Explore** in a notebook.
2. When a piece of logic stabilises — a cleaning function, a feature builder — **move it into a `.py` module** in `src/`, add a test, and import it back into the notebook.
3. **Production** code (scheduled pipelines, model training, APIs) runs as scripts or packages, never as notebooks executed by hand.

VS Code's `# %%` cell markers give a hybrid: a normal `.py` file, diff-friendly and lintable, that you can run cell by cell in the *Interactive Window*:

```python
# %% Load
import pandas as pd
df = pd.read_csv("transactions.csv")

# %% Summarise
print(df.groupby("category")["amount"].sum().round(2).sort_values(ascending=False).head(3))
```

```output
category
Electronics    7748.05
Home           3533.91
Sports         3170.93
Name: amount, dtype: float64
```

When run as a normal script, the `# %%` lines are just comments.

## Troubleshooting common Python installation errors

Work through problems systematically. Almost every issue is one of: **wrong interpreter**, **package not installed in that interpreter**, **PATH**, or **no wheel for this platform**.

### Diagnostic checklist

```bash
python --version
python -c "import sys; print(sys.executable)"
python -m pip --version            # shows which Python this pip belongs to
python -m pip show pandas          # is it installed *here*? where?
```

### Error → cause → fix

| Error | Likely cause | Fix |
| --- | --- | --- |
| `'python' is not recognized` / `command not found` | Not on `PATH` | Reinstall with *Add to PATH*, use `py` (Windows) or `python3` (macOS/Linux) |
| Typing `python` opens the Microsoft Store | Windows app execution alias | Disable the alias in *Settings → Apps → App execution aliases* |
| `ModuleNotFoundError: No module named 'pandas'` | Installed into a different interpreter/venv, or venv not activated | Activate the venv; `python -m pip install pandas`; check the notebook kernel |
| `ImportError: cannot import name 'x' from 'y'` | Version mismatch, or your own file named `y.py` shadows the library | `pip show y`; rename your file; delete `__pycache__` |
| `error: Microsoft Visual C++ 14.0 or greater is required` / `Failed building wheel` | No pre-built wheel for your Python version; pip is compiling from source | Use a Python version with wheels (e.g. 3.12 instead of a brand-new release); upgrade pip |
| `ERROR: ResolutionImpossible` | Two packages require incompatible versions | Read the conflict; relax a pin; use a fresh venv |
| `externally-managed-environment` | Installing into the OS Python (Linux, Homebrew) | Create and use a venv |
| `SSL: CERTIFICATE_VERIFY_FAILED` | Missing certificates (macOS python.org install) or a corporate proxy | Run *Install Certificates.command*; ask IT for the proxy CA bundle (`pip config set global.cert ...`) |
| `Permission denied` when installing | Installing into a system location | Use a venv (never `sudo pip`) |
| PowerShell: `running scripts is disabled` | Execution policy | `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned` |

You can reproduce and read a `ModuleNotFoundError` safely:

```python
try:
    import not_a_real_package
except ModuleNotFoundError as err:
    print(type(err).__name__, "-", err)
```

```output
ModuleNotFoundError - No module named 'not_a_real_package'
```

> [!TIP]
> When asking for help (or searching), include the **full** error text, the output of `python --version` and `sys.executable`, your OS, and how you installed Python. Most "Python is broken" reports are answered by those four facts.

## Organizing a Python Data Science project

A predictable structure makes projects easy to navigate, test and hand over. A widely used layout, adapted from *Cookiecutter Data Science*:

```text
churn-model/
├── README.md               # question, data sources, how to run, results
├── pyproject.toml          # metadata, dependencies, tool configuration
├── requirements.txt        # pinned environment (or uv.lock / poetry.lock)
├── .gitignore              # .venv/, __pycache__/, data/raw/, .ipynb_checkpoints/
├── data/
│   ├── raw/                # original, immutable data (never edited by hand)
│   ├── interim/            # intermediate transformed data
│   └── processed/          # final datasets for modelling
├── notebooks/
│   ├── 01-ab-initial-eda.ipynb      # numbered, with author initials
│   └── 02-ab-feature-ideas.ipynb
├── src/
│   └── churn_model/        # importable package: reusable code lives here
│       ├── __init__.py
│       ├── data.py         # loading and cleaning
│       ├── features.py     # feature engineering
│       └── train.py        # model training entry point
├── tests/
│   └── test_features.py
├── models/                 # serialised models (often git-ignored; stored elsewhere)
└── reports/
    └── figures/            # charts for reports and presentations
```

Principles behind it:

- **Raw data is immutable.** Every transformation is code, so the pipeline can be rerun from scratch.
- **Data and models are not stored in Git** when they are large or sensitive. Use object storage, a data warehouse, or tools such as DVC; document where they live in the README.
- **Notebooks import from `src/`** instead of copy-pasting functions between notebooks.
- **Paths are relative to the project root**, never absolute paths like `C:\Users\me\Desktop\data.csv`.
- **Secrets** (database passwords, API keys) go in environment variables or a `.env` file that is git-ignored — never in notebooks.

You can create the skeleton with a few lines of Python using `pathlib` (covered in Phase 4):

```python
from pathlib import Path
import tempfile

root = Path(tempfile.mkdtemp()) / "churn-model"
folders = ["data/raw", "data/processed", "notebooks", "src/churn_model", "tests", "reports/figures"]
for folder in folders:
    (root / folder).mkdir(parents=True, exist_ok=True)
(root / "src/churn_model/__init__.py").touch()
(root / "README.md").write_text("# Churn model\n")

for path in sorted(root.rglob("*")):
    print(path.relative_to(root).as_posix())
```

```output
README.md
data
data/processed
data/raw
notebooks
reports
reports/figures
src
src/churn_model
src/churn_model/__init__.py
tests
```

## Examples

### Basic: a well-structured first notebook

```text
[Markdown]  # Q1 sales: which categories grew?
            Data: data/raw/transactions.csv (export of 2024-04-01)
[Code]      import pandas as pd
            df = pd.read_csv("data/raw/transactions.csv", parse_dates=["date"])
[Code]      df.head()
[Markdown]  ## Revenue by category
[Code]      df.groupby("category")["amount"].sum().sort_values()
[Markdown]  **Finding:** Electronics is the largest category, at about 43% of revenue...
```

### Intermediate: making a notebook reproducible

Put all configuration at the top so a *Restart and Run All* is deterministic:

```python
import random
import numpy as np

SEED = 42
DATA_PATH = "transactions.csv"
random.seed(SEED)
rng = np.random.default_rng(SEED)
print(rng.integers(0, 100, size=3))
```

```output
[ 8 77 65]
```

With a fixed seed, every run of the notebook draws the same "random" numbers, so sampled results and model splits are repeatable.

### Real-world Data Science: from notebook to module

After exploring, you find yourself copying a cleaning function between notebooks. Move it to `src/churn_model/data.py`:

```python
def clean_city(name):
    """Normalise a free-text city name: trim spaces and use title case."""
    return name.strip().title()

print(clean_city("  manchester "))
```

```output
Manchester
```

Then, in notebooks: `from churn_model.data import clean_city`, with `%autoreload 2` enabled so edits to the module take effect without restarting the kernel. Add `tests/test_data.py` with `assert clean_city(" leeds") == "Leeds"`. The function is now reusable, reviewed and tested.

## Comparisons with other languages

| Concept | Python / Jupyter | C# / .NET | JavaScript / TypeScript |
| --- | --- | --- | --- |
| Notebook | Jupyter, Colab | Polyglot Notebooks (VS Code), .NET Interactive | Observable, Deno Jupyter kernel |
| Persistent interactive state | Kernel | .NET Interactive kernel | Browser console session |
| Project skeleton | Cookiecutter, `src/` layout | `dotnet new` templates | `npm create vite`, Yeoman |
| Reproducible run | Restart & Run All | Clean build | Fresh `npm ci` + build |

Notebooks are niche in C# and JavaScript development but central in Data Science. Expect hiring managers to read your notebooks, so treat them as documents.

## Common mistakes

1. **Running cells out of order** and trusting the outputs. Restart and run all before sharing.
2. **Wrong kernel.** Packages installed in the venv but the notebook uses a different interpreter. Check `sys.executable`.
3. **`!pip install` instead of `%pip install`**, installing into the wrong environment.
4. **Giant notebooks** of 300 cells with copy-pasted functions. Move reusable code into modules.
5. **Absolute paths** (`C:/Users/me/...`) that break on every other machine.
6. **Committing large outputs, data or secrets** in `.ipynb` files.
7. **Relying on Colab's temporary storage** and losing work when the runtime resets.
8. **Editing raw data by hand** in Excel instead of transforming it in code.

## Under the hood

- Jupyter uses a **client–kernel architecture** over the Jupyter messaging protocol (ZeroMQ sockets). The front end sends `execute_request` messages; the kernel replies with streams, display data and results. That is why the same kernel can serve JupyterLab, VS Code or a console.
- The Python kernel is **IPython**, an enhanced REPL providing magics, rich display (`_repr_html_` is how DataFrames render as tables), tab completion and `display()`.
- A cell's last expression is displayed because IPython compiles it in a special mode; adding a trailing semicolon (`plt.plot(x);`) suppresses the display.
- `.ipynb_checkpoints/` folders hold autosaved copies. Git-ignore them.
- Kernels are listed by `jupyter kernelspec list`; each is a small `kernel.json` pointing at a Python executable.

## Interview questions

1. **What is hidden state in a notebook, and how do you avoid it?** Kernel variables that do not match the code currently on the page, caused by running cells out of order, editing or deleting cells. Avoid it with Restart and Run All, idempotent cells and moving logic into modules.
2. **What is a Jupyter kernel?** The separate process that executes code and holds variables; the notebook UI is a client.
3. **When would you use a script instead of a notebook?** For reusable, tested, reviewed or scheduled code: pipelines, training jobs, APIs.
4. **How do you structure a Data Science project?** Immutable raw data, code in an importable `src/` package, numbered exploratory notebooks, tests, pinned dependencies and a README explaining how to reproduce results.
5. **A package is installed but the notebook says `ModuleNotFoundError`. How do you debug it?** Compare `sys.executable` in the notebook with the environment where it was installed; select the right kernel or `%pip install` into the kernel.

## Summary

- Notebooks combine code, outputs and narrative. The kernel holds state and executes cells in the order *you* run them.
- Execution counters reveal the real order. Restart and Run All before trusting or sharing results.
- Register your venv as a kernel with `ipykernel`; use `%pip`, not `!pip`.
- Colab gives free hosted notebooks with GPUs, but temporary storage and Google-chosen package versions.
- Explore in notebooks; move stable code into tested modules.
- Most installation problems are the wrong interpreter, PATH, or missing wheels. Diagnose with `python --version`, `sys.executable` and `python -m pip show`.
- Use a standard project layout: `data/raw` (immutable), `notebooks/`, `src/<package>/`, `tests/`, `pyproject.toml`, README.

**Phase 0 complete.** Next, Phase 1 teaches the Python language itself, starting with how programs are structured.
