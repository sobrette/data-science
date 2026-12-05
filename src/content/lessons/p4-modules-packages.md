## What, why and how

**What.** A **module** is a `.py` file, and a **package** is a directory of modules. The `import` statement loads them. This chapter explains exactly what happens when you write `import pandas as pd`:

- where Python looks for `pandas`
- what gets executed
- what the name `pd` refers to

It also covers how to split your own code into modules and packages, and what the `if __name__ == "__main__":` line you see everywhere is for.

**Why.** Every Data Science script starts with imports, and import errors are some of the most confusing problems beginners hit:

- `ModuleNotFoundError` even though you just ran `pip install`
- a file called `pandas.py` that breaks Pandas
- a notebook that cannot import code from the folder next to it

Beyond fixing errors, moving code out of notebooks into importable modules is the first step from exploratory analysis to maintainable, testable work.

**How.** The chapter goes from the inside out:

1. A single module.
2. The forms of the `import` statement.
3. How Python finds modules (`sys.path`) and caches them (`sys.modules`).
4. Packages.
5. The standard library versus third-party libraries.
6. `__name__` and the main guard.

## Python modules

Any file ending in `.py` is a module, and its name is the file name without `.py`. Everything defined at the top level of the file (functions, classes, variables, imports) becomes an **attribute** of the module object.

In these examples, the script writes the module file itself so that you can run them in one go. Normally you would create the file in your editor.

```python
from pathlib import Path

Path("geometry.py").write_text('''
"""Simple geometry helpers."""
PI = 3.14159

def circle_area(r):
    return PI * r ** 2

print("geometry module loaded")
''')

import geometry

print(geometry.circle_area(2))
print(geometry.PI, geometry.__name__)
print(geometry.__doc__)
print(type(geometry).__name__)
```

```output
geometry module loaded
12.56636
3.14159 geometry
Simple geometry helpers.
module
```

Two important facts are visible here:

1. **Importing runs the module's code**, top to bottom. That is why `"geometry module loaded"` was printed. `def` statements create functions; a top-level `print` really prints.
2. A module is an **object**, and `geometry.circle_area` is ordinary attribute access.

> [!COMPARE]
> In C#, namespaces are logical groupings decoupled from files, and a `using` directive only shortens names; nothing executes. JavaScript ES modules are closer to Python: one module per file, and importing executes the file once. Python modules are **runtime objects** created by running code.

## Import statements

There are four common forms:

```python
import statistics                          # 1. import the module, use statistics.mean
from statistics import mean, median        # 2. import specific names
import collections.abc                     # 3. import a submodule
from math import sqrt as square_root       # 4. import a name under an alias

data = [2, 4, 4, 5, 9]
print(statistics.mean(data), mean(data), median(data))
print(square_root(16))
print(collections.abc.Sequence)
```

```output
4.8 4.8 4
4.0
<class 'collections.abc.Sequence'>
```

| Form | What gets bound in your namespace | When to use |
| --- | --- | --- |
| `import mod` | the name `mod` | default; keeps the origin of every name obvious (`json.loads`) |
| `from mod import name` | the name `name` | a few frequently used names (`from pathlib import Path`) |
| `import mod as alias` | the name `alias` | community conventions (`np`, `pd`, `plt`) or long names |
| `from mod import *` | every public name | avoid in code; it hides where names come from and can shadow your own |

### Why `from module import *` is dangerous

```python
from math import *
from statistics import *

print(pow(2, 3))        # built-in pow or math.pow?
print(e)                # where did e come from?
```

```output
8.0
2.718281828459045
```

`math.pow` silently replaced the built-in `pow` (it returns a float, `8.0`, where the built-in returns `8`). Nothing in the code tells a reader where `pow` and `e` come from. Linters flag `import *` for this reason.

## Import aliases

Aliases are mostly conventions agreed by the community. Use them exactly as everyone else does, because readers (and documentation, Stack Overflow answers and AI assistants) expect them:

