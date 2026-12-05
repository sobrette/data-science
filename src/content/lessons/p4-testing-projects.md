## What, why and how

**What.** This chapter covers the engineering practices that turn analysis code into something you and others can trust and re-run:

- **Unit testing with pytest**: test functions, fixtures, parametrisation and testing data code.
- **Managing dependencies**: `requirements.txt`, `pyproject.toml`, pinning and lock files.
- **Reproducible environments**: virtual environments, conda, Docker and random seeds.
- **Project organisation**: a standard Data Science layout and the `src` layout.
- **Converting notebooks into Python scripts**: from exploration to a tested pipeline.

**Why.** As a software engineer, you already know why tests and dependency management matter. What is different in Data Science:

- **Silent failure is the norm.** A bug in a feature calculation produces a plausible number, not a crash. Tests on small, known inputs are how you catch it.
- **"It worked in my notebook" is the default state.** Hidden state, out-of-order cells and unpinned versions make results irreproducible. Reproducing a model six months later requires the exact code, data, environment and random seeds.
- **Many Data Science teams have weak engineering habits.** Bringing yours is one of your biggest advantages as a software engineer moving into Data Science.

**How.** Start with pytest on pure functions, extend it to data code, then pin the environment, organise the repository, and finally refactor a notebook into a module with tests.

## Unit testing with pytest

**pytest** is the de facto standard test runner for Python. NumPy, Pandas and scikit-learn all use it. It needs no classes and no special assertion methods: a test is a function whose name starts with `test_`, and it uses the plain `assert` statement.

```text
# src/metrics.py
def precision(tp, fp):
    if tp + fp == 0:
        return 0.0
    return tp / (tp + fp)

# tests/test_metrics.py
from metrics import precision

def test_precision_basic():
    assert precision(tp=8, fp=2) == 0.8

def test_precision_no_predictions():
    assert precision(tp=0, fp=0) == 0.0
```

Run it from the project root:

```text
python -m pytest             # discover and run all tests
python -m pytest -q          # quieter output
python -m pytest -k precision  # only tests whose names match
python -m pytest -x          # stop at the first failure
python -m pytest --lf        # re-run only the last failures
```

pytest **discovers** files named `test_*.py` or `*_test.py`, and inside them functions named `test_*` (and methods of classes named `Test*`).

In this chapter's runnable examples, the test file is written from Python and pytest is started with `pytest.main()`, which does the same as running `pytest` in a terminal. (The playground loads pytest automatically.)

### Assertion rewriting: readable failures

When a plain `assert` fails, pytest shows the values involved. It rewrites the assert statements in test files to capture them:

```python
from pathlib import Path
import pytest

Path("test_demo.py").write_text('''
def mean(xs):
    return sum(xs) / len(xs)

def test_mean():
    assert mean([1, 2, 3]) == 2

def test_mean_bug():
    assert mean([1, 2, 3, 4]) == 2
''')
exit_code = pytest.main(["-q", "-p", "no:cacheprovider", "test_demo.py"])
print("exit code:", int(exit_code))
```

```output
.F ...[100%]
... FAILURES ...
... test_mean_bug ...

    def test_mean_bug():
>       assert mean([1, 2, 3, 4]) == 2
E       assert 2.5 == 2
E        +  where 2.5 = mean([1, 2, 3, 4])

test_demo.py:9: AssertionError
... short test summary info ...
FAILED test_demo.py::test_mean_bug - assert 2.5 == 2
1 failed, 1 passed in ...s
exit code: 1
```

Each `.` is a passing test and each `F` a failure. The report shows the failing line (`>`) and the computed value (`2.5`). The exit code is non-zero, so CI systems mark the build as failed.

> [!COMPARE]
> This plays the role of xUnit/NUnit in C# (`[Fact]`, `Assert.Equal`) and Jest/Vitest in JavaScript (`test()`, `expect().toBe()`). pytest needs no assertion library at all, because of assertion rewriting. Python's built-in `unittest` module is the xUnit-style alternative; pytest can run `unittest` tests too.

### Testing exceptions and floating point