| Convention | Library |
| --- | --- |
| `import numpy as np` | NumPy |
| `import pandas as pd` | Pandas |
| `import matplotlib.pyplot as plt` | Matplotlib's plotting interface |
| `import seaborn as sns` | Seaborn |
| `import scipy.stats as stats` or `from scipy import stats` | SciPy statistics |
| `import tensorflow as tf` | TensorFlow |
| `import torch.nn as nn` | PyTorch neural networks |
| `import statsmodels.api as sm` | statsmodels |

```python
import numpy as np
import pandas as pd

print(np.__name__, pd.__name__)
print(np.__version__, pd.__version__)
print(np.mean([1, 2, 3]))
```

```output
numpy pandas
1.26.4 2.2.0
2.0
```

### What `import pandas as pd` does, step by step

1. Python checks the cache `sys.modules["pandas"]`. If the module is already loaded, it skips to step 5.
2. Python searches the directories in `sys.path`, in order, for `pandas/__init__.py` or `pandas.py` (or compiled extensions).
3. It creates an empty module object and stores it in `sys.modules["pandas"]`.
4. It runs `pandas/__init__.py`, which itself imports dozens of submodules and NumPy. This is why `import pandas` takes about a second the first time.
5. It binds the name `pd` in **your** namespace to that module object. The name `pandas` is **not** bound.

```python
import sys
import pandas as pd

print("pandas" in sys.modules)
print(sys.modules["pandas"] is pd)
try:
    pandas.DataFrame
except NameError as e:
    print("NameError:", e)
```

```output
True
True
NameError: name 'pandas' is not defined
```

## How Python finds modules: `sys.path`

`sys.path` is a list of directories searched in order:

1. **The directory of the script being run** (or the current directory in an interactive session or notebook)
2. The directories in the `PYTHONPATH` environment variable, if set
3. The standard library
4. `site-packages` of the active environment: where `pip install` puts things

```python
import sys
import json
import numpy

print(sys.path[0] == __import__("os").getcwd())
print("lib/python3" in json.__file__.replace("\\", "/"))
print("site-packages" in numpy.__file__)
```

```output
True
True
True
```

### The two most common import errors

**1. `ModuleNotFoundError` right after `pip install`.** The package went into a different environment from the one running your code. Compare `sys.executable` (the interpreter running now) with the `pip` you used. The reliable fix is to always install with the interpreter you run:

```text
python -m pip install pandas          # terminal: same python, same environment
%pip install pandas                   # Jupyter: installs into the kernel's environment
```

**2. Your own file shadows a library.** If you name a script `random.py`, `pandas.py`, `statistics.py` or `numpy.py`, it is found **first**, because the script's directory is `sys.path[0]`:

```python
from pathlib import Path

Path("statistics.py").write_text("print('this is MY statistics.py, not the standard library')\n")

import statistics
print(hasattr(statistics, "mean"))
```

```output
this is MY statistics.py, not the standard library
False
```

The resulting errors are confusing, for example `AttributeError: module 'pandas' has no attribute 'read_csv'` or `partially initialized module` messages. Rename your file and delete any `__pycache__` folder next to it.

## Modules are cached: `sys.modules`

A module's code runs **once per process**. Later imports, anywhere in the program, get the same object from `sys.modules`:

```python
from pathlib import Path
import sys

Path("config.py").write_text("print('loading config')\nthreshold = 0.5\n")

import config
import config                      # no output: already in sys.modules
from config import threshold

config.threshold = 0.9             # modify the shared module object
import config as again
print(again.threshold, again is sys.modules["config"])
print(threshold)                   # was bound to the value 0.5 at import time
```

```output
loading config
0.9 True
0.5
```

Two consequences:

- A module is effectively a **singleton**. Module-level variables are shared global state across your whole program.
- `from config import threshold` copies the **binding** at that moment. Later rebinding of `config.threshold` is not seen through the imported name.

> [!TIP]
> In Jupyter, editing a `.py` file you have already imported has no effect until you restart the kernel, because the old version stays cached. Use `importlib.reload(module)`, or run `%load_ext autoreload` followed by `%autoreload 2` once at the top of the notebook so edits are picked up automatically.

## Packages

A **package** is a directory of modules. A file named `__init__.py` inside it marks it as a regular package and runs when the package is imported. Here is a typical analysis project:

```text
churn/                    # project root (on sys.path when you run from here)
├── analysis.ipynb
├── run_pipeline.py
└── churn/                # the package
    ├── __init__.py
    ├── io.py             # load_customers()
    ├── features.py       # build_features()
    └── models/
        ├── __init__.py
        └── baseline.py   # predict()
```

You then import with dotted paths:

```text
from churn.io import load_customers
from churn.features import build_features
from churn.models.baseline import predict
import churn.models.baseline as baseline
```

The example below builds a small package and imports from it:

```python
from pathlib import Path

pkg = Path("mylib")
(pkg / "stats").mkdir(parents=True)
(pkg / "__init__.py").write_text('__version__ = "0.1.0"\nprint("mylib imported")\n')
(pkg / "stats" / "__init__.py").write_text("from .summary import describe\n")
(pkg / "stats" / "summary.py").write_text('''
from statistics import mean, median

def describe(xs):
    return {"n": len(xs), "mean": mean(xs), "median": median(xs)}
''')

import mylib
from mylib.stats import describe          # re-exported by stats/__init__.py
from mylib.stats.summary import describe as d2

print(mylib.__version__)
print(describe([3, 1, 2, 10]))
print(describe is d2)
```

```output
mylib imported
0.1.0
{'n': 4, 'mean': 4, 'median': 2.5}
True
```

### `__init__.py` and the public API

`__init__.py` can re-export names so that users write `from mylib.stats import describe` instead of the longer internal path. Pandas does exactly this: `pd.DataFrame` is really defined in `pandas/core/frame.py` and re-exported by `pandas/__init__.py`.

```python
import pandas as pd
print(pd.DataFrame.__module__)
```

```output
pandas.core.frame
```

### Absolute and relative imports

Inside a package, modules can import each other two ways:

```text
# in mylib/stats/summary.py
from mylib.stats.helpers import clean      # absolute: full path from a sys.path root
from .helpers import clean                 # relative: same package as this module
from ..io import load                      # relative: parent package
```

Relative imports work only inside packages. Running a module directly as a script (`python mylib/stats/summary.py`) breaks them with `ImportError: attempted relative import with no known parent package`. Run it as a module from the project root instead:

```text
python -m mylib.stats.summary
```

> [!NOTE]
> A directory **without** `__init__.py` can still be imported as a *namespace package* (PEP 420). Include `__init__.py` anyway in your own projects: it is explicit, and tools such as pytest and mypy handle regular packages more predictably.

### Circular imports

If `a.py` imports `b` and `b.py` imports `a`, one of them runs while the other is only partially initialised. Accessing a name that has not been defined yet raises `ImportError: cannot import name ... (most likely due to a circular import)`. The fix is structural: move the shared code into a third module that both import.

## The Python standard library

Python ships with a large standard library ("batteries included"). Modules you will use constantly:

| Module | Use |
| --- | --- |
| `pathlib`, `os`, `shutil` | paths, files, directories |
| `csv`, `json`, `sqlite3` | data formats and a built-in SQL database |
| `datetime`, `zoneinfo`, `time` | dates, time zones, timing |
| `math`, `statistics`, `random`, `decimal`, `fractions` | maths and numbers |
| `collections`, `itertools`, `functools`, `operator` | data structures and functional tools |
| `re` | regular expressions |
| `logging`, `argparse`, `sys` | applications and scripts |
| `typing`, `dataclasses`, `enum` | types and data modelling |
| `unittest`, `doctest` | testing (most projects use pytest instead) |
| `concurrent.futures`, `multiprocessing` | parallelism |
| `urllib.request`, `http` | basic HTTP (most projects use `requests` or `httpx`) |

```python
import sys
names = sorted(sys.stdlib_module_names)
print(len(names) > 200)
print([n for n in ("csv", "json", "sqlite3", "pandas", "numpy") if n in sys.stdlib_module_names])
```