```python
from pathlib import Path
import pytest

Path("test_stats.py").write_text('''
import math
import pytest

def zscore(x, mean, sd):
    if sd <= 0:
        raise ValueError("sd must be positive")
    return (x - mean) / sd

def test_zscore_value():
    assert zscore(13, 10, 2) == 1.5

def test_zscore_rejects_zero_sd():
    with pytest.raises(ValueError, match="sd must be positive"):
        zscore(1, 1, 0)

def test_float_sum():
    assert 0.1 + 0.2 != 0.3                      # binary floating point
    assert 0.1 + 0.2 == pytest.approx(0.3)       # relative tolerance 1e-6
    assert math.isclose(0.1 + 0.2, 0.3)
''')
print(int(pytest.main(["-q", "-p", "no:cacheprovider", "test_stats.py"])))
```

```output
... [100%]
3 passed in ...s
0
```

- `pytest.raises(E, match=regex)` asserts that the block raises `E` with a matching message. The test fails if nothing is raised.
- **Never compare floats with `==`** in tests of numerical code. Use `pytest.approx`, `math.isclose` or `numpy.testing.assert_allclose`.

### Parametrised tests

One test function, many cases. Each case is reported separately:

```python
from pathlib import Path
import pytest

Path("test_parse.py").write_text('''
import pytest

def parse_amount(text):
    text = text.strip().replace("$", "").replace(",", "")
    return float(text) if text else None

@pytest.mark.parametrize("raw, expected", [
    ("12.50", 12.5),
    ("$1,234.00", 1234.0),
    ("  7 ", 7.0),
    ("", None),
])
def test_parse_amount(raw, expected):
    assert parse_amount(raw) == expected
''')
print(int(pytest.main(["-v", "-p", "no:cacheprovider", "test_parse.py"])))
```

```output
... test session starts ...
...
collecting ... collected 4 items

test_parse.py::test_parse_amount[12.50-12.5] PASSED ...[ 25%]
test_parse.py::test_parse_amount[$1,234.00-1234.0] PASSED ...[ 50%]
test_parse.py::test_parse_amount[  7 -7.0] PASSED ...[ 75%]
test_parse.py::test_parse_amount[-None] PASSED ...[100%]

... 4 passed in ...s ...
0
```

Parametrisation is ideal for data cleaning functions: every weird input you meet in production becomes one more line in the table.

### Fixtures

A **fixture** provides test data or resources. A test requests a fixture by naming it as a parameter, and pytest injects it, much like dependency injection in ASP.NET. Fixtures can create objects, temporary files or database connections, with setup and teardown around a `yield`:

```python
from pathlib import Path
import pytest

Path("test_loader.py").write_text('''
import csv
import pytest

def load_amounts(path):
    with open(path, newline="") as f:
        return [float(r["amount"]) for r in csv.DictReader(f) if r["amount"]]

@pytest.fixture
def sample_csv(tmp_path):                      # tmp_path: a built-in fixture
    path = tmp_path / "sample.csv"
    path.write_text("id,amount\\n1,10.5\\n2,\\n3,4.5\\n")
    return path

def test_skips_missing(sample_csv):
    assert load_amounts(sample_csv) == [10.5, 4.5]

def test_total(sample_csv):
    assert sum(load_amounts(sample_csv)) == 15.0
''')
print(int(pytest.main(["-q", "-p", "no:cacheprovider", "test_loader.py"])))
```

```output
.. ...[100%]
2 passed in ...s
0
```

Useful built-in fixtures:

| Fixture | Provides |
| --- | --- |
| `tmp_path` | a fresh temporary directory (`pathlib.Path`) per test |
| `monkeypatch` | temporarily replace attributes, environment variables or dict items |
| `capsys` | capture `print` output |
| `caplog` | capture log records |

Fixtures shared by many test files go in a `conftest.py` file, which pytest loads automatically.

### Testing Data Science code

Data code is testable when its logic lives in **functions that take data and return data**. What to test:

- **Transformations on tiny hand-made inputs** where you know the right answer: three rows, not three million.
- **Edge cases**: empty input, all missing values, a single row, duplicate keys, negative values, unseen categories.
- **Invariants**: the row count after a left join equals the left side; probabilities sum to 1; no NaN after imputation; the target column is not among the features.
- **Shapes and dtypes**: the feature matrix has the expected columns, in the expected order.