```output
True
['csv', 'json', 'sqlite3']
```

## Third-party libraries

Everything not in the standard library is installed with `pip` (or `conda`, `uv` or `poetry`) from the **Python Package Index** (PyPI) into the environment's `site-packages`. Phase 0 covered virtual environments; the key points for imports are:

- **The install name and the import name can differ.** The package is installed under one name and imported under another:

  | `pip install` name | `import` name |
  | --- | --- |
  | `scikit-learn` | `sklearn` |
  | `beautifulsoup4` | `bs4` |
  | `pillow` | `PIL` |
  | `python-dateutil` | `dateutil` |
  | `opencv-python` | `cv2` |
  | `pyyaml` | `yaml` |

- **Check what is installed** with `python -m pip list`, or `python -m pip show pandas` for one package.
- **Check versions at run time** with `pkg.__version__` or `importlib.metadata.version("scikit-learn")`. This uses the distribution name, so it works even when the import name differs.

```python
from importlib.metadata import version, PackageNotFoundError

for dist in ("numpy", "pandas", "surely-not-installed-xyz"):
    try:
        print(dist, version(dist))
    except PackageNotFoundError:
        print(dist, "is not installed")
```

```output
numpy 1.26.4
pandas 2.2.0
surely-not-installed-xyz is not installed
```

### Organising imports

PEP 8 groups imports at the top of the file, one group per blank-line-separated block: standard library, then third-party, then your own project. Tools such as **ruff** and **isort** sort them automatically.

```text
import json
from pathlib import Path

import numpy as np
import pandas as pd

from churn.features import build_features
```

## Understanding `__name__`

Every module has a `__name__` attribute:

- When a file is **imported**, `__name__` is its module name (`"geometry"`, `"mylib.stats.summary"`).
- When a file is **run directly** (`python main.py`, or `python -m mylib.stats.summary`), its `__name__` is set to the special string `"__main__"`.

```python
from pathlib import Path

Path("helper.py").write_text('print("helper says __name__ =", repr(__name__))\n')

import helper
print("main says __name__ =", repr(__name__))
```

```output
helper says __name__ = 'helper'
main says __name__ = '__main__'
```

## Understanding `if __name__ == "__main__"`

This idiom lets one file act as both an **importable module** and a **runnable script**. Code under the guard runs only when the file is executed directly, not when it is imported:

```python
from pathlib import Path

Path("cleaner.py").write_text('''
def clean_amount(text):
    """Parse '$1,234.50' -> 1234.5."""
    return float(text.replace("$", "").replace(",", ""))

def main():
    for raw in ["$12.00", "$1,234.50"]:
        print(raw, "->", clean_amount(raw))

if __name__ == "__main__":
    main()
''')

import cleaner                        # nothing printed: the guard is False on import
print(cleaner.clean_amount("$99.95"))

import runpy
runpy.run_path("cleaner.py", run_name="__main__")   # same as: python cleaner.py
```

```output
99.95
$12.00 -> 12.0
$1,234.50 -> 1234.5
```

Without the guard, importing `cleaner` from a notebook or a test would run the whole script, maybe loading data, training a model or writing files, as a side effect of the import.

> [!WARNING]
> The guard is **required** when you use `multiprocessing` (including `n_jobs=-1` in scikit-learn and joblib) on Windows and macOS. Child processes re-import your main module; without the guard each child starts the whole job again.

Professional scripts follow this shape:

```text
"""Score new customers with the trained churn model."""
import argparse
from pathlib import Path

import pandas as pd

from churn.models.baseline import predict


def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("input", type=Path)
    args = parser.parse_args(argv)
    df = pd.read_csv(args.input)
    print(predict(df).head())


if __name__ == "__main__":
    main()
```

> [!COMPARE]
> This plays the role of C#'s `static void Main` and of `if (require.main === module)` in Node.js CommonJS. The difference is that in Python **all** top-level code runs on import, so the guard is the only way to separate "library" code from "program" code within one file.

## Examples

### Basic: inspecting a module

`dir()` lists a module's attributes, and `help()` shows its docstrings. Filtering out names that start with `_` gives the public API:

```python
import statistics

public = [n for n in dir(statistics) if not n.startswith("_")]
print(len(public) > 20)
print([n for n in public if n.startswith("m")])
print(statistics.fmean.__doc__.splitlines()[0])
```

```output
True
['math', 'mean', 'median', 'median_grouped', 'median_high', 'median_low', 'mode', 'multimode']
Convert data to floats and compute the arithmetic mean.
```

`math` appears in the list because `statistics` itself does `import math`. Imported modules become attributes too, which is one reason `__all__` exists. Set it to a list of names to declare a module's public API: it controls what `import *` exports, and tools use it.

### Intermediate: moving notebook helpers into a module

You have copied the same three helper functions into five notebooks. Move them into `dsutils.py`, then import them everywhere:

```python
from pathlib import Path

Path("dsutils.py").write_text('''
"""Reusable helpers for the transactions analysis."""
import csv

__all__ = ["load_rows", "to_float", "total_by"]

def load_rows(path):
    with open(path, newline="") as f:
        return list(csv.DictReader(f))

def to_float(text):
    return float(text) if text else None

def total_by(rows, key, value):
    out = {}
    for r in rows:
        v = to_float(r[value])
        if v is not None:
            out[r[key]] = out.get(r[key], 0.0) + v
    return {k: round(v, 2) for k, v in sorted(out.items())}
''')

from dsutils import load_rows, total_by

rows = load_rows("transactions.csv")
print(len(rows))
print(total_by(rows, "payment_method", "amount"))
```

```output
201
{'bank_transfer': 5559.16, 'card': 7578.26, 'paypal': 4931.6}
```

The notebook now holds only analysis, and a bug fix in `dsutils.py` reaches every notebook. To import a module that lives in another folder (for example `../src`), install your project in editable mode with `pip install -e .`, which the next chapters cover, rather than appending paths to `sys.path`.

### Real-world Data Science: a reproducibility report

When results differ between machines, the first question is "which versions?" This function reports the interpreter and library versions. Save it to a file alongside your model or results:

```python
import json
import platform
import sys
from importlib.metadata import version, PackageNotFoundError

def environment_report(packages):
    report = {"python": platform.python_version()}
    for name in packages:
        try:
            report[name] = version(name)
        except PackageNotFoundError:
            report[name] = None
    return report

if __name__ == "__main__":
    info = environment_report(["numpy", "pandas", "scipy", "scikit-learn"])
    print(json.dumps(info, indent=2))
```

```output
{
  "python": "3.12...",
  "numpy": "1.26.4",
  "pandas": "2.2.0",
  "scipy": "1.12.0",
  "scikit-learn": null
}
```

(The `...` stands for the patch version, which depends on the machine.) `scikit-learn` is `null` because it is not installed in the environment that generated this output. That is exactly the kind of difference this report is meant to reveal. In the browser playground, the versions are those bundled with Pyodide.

## Comparisons with other languages

| Concept | Python | C# | JavaScript / TypeScript |
| --- | --- | --- | --- |
| Unit of code | module = file | class in a namespace; assembly = DLL | ES module = file |
| Import a unit | `import json` | `using System.Text.Json;` (no execution) | `import * as fs from "fs"` |
| Import names | `from json import loads` | `using static` | `import { readFile } from "fs"` |
| Alias | `import numpy as np` | `using NP = ...;` | `import * as np from "..."` |
| Package registry | PyPI via `pip` | NuGet | npm |
| Installed into | environment's `site-packages` | NuGet cache, referenced by `.csproj` | `node_modules` per project |
| Entry point | `if __name__ == "__main__":` | `static void Main` / top-level statements | `package.json` `main`/`bin` |
| Import executes code | yes, once per process | no | yes, once |

## Common mistakes