```python
from pathlib import Path
import pytest

Path("test_features.py").write_text('''
import pandas as pd
import pandas.testing as pdt

def add_features(df):
    out = df.copy()
    out["amount"] = out["amount"].fillna(out["amount"].median())
    out["is_large"] = out["amount"] > 100
    return out

def test_add_features_small_frame():
    df = pd.DataFrame({"amount": [50.0, None, 300.0]})
    expected = pd.DataFrame({"amount": [50.0, 175.0, 300.0], "is_large": [False, True, True]})
    pdt.assert_frame_equal(add_features(df), expected)

def test_does_not_mutate_input():
    df = pd.DataFrame({"amount": [1.0, None]})
    add_features(df)
    assert df["amount"].isna().sum() == 1

def test_invariants():
    df = pd.DataFrame({"amount": [5.0, None, None, 500.0]})
    out = add_features(df)
    assert len(out) == len(df)
    assert out["amount"].notna().all()
''')
print(int(pytest.main(["-q", "-p", "no:cacheprovider", "-W", "ignore::DeprecationWarning", "test_features.py"])))
```

```output
... [100%]
3 passed in ...s
0
```

(`-W ignore::DeprecationWarning` hides a notice that Pandas 2.2 prints when the optional `pyarrow` package is not installed. pytest shows warnings in a summary section by default, which is usually what you want.)

`pandas.testing.assert_frame_equal` compares values, dtypes, column names and the index, and prints a precise diff on failure. NumPy's equivalent is `numpy.testing.assert_allclose`.

> [!DS]
> Some things are not unit-testable: "is the model good?" is an evaluation question, answered with validation metrics (Phase 14), not with `assert`. But you can still test that training runs end to end on 50 rows, that predictions have the right shape, and that a fixed seed gives identical results twice.

## Managing dependencies

A project's dependencies must be **declared** so that anyone can recreate the environment. There are two levels:

1. **Abstract requirements**: what the project needs, with compatible version ranges, for example `pandas>=2.1,<3`.
2. **Locked versions**: the exact versions of every package, including transitive dependencies, that are known to work together, for example `pandas==2.2.0`, `numpy==1.26.4`, `pytz==2024.1` and so on.

### requirements.txt

The classic format is a text file with one requirement per line:

```text
# requirements.txt
pandas==2.2.0
numpy==1.26.4
scikit-learn==1.4.2
matplotlib>=3.8,<4
```

```text
python -m pip install -r requirements.txt       # install
python -m pip freeze > requirements.txt         # snapshot everything installed, pinned
```

`pip freeze` pins **everything** in the environment, including tools you installed once to try out. A better workflow keeps the short, human-edited list separate from the generated lock file. **pip-tools** does this: you edit `requirements.in` and run `pip-compile` to generate a fully pinned `requirements.txt`.

### pyproject.toml

Modern Python projects describe themselves in **`pyproject.toml`** (PEP 621), the equivalent of `package.json` or a `.csproj`:

```text
[project]
name = "churn"
version = "0.1.0"
requires-python = ">=3.11"
dependencies = [
    "pandas>=2.1,<3",
    "scikit-learn>=1.4,<2",
]

[project.optional-dependencies]
dev = ["pytest>=8", "ruff", "mypy", "jupyterlab"]

[build-system]
requires = ["setuptools>=68"]
build-backend = "setuptools.build_meta"

[tool.pytest.ini_options]
testpaths = ["tests"]
```

```text
python -m pip install -e ".[dev]"     # editable install of your project plus dev tools
```

The **editable install** (`-e`) puts your package on `sys.path` while pointing at your source folder. Your edits take effect immediately, and both notebooks and tests can `import churn` from anywhere, with no `sys.path.append` hacks.

### Tools you will meet

| Tool | What it adds | Analogy |
| --- | --- | --- |
| `pip` + `venv` | the built-in baseline | `npm` without a lock file |
| **pip-tools** | `requirements.in` → pinned `requirements.txt` | `package.json` → `package-lock.json` |
| **uv** | a very fast pip/venv/lock replacement (`uv.lock`) | `pnpm` |
| **Poetry** / **PDM** | dependency resolution, a lock file, building and publishing | `npm`/`yarn` with a lock file |
| **conda** / **mamba** | installs non-Python binaries too (CUDA, MKL, GDAL); `environment.yml` | — |

The specific tool matters less than the principle: **commit a lock file**, and recreate environments from it rather than from memory.

> [!COMPARE]
> In npm and NuGet, the lock file is created automatically and committed by default. Python's built-in `pip` has no lock file; a pinned `requirements.txt` or a tool's lock file fills that role. Python environments are also **per interpreter**, not per folder like `node_modules`, which is why activating the right virtual environment matters.

## Reproducible Python environments

A result is reproducible when someone else, or you in a year, can re-run the code and get the same numbers. That requires the same:

| Ingredient | How to pin it |
| --- | --- |
| Code | git commit hash |
| Python version | `requires-python`, `.python-version`, or the Docker base image |
| Packages | lock file (`requirements.txt` with `==`, `uv.lock`, `poetry.lock`) |
| System libraries | conda environment or a Docker image |
| Data | immutable snapshots, versioned files (DVC, lakeFS), or recorded query plus date |
| Randomness | explicit seeds |
| Configuration | config files under version control, not hard-coded values in notebooks |

### Random seeds

Many Data Science operations are random: train/test splits, sampling, bootstrapping, weight initialisation, random forests. Seed them explicitly, and pass the generator or seed through your code instead of relying on global state:

```python
import random
import numpy as np

random.seed(42)
print([random.randint(1, 100) for _ in range(5)])
random.seed(42)
print([random.randint(1, 100) for _ in range(5)])

rng = np.random.default_rng(42)          # modern NumPy: a local generator object
print(rng.integers(1, 100, size=5))
print(np.random.default_rng(42).integers(1, 100, size=5))
```

```output
[82, 15, 4, 95, 36]
[82, 15, 4, 95, 36]
[ 9 77 65 44 43]
[ 9 77 65 44 43]
```

In scikit-learn, pass `random_state=42` (or a NumPy generator) to every estimator and splitter that has the parameter. Seeds make runs repeatable, but do not tune them: picking the seed that gives the best score is a form of overfitting.

### Docker

When system libraries, an operating-system version or GPU drivers matter, a container image freezes the whole environment:

```text
FROM python:3.12-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY src/ src/
CMD ["python", "-m", "churn.score"]
```

Phase 19 uses Docker to serve models.

## Python project organization

A common layout for Data Science projects, based on the *Cookiecutter Data Science* template:

```text
churn-model/
├── README.md               how to set up, run and reproduce
├── pyproject.toml          metadata, dependencies, tool config
├── requirements.txt        locked versions (or uv.lock / poetry.lock)
├── .gitignore              data/, .venv/, __pycache__/, .ipynb_checkpoints/
├── data/
│   ├── raw/                immutable input data (often not in git)
│   ├── interim/            intermediate transformed data
│   └── processed/          final modelling datasets
├── notebooks/              exploration: 01-eda.ipynb, 02-baseline.ipynb
├── src/
│   └── churn/              the importable package
│       ├── __init__.py
│       ├── config.py       paths, constants, parameters
│       ├── data.py         loading and cleaning
│       ├── features.py     feature engineering
│       ├── train.py        training entry point (main guard)
│       └── evaluate.py
├── tests/
│   ├── conftest.py
│   ├── test_data.py
│   └── test_features.py
├── models/                 serialised models (or a model registry)
└── reports/figures/        generated charts for reports
```

Principles:

- **Raw data is read-only.** Every derived file can be regenerated by code.
- **Notebooks import from `src/`**; they do not define the core logic.
- **One way to run things**, documented in the README, such as `python -m churn.train`, or a `Makefile` or `justfile`.
- **The `src` layout** (package inside `src/`) forces you to install the package (`pip install -e .`) before importing it. Tests then run against the installed package, not against whatever happens to be in the current directory, which catches packaging mistakes early.
- **Never commit secrets or large data.** Use environment variables or a `.env` file listed in `.gitignore`, and data versioning tools for large files.

## Converting notebooks into Python scripts

Notebooks are excellent for exploration and poor for production. Their weaknesses:

- **Hidden state**: cells run out of order, and variables persist after their cell is deleted.
- **Diffs are hard to review**, because `.ipynb` files are JSON with embedded outputs.
- **Testing and reuse are awkward.**
- **They are hard to schedule and parametrise.**

The refactoring path:

1. **Restart the kernel and run all cells.** If the notebook fails, fix it first; you need a known-good baseline.
2. **Export the code**: `jupyter nbconvert --to script analysis.ipynb` produces `analysis.py`. Alternatively, **jupytext** keeps a paired `.py` version of every notebook in sync, which also makes diffs readable.
3. **Group the cells into functions** with clear inputs and outputs (`load`, `clean`, `build_features`, `train`, `evaluate`). Replace globals with parameters, and move constants and paths into a config module.
4. **Move the functions into a package** (`src/churn/`), and add a `main()` behind the main guard with `argparse` options.
5. **Write tests** for the cleaning and feature functions, using small inputs.
6. **Let the notebook import the package.** It keeps the exploration and the narrative charts, while the logic lives in tested code.