1. **Naming your file after a library** (`pandas.py`, `random.py`, `test.py`, `statistics.py`), which shadows the real module.
2. **Installing into one environment and running another.** Use `python -m pip install` or `%pip install` in notebooks.
3. **Confusing install and import names**: `pip install sklearn` is wrong; the package is `scikit-learn`.
4. **`from module import *`**, which pollutes the namespace and silently shadows names.
5. **Expecting edits to an imported module to apply in a running notebook**. Restart the kernel, use `importlib.reload`, or use `%autoreload`.
6. **Top-level side effects in modules** (loading data, training, printing) without a main guard, so they run on every import.
7. **Running a package module as a script** with relative imports. Use `python -m package.module`.
8. **Circular imports** between modules. Extract the shared code into a third module.
9. **Fixing imports with `sys.path.append("..")`** in every notebook. Make the project an installable package instead (`pip install -e .`).

## Under the hood

- **Finders and loaders.** `import` calls `importlib`'s machinery: *finders* on `sys.meta_path` (built-in modules, frozen modules, then the path-based finder that walks `sys.path`) return a *module spec*, and a *loader* creates and executes the module.
- **Bytecode cache.** Python compiles each imported module to bytecode and stores it in `__pycache__/name.cpython-312.pyc`. The cached file is reused while the source's modification time and size match. The script you run directly is not cached this way.
- **Module objects** are mostly a namespace dict (`module.__dict__`): a module's globals are literally that dict. `from m import x` reads `m.__dict__["x"]` once and binds the value locally.
- **Extension modules.** NumPy and Pandas are partly compiled C/C++/Cython code (`.so` files on Linux and macOS, `.pyd` on Windows), loaded by an extension loader. That is why NumPy wheels are platform-specific, and why the browser playground needs a WebAssembly build (Pyodide).

```python
import importlib.util
import json
from pathlib import Path

for name in ("json", "math", "numpy.core._multiarray_umath"):
    origin = importlib.util.find_spec(name).origin
    print(f"{name:<30}", origin if origin == "built-in" else Path(origin).suffix)
print(json.__cached__.split("__pycache__")[1].replace("\\", "/"))
```

```output
json                           .py
math                           built-in
numpy.core._multiarray_umath   .so
/__init__.cpython-312.pyc
```

## Interview questions

1. **What is the difference between a module and a package?** A module is a single `.py` file; a package is a directory of modules (usually with `__init__.py`) that can contain subpackages.
2. **What happens when you run `import pandas as pd`?** Python checks `sys.modules`; if the module is not cached, it searches `sys.path`, creates the module, executes `pandas/__init__.py`, caches it, and binds the name `pd` in the current namespace.
3. **How does Python decide where to find a module?** It searches `sys.path` in order: the script's directory, `PYTHONPATH`, the standard library, then `site-packages`.
4. **What does `if __name__ == "__main__":` do and why is it used?** It runs code only when the file is executed directly, not on import, so a file can be both an importable module and a script. It is also required for multiprocessing on spawn-based platforms.
5. **Why is a module's code executed only once even if imported many times?** Imported modules are cached in `sys.modules`; later imports return the cached object.
6. **You `pip install`ed a package but get `ModuleNotFoundError`. How do you debug?** Compare `sys.executable` with the `pip` used, install with `python -m pip` or `%pip`, check that the import name matches the distribution, and check for a local file shadowing it.
7. **Absolute vs relative imports?** Absolute imports use the full dotted path from a `sys.path` root; relative imports (`from . import x`) are resolved against the current package and work only inside packages.

## Summary

- A **module** is a `.py` file and an object; importing it **runs** its top-level code once and caches it in `sys.modules`.
- Prefer `import module` or `from module import name`; use the community aliases (`np`, `pd`, `plt`, `sns`); avoid `import *`.
- Python searches **`sys.path`**: script directory, `PYTHONPATH`, standard library, `site-packages`. Most import errors come from the wrong environment or a file shadowing a library.
- A **package** is a directory of modules; `__init__.py` runs on import and can re-export the public API.
- Install third-party libraries with `python -m pip` (or `%pip`); remember that install and import names can differ.
- `__name__` is `"__main__"` when a file is run directly. Put script behaviour in `main()` under the **main guard**.

**Next:** reading and writing files, paths, CSV, JSON and dates.