> [!TIP]
> `nbstripout` (as a git filter) or `jupyter nbconvert --clear-output` removes outputs before committing, which keeps diffs small and avoids committing data samples by accident. **papermill** runs notebooks with parameters, if a notebook must be part of a scheduled pipeline.

## Examples

### Basic: a test that catches a real bug

The function below computes a percentage change. One parametrised test reveals that it crashes on a zero baseline:

```python
from pathlib import Path
import pytest

Path("test_growth.py").write_text('''
import pytest

def pct_change(old, new):
    return (new - old) / old * 100

@pytest.mark.parametrize("old, new, expected", [(100, 110, 10.0), (50, 25, -50.0), (0, 10, None)])
def test_pct_change(old, new, expected):
    assert pct_change(old, new) == expected
''')
print(int(pytest.main(["-q", "--tb=line", "-p", "no:cacheprovider", "test_growth.py"])))
```

```output
..F ...[100%]
... FAILURES ...
...test_growth.py:5: ZeroDivisionError: division by zero
... short test summary info ...
FAILED test_growth.py::test_pct_change[0-10-None] - ZeroDivisionError: ...
1 failed, 2 passed in ...s
1
```

`--tb=line` gives one-line failure reports, and the final `1` is the exit code: at least one test failed. The fix is a design decision, not just code: should a change from zero be `None`, infinity or an error? The test forces the decision to be made explicitly, and it records the decision once made.

### Intermediate: a fixture with known data and an invariant test

A small CSV with hand-checked answers in a fixture, unit tests against it, and one **integration test** against the real file that checks an invariant: the category totals must add up to the overall total.

```python
from pathlib import Path
import pytest

Path("revenue.py").write_text('''
import csv
from collections import defaultdict

def revenue_by(path, key):
    totals = defaultdict(float)
    with open(path, newline="", encoding="utf-8") as f:
        for row in csv.DictReader(f):
            if row["amount"]:
                totals[row[key]] += float(row["amount"])
    return dict(totals)
''')

Path("test_revenue.py").write_text('''
import csv
import pytest
from revenue import revenue_by

@pytest.fixture
def tiny_csv(tmp_path):
    p = tmp_path / "t.csv"
    p.write_text(
        "transaction_id,category,amount\\n"
        "1,Books,10.00\\n"
        "2,Books,5.50\\n"
        "3,Home,\\n"
        "4,Home,20.00\\n"
    )
    return p

def test_known_totals(tiny_csv):
    assert revenue_by(tiny_csv, "category") == {"Books": 15.5, "Home": 20.0}

def test_missing_amounts_are_skipped(tiny_csv):
    assert sum(revenue_by(tiny_csv, "category").values()) == 35.5

def test_real_file_reconciles():
    by_cat = revenue_by("transactions.csv", "category")
    with open("transactions.csv", newline="") as f:
        total = sum(float(r["amount"]) for r in csv.DictReader(f) if r["amount"])
    assert sum(by_cat.values()) == pytest.approx(total)
    assert len(by_cat) == 6
''')
print(int(pytest.main(["-q", "-p", "no:cacheprovider", "test_revenue.py"])))
```

```output
... [100%]
3 passed in ...s
0
```

The fixture's numbers are small enough to check in your head, which is the point: the expected values come from **you**, not from running the code. The reconciliation test would catch, for example, a refactoring that accidentally dropped a category.

### Real-world Data Science: refactoring a notebook cell into a tested module

A typical exploratory notebook cell mixes loading, cleaning, global state and output:

```text
# notebook cell 7 (before)
df = pd.read_csv("../data/raw/transactions.csv")
df = df[df.amount.notna()]
df["month"] = df.date.str[:7]
df["amount"] = df.amount.clip(upper=df.amount.quantile(0.99))
monthly = df.groupby("month").amount.sum()
monthly.plot()
```

After refactoring, the logic lives in a package as small functions with parameters, the notebook just calls them, and tests pin down the behaviour, including an edge case the notebook never handled:

```python
from pathlib import Path
import pytest

pkg = Path("txn")
pkg.mkdir(exist_ok=True)
(pkg / "__init__.py").write_text("")
(pkg / "clean.py").write_text('''
"""Cleaning steps for the transactions data."""
import pandas as pd

def drop_missing_amounts(df: pd.DataFrame) -> pd.DataFrame:
    return df[df["amount"].notna()].copy()

def add_month(df: pd.DataFrame) -> pd.DataFrame:
    out = df.copy()
    out["month"] = pd.to_datetime(out["date"]).dt.strftime("%Y-%m")
    return out

def cap_outliers(df: pd.DataFrame, col: str = "amount", q: float = 0.99) -> pd.DataFrame:
    if not 0 < q <= 1:
        raise ValueError(f"q must be in (0, 1], got {q}")
    out = df.copy()
    out[col] = out[col].clip(upper=out[col].quantile(q))
    return out

def monthly_revenue(df: pd.DataFrame) -> pd.Series:
    clean = cap_outliers(add_month(drop_missing_amounts(df)))
    return clean.groupby("month")["amount"].sum().round(2)
''')

tests = Path("tests")
tests.mkdir(exist_ok=True)
(tests / "test_clean.py").write_text('''
import pandas as pd
import pandas.testing as pdt
import pytest
from txn.clean import add_month, cap_outliers, drop_missing_amounts, monthly_revenue

@pytest.fixture
def frame():
    return pd.DataFrame({
        "date": ["2024-01-05", "2024-01-20", "2024-02-01", "2024-02-02"],
        "amount": [10.0, None, 30.0, 1000.0],
    })

def test_drop_missing(frame):
    assert drop_missing_amounts(frame)["amount"].tolist() == [10.0, 30.0, 1000.0]

def test_add_month(frame):
    assert add_month(frame)["month"].tolist() == ["2024-01", "2024-01", "2024-02", "2024-02"]

def test_cap_outliers_limits_max(frame):
    capped = cap_outliers(frame.dropna(), q=0.5)
    assert capped["amount"].max() == 30.0

def test_cap_outliers_rejects_bad_q(frame):
    with pytest.raises(ValueError, match="q must be"):
        cap_outliers(frame, q=1.5)

def test_inputs_not_mutated(frame):
    before = frame.copy()
    monthly_revenue(frame)
    pdt.assert_frame_equal(frame, before)

def test_monthly_revenue_on_real_data():
    df = pd.read_csv("transactions.csv")
    result = monthly_revenue(df)
    assert list(result.index) == [f"2024-{m:02d}" for m in range(1, 13)]
    assert result.sum() < df["amount"].sum()      # capping can only reduce the total
''')

code = pytest.main(["-q", "-p", "no:cacheprovider", "-W", "ignore::DeprecationWarning", "tests"])
print("exit code:", int(code))

import pandas as pd
from txn.clean import monthly_revenue
print(monthly_revenue(pd.read_csv("transactions.csv")).head(3))
```

```output
...... [100%]
6 passed in ...s
exit code: 0
month
2024-01    1058.29
2024-02    1897.04
2024-03    1356.06
Name: amount, dtype: float64
```

These months match the uncapped totals from the previous chapter's report: the only two amounts above the 99th percentile (395.81) are 487.18 in June and 525.20 in September, so capping changes only those months.

Compared with the notebook cell:

- **Every step is a named function** with explicit inputs, so it can be tested and reused, and the notebook reads like a summary.
- The magic number `0.99` became a **parameter with validation**.
- **The input is never mutated** (`.copy()`), and a test guarantees it. The notebook version overwrote `df`, so re-running the cell capped the values a second time: a classic hidden-state bug.
- The real-data test checks **properties** (12 months in order; capping reduces the total) rather than hard-coding the output, so it stays valid when new data arrives.

## Comparisons with other languages

| Concept | Python | C# | JavaScript / TypeScript |
| --- | --- | --- | --- |
| Test runner | pytest (`unittest` built in) | xUnit, NUnit, MSTest | Jest, Vitest, Mocha |
| Assertion | `assert x == y` | `Assert.Equal(y, x)` | `expect(x).toBe(y)` |
| Data-driven tests | `@pytest.mark.parametrize` | `[Theory]` + `[InlineData]` | `test.each` |
| Setup / injection | fixtures, `conftest.py` | constructor, `IClassFixture` | `beforeEach` |
| Project manifest | `pyproject.toml` | `.csproj` | `package.json` |
| Lock file | `requirements.txt` (pinned), `uv.lock`, `poetry.lock` | `packages.lock.json` | `package-lock.json` |
| Isolated dependencies | virtual environment (per interpreter) | per project (NuGet references) | `node_modules` (per folder) |
| Editable local package | `pip install -e .` | project reference | `npm link` / workspaces |

## Common mistakes

1. **No tests at all for data cleaning and feature code**, where silent bugs are most expensive.
2. **Testing on the full production dataset.** Tests become slow and the expected answers unknowable. Use tiny hand-made frames.
3. **Comparing floats with `==`.** Use `pytest.approx` or `assert_allclose`.
4. **Tests that depend on each other**, or on files on your own machine. Use `tmp_path` and fixtures.
5. **Unpinned dependencies.** A new Pandas release changes behaviour and last year's results cannot be reproduced.
6. **`pip freeze` of a polluted environment** used as the project's requirements.
7. **Notebooks as the only copy of the logic**, run top to bottom by hand before each report.
8. **`sys.path.append("..")` in notebooks** instead of installing the project with `pip install -e .`.
9. **Committing data, secrets or large notebook outputs** to git.
10. **Unseeded randomness**, or global `np.random.seed` calls scattered across modules, instead of passing a generator or `random_state`.

## Under the hood

- **Assertion rewriting.** pytest installs an import hook that rewrites the abstract syntax tree of each test module **before** compiling it, replacing each `assert` with code that records intermediate values. This is why it works only in test modules and `conftest.py` files, and why plain `assert` gives rich messages without special APIs.
- **Collection and fixtures.** pytest imports test files, collects `test_*` callables, and inspects each function's signature to resolve fixtures by **parameter name**. Fixtures have scopes (`function`, `module`, `session`) that control how often they are recreated.
- **Editable installs** write a small `.pth` file or import hook into `site-packages` that points at your source directory, so `import churn` finds your working copy.
- **Wheels.** `pip install` prefers *wheels* (`.whl`): pre-built zip archives, specific to a platform when they contain compiled code. Reproducibility therefore also depends on the operating system and CPU architecture, which is why Docker images and conda environments are used for full reproducibility.

## Interview questions

1. **How do you test Data Science code?** Keep logic in pure functions; test them with tiny hand-built inputs and known outputs, edge cases (empty, all-NaN, single row) and invariants (row counts, no NaNs, value ranges), using `assert_frame_equal` and `approx`. Separate model **evaluation** from unit testing.
2. **What is a pytest fixture?** A function, decorated with `@pytest.fixture`, that provides data or resources to tests that name it as a parameter. It supports setup and teardown via `yield` and has a scope.
3. **How do you make an analysis reproducible?** Version the code (git), pin the environment (a lock file, Docker or conda), version or snapshot the data, seed all randomness, keep configuration in files, and make everything runnable from a single command.
4. **What is the difference between `requirements.txt` and `pyproject.toml`?** `pyproject.toml` declares project metadata and abstract dependency ranges; a pinned `requirements.txt` (or another lock file) records the exact versions of the full dependency tree for a reproducible install.
5. **Why are notebooks hard to put into production? How do you refactor one?** Hidden state, out-of-order execution, poor diffs and difficult testing. Restart and run all, export, extract functions, move them into a package with a `main()`, add tests, and have the notebook import the package.
6. **Why use `pip install -e .`?** It makes your project importable from anywhere (notebooks, tests) while using the live source code, avoiding `sys.path` hacks.

## Summary

- **pytest**: `test_*` functions with plain `assert`; `pytest.raises`, `pytest.approx`, `@pytest.mark.parametrize`, fixtures (`tmp_path`, `conftest.py`). Run it with `python -m pytest`.
- Test data code with **small hand-made inputs**, edge cases and invariants. Use `pandas.testing.assert_frame_equal` and `numpy.testing.assert_allclose`.
- Declare dependencies in **`pyproject.toml`** and commit a **lock file**. Install your project in editable mode.
- Reproducibility = code + Python + packages + system + data + **seeds** + configuration.
- Organise projects with `data/`, `notebooks/`, `src/<package>/`, `tests/` and `models/`. Raw data is read-only, and notebooks import from the package.
- Move logic out of notebooks into tested modules with a main guard; keep notebooks for exploration and storytelling.

**Next (Phase 5):** classes and object-oriented programming in Python.
