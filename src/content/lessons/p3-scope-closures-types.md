## What, why and how

**What.** This chapter covers four things that decide how functions behave once programs get bigger than a script:

- **Scope.** Where Python looks up a name, and what changes when you assign to one: local and global variables, the **LEGB** rule, `global` and `nonlocal`.
- **Closures.** Inner functions that remember variables from the function that created them, and the *late-binding* trap that catches almost everyone once.
- **Recursion.** Functions that call themselves, Python's recursion limit, and when to use a loop instead.
- **Type hints and docstrings.** Annotations in TypeScript-like syntax that Python does **not** enforce, and the documentation conventions used by NumPy, Pandas and scikit-learn.

**Why.** Here is where each of these shows up in Data Science code:

- **Scope.** Notebook bugs often come from scope: a cell quietly reads a global `df` that an earlier cell changed.
- **Closures.** They power function factories, callbacks and decorators (the next chapter).
- **Recursion.** Nested JSON from APIs is a recursive structure.
- **Type hints and docstrings.** Every serious library and data team uses them. Pandas' entire API reference is generated from NumPy-style docstrings.

**How.** The chapter has four steps:

1. Revisit the scope rules from Phase 1 and extend them to nested functions.
2. Build closures deliberately and break them on purpose.
3. Write recursive functions with a base case.
4. Annotate and document a function to professional standard.

> [!NOTE]
> Phase 1 (*Scope, Syntax Errors and Reading Tracebacks*) introduced function scope, "no block scope" and `UnboundLocalError`. This chapter assumes those basics and goes deeper.

## Local and global variables

A name assigned at the top level of a module is **global** to that module. A name assigned inside a function is **local** to that call. It is created when the call starts and discarded when it returns.

```python
rate = 0.2            # global

def net(amount):
    tax = amount * rate   # tax and amount are local; rate is read from globals
    return amount - tax

print(net(100))
print("tax" in globals(), "rate" in globals())
```

```output
80.0
False True
```

Reading a global from inside a function works. **Assigning** to it does not change the global. The assignment creates a new local name instead:

```python
threshold = 10

def tighten():
    threshold = 5          # a new local; the global is untouched
    return threshold

print(tighten(), threshold)
```

```output
5 10
```

### The `global` statement

To rebind a module-level name from inside a function, declare it `global`:

```python
calls = 0

def tracked():
    global calls
    calls += 1

tracked()
tracked()
print(calls)
```

```output
2
```

This works, but it is rarely the right design. Functions that change globals are hard to test, behave differently depending on what ran before, and break when code moves into a module. Prefer parameters and return values. If state must persist, use a closure (below) or a class (Phase 5).

> [!WARNING]
> In notebooks, every top-level cell variable is a global. A function that silently reads `df` instead of taking it as a parameter gives different results depending on which cells you ran, and in which order. Pass data in explicitly.

## The LEGB scope rule

When Python meets a name it searches four scopes, in order, and uses the first match:

| Letter | Scope | Example |
| --- | --- | --- |
| **L** | Local: the current function call | parameters, names assigned in the function |
| **E** | Enclosing: the bodies of any outer functions, innermost first | `factor` in a function factory |
| **G** | Global: the module's top level | imports, module constants |
| **B** | Built-in: the `builtins` module | `len`, `print`, `sum`, `ValueError` |

If no scope has the name, you get `NameError`.

```python
x = "global"

def outer():
    x = "enclosing"
    def inner():
        x = "local"
        return x
    def inner_no_local():
        return x          # found in the enclosing scope
    return inner(), inner_no_local()

print(outer())
print(x)
```

```output
('local', 'enclosing')
global
```

The built-in scope is last, which is why shadowing works and why it hurts:

```python
print(len([1, 2, 3]))
len = 3                  # a global named len now hides builtins.len
try:
    print(len([1, 2, 3]))
except TypeError as e:
    print("TypeError:", e)
del len                  # remove the global; builtins.len is visible again
print(len([1, 2, 3]))
```

```output
3
TypeError: 'int' object is not callable
3
```

### Scope is decided when the function is compiled

Python decides whether a name is local by looking at the **whole function body before running it**. If the name is assigned anywhere in the function (by `=`, `+=`, `for`, `import`, `def`, `with ... as` or `except ... as`), it is local **everywhere** in that function, even on lines before the assignment.

```python
count = 0

def increment():
    count += 1          # reads local 'count' before it has a value
    return count

increment()
```

```output
Traceback (most recent call last):
  File "main.py", line 7, in <module>
    increment()
  File "main.py", line 4, in increment
    count += 1          # reads local 'count' before it has a value
    ^^^^^
UnboundLocalError: cannot access local variable 'count' where it is not associated with a value
```

You can see the compiler's decision on the function's code object:

```python
def f(a):
    b = a * 2
    print(c)
    return b

print("locals:", f.__code__.co_varnames)
print("globals/builtins used:", f.__code__.co_names)
```

```output
locals: ('a', 'b')
globals/builtins used: ('print', 'c')
```

> [!COMPARE]
> JavaScript's `let` gives a similar error: reading a `let` variable before its declaration in the same block throws `ReferenceError` (the "temporal dead zone"). C# refuses to compile the equivalent code ("use of unassigned local variable"). Python finds the problem only at run time, when the line executes.

## Nested functions

A `def` can appear inside another `def`. The inner function is created afresh every time the outer function runs, and it can read the outer function's local variables (the **E** in LEGB).

Nested functions are useful as private helpers that nobody else should call:

```python
def summarise(values):
    def clean(xs):
        return [x for x in xs if x is not None]

    vals = clean(values)
    return {"n": len(vals), "mean": round(sum(vals) / len(vals), 2)}

print(summarise([10, None, 20, 33]))
```

```output
{'n': 3, 'mean': 21.0}
```

### The `nonlocal` statement

Assigning to an enclosing variable from an inner function has the same problem as assigning to a global: the assignment makes the name local. `nonlocal` tells Python to rebind the variable in the nearest enclosing function instead:

```python
def make_counter():
    count = 0
    def increment():
        nonlocal count
        count += 1
        return count
    return increment

c = make_counter()
print(c(), c(), c())
```

```output
1 2 3
```

| Statement | Rebinds the name in |
| --- | --- |
| *(none)* | the local scope |
| `nonlocal name` | the nearest enclosing function scope (it must already exist there) |
| `global name` | the module's global scope |

You only need `nonlocal` or `global` to **rebind** a name. Mutating an object the name refers to (`items.append(x)`, `stats["n"] += 1`) is not a rebinding, so it needs no declaration.

## Closures

`make_counter` above returns `increment`, and `increment` keeps working after `make_counter` has returned. Its local `count` should be gone, yet it survives. A function that keeps access to variables from an enclosing scope that has finished is a **closure**.

```python
def make_scaler(factor):
    def scale(x):
        return x * factor
    return scale

to_pct = make_scaler(100)
to_k = make_scaler(0.001)
print(to_pct(0.237), to_k(45_000))
print(to_pct.__closure__[0].cell_contents)
```

```output
23.7 45.0
100
```

Each call to `make_scaler` creates a new `factor` and a new `scale` function bound to it, so `to_pct` and `to_k` are independent.

### How closures capture variables

A closure captures **the variable, not its value at the time**. Python stores the variable in a *cell* object shared by the outer and inner function. When the inner function runs, it reads whatever the cell holds **now**:

```python
def outer():
    x = 1
    def show():
        return x
    x = 2                  # changed after show was defined
    return show

print(outer()())
```

```output
2
```

### The late-binding trap

This behaviour causes a famous bug when closures are created in a loop:

```python
multipliers = [lambda v: v * i for i in range(3)]
print([m(10) for m in multipliers])
```

```output
[20, 20, 20]
```

All three lambdas share one variable `i`. By the time they are called, the loop has finished and `i` is 2. There are two standard fixes:

```python
from functools import partial

# 1. A default argument is evaluated when the lambda is created
fixed1 = [lambda v, i=i: v * i for i in range(3)]

# 2. A factory function creates a new scope (and a new cell) per value
def times(i):
    return lambda v: v * i
fixed2 = [times(i) for i in range(3)]

# 3. functools.partial stores the argument value
def mul(v, i):
    return v * i
fixed3 = [partial(mul, i=i) for i in range(3)]

print([f(10) for f in fixed1], [f(10) for f in fixed2], [f(10) for f in fixed3])
```

```output
[0, 10, 20] [0, 10, 20] [0, 10, 20]
```

> [!COMPARE]
> JavaScript had exactly this bug with `var` in `for` loops. ES2015's `let` fixed it by creating a fresh binding per iteration. C# 5 made the same change for `foreach`, but plain `for (int i = ...)` loops in C# still share one variable. Python's `for` never creates a fresh binding, so you must use one of the fixes above.

> [!DS]
> You will hit this in Data Science code when building callbacks or column transforms in a loop, for example `{col: lambda s: s / s.max() for col in cols}` is fine (it uses its argument), but `{col: lambda df: df[col].mean() for col in cols}` makes every function use the **last** column.

### Closures versus classes

A closure is a lightweight object with one method. When the state grows or needs several operations, a class is clearer:

```python
def running_mean():
    total = 0.0
    n = 0
    def add(x):
        nonlocal total, n
        total += x
        n += 1
        return total / n
    return add

avg = running_mean()
for v in [10, 20, 60]:
    print(avg(v))
```

```output
10.0
15.0
30.0
```

Use a closure for a single behaviour with a little state (a counter, a scaler, a configured validator). Use a class when you need several methods, inspection of the state, or a clear name in tracebacks.

## Recursion in Python

A **recursive** function calls itself. Every recursive function needs:

1. a **base case** that returns without recursing, and
2. a **recursive case** that moves closer to the base case.

```python
def factorial(n):
    if n <= 1:                    # base case
        return 1
    return n * factorial(n - 1)   # recursive case

print(factorial(5), factorial(20))
```

```output
120 2432902008176640000
```

Python ints have arbitrary precision, so `factorial(20)` does not overflow as it would with a C# `long` beyond 20!.

### Recursion fits recursive data

Recursion is most useful when the **data** is recursive: nested JSON, file trees, parse trees, decision trees. Here is a function that sums every number in an arbitrarily nested structure:

```python
def deep_sum(obj):
    if isinstance(obj, (int, float)):
        return obj
    if isinstance(obj, dict):
        return sum(deep_sum(v) for v in obj.values())
    if isinstance(obj, (list, tuple)):
        return sum(deep_sum(v) for v in obj)
    return 0                      # strings, None, etc.

order = {"items": [{"price": 10, "qty": 2}, {"price": 5.5, "qty": 1}], "shipping": 4, "note": "gift"}
print(deep_sum(order))
```

```output
22.5
```

### The recursion limit

Each call adds a *frame* to the call stack. CPython limits the depth (1000 frames by default) to prevent a crash of the interpreter itself:

```python
import sys
print(sys.getrecursionlimit())

def countdown(n):
    if n == 0:
        return "done"
    return countdown(n - 1)

print(countdown(500))
try:
    countdown(5000)
except RecursionError as e:
    print("RecursionError:", e)
```

```output
1000
done
RecursionError: maximum recursion depth exceeded
```

You can raise the limit with `sys.setrecursionlimit`, but that only moves the cliff. Python does **not** perform tail-call optimisation, so even a tail-recursive function uses one frame per call. For deep or unbounded depth (a linked list of a million nodes, a long chain of records), write a loop:

```python
def countdown_loop(n):
    while n > 0:
        n -= 1
    return "done"

print(countdown_loop(5000))
```

```output
done
```

### Memoisation with `functools.lru_cache`

Naive recursive Fibonacci recomputes the same values exponentially many times. `functools.lru_cache` (or `functools.cache`) stores results keyed by the arguments:

```python
from functools import lru_cache

calls = 0

def fib_slow(n):
    global calls
    calls += 1
    return n if n < 2 else fib_slow(n - 1) + fib_slow(n - 2)

@lru_cache(maxsize=None)
def fib(n):
    return n if n < 2 else fib(n - 1) + fib(n - 2)

print(fib_slow(25), calls)
print(fib(25), fib.cache_info())
```

```output
75025 242785
75025 CacheInfo(hits=23, misses=26, maxsize=None, currsize=26)
```

The `@` line is a *decorator*. The next chapter shows how decorators work. Arguments must be hashable to be cached, so lists and DataFrames cannot be used as cache keys.

## Type hints

Type hints annotate parameters and return values with types, using syntax close to TypeScript's:

```python
def average(values: list[float], *, ndigits: int = 2) -> float:
    return round(sum(values) / len(values), ndigits)

print(average([1.5, 2.5, 4.0]))
print(average.__annotations__)
```

```output
2.67
{'values': list[float], 'ndigits': <class 'int'>, 'return': <class 'float'>}
```

### Type hints are not enforced

This is the most important fact about type hints: **CPython ignores them at run time.** They are stored in `__annotations__` and that is all.

```python
def double(x: int) -> int:
    return x * 2

print(double("ab"))      # no error: "ab" * 2
print(double(1.5))
```

```output
abab
3.0
```

Checking happens in separate tools:

- **mypy** and **pyright** are static type checkers, run like a compiler or linter.
- **IDEs** (VS Code's Pylance, PyCharm) use hints for autocompletion and red squiggles.
- **Pydantic**, **FastAPI** and **pandera** read hints at run time and validate data, but only because they choose to.

> [!COMPARE]
> TypeScript is the closest analogy: types are checked by `tsc` and then erased, so the JavaScript that runs has no types. The difference is that Python runs your code even if the type checker would complain, because nothing forces you to run the checker. Many teams make `mypy` part of CI to get TypeScript-like guarantees. C# is different: types are checked by the compiler and enforced by the runtime.

### Common annotation forms

| Meaning | Python 3.10+ | Older form (`typing`) | TypeScript |
| --- | --- | --- | --- |
| list of ints | `list[int]` | `List[int]` | `number[]` |
| dict | `dict[str, float]` | `Dict[str, float]` | `Record<string, number>` |
| tuple of fixed shape | `tuple[str, int]` | `Tuple[str, int]` | `[string, number]` |
| either type | `int \| str` | `Union[int, str]` | `number \| string` |
| may be None | `str \| None` | `Optional[str]` | `string \| null` |
| anything | `Any` | `Any` | `any` |
| a function | `Callable[[float], float]` | same | `(x: number) => number` |
| no return value | `-> None` | same | `: void` |

```python
from typing import Callable

Transform = Callable[[float], float]      # a type alias

def apply_all(values: list[float], fns: list[Transform]) -> list[float]:
    out = values
    for fn in fns:
        out = [fn(v) for v in out]
    return out

print(apply_all([1.0, 4.0, 9.0], [lambda v: v ** 0.5, lambda v: v * 10]))
```

```output
[10.0, 20.0, 30.0]
```

### Optional type annotations

Hints are optional. You can annotate some functions and not others, or some parameters and not others; unannotated code is treated as `Any` by checkers. This is called **gradual typing**, as in TypeScript with `allowJs`.

`Optional[X]` means "X or None". It does **not** mean "optional argument". A parameter is optional when it has a default:

```python
from typing import Optional

def label(name: str, suffix: Optional[str] = None) -> str:
    return name if suffix is None else f"{name}_{suffix}"

def label2(name: str, suffix: str | None = None) -> str:   # same, 3.10+ syntax
    return name if suffix is None else f"{name}_{suffix}"

print(label("revenue"), label("revenue", "usd"), label2("cost", "eur"))
```

```output
revenue revenue_usd cost_eur
```

In Data Science code you will annotate with library types too:

```text
import numpy as np
import pandas as pd

def zscores(s: pd.Series) -> pd.Series: ...
def normalise(X: np.ndarray) -> np.ndarray: ...
```

## Function documentation

A **docstring** is a string literal placed as the first statement of a function, class or module. Unlike a comment, it is stored on the object (`__doc__`) and shown by `help()`, IDE tooltips and documentation generators such as Sphinx.

```python
def clip(x: float, lo: float, hi: float) -> float:
    """Limit x to the closed interval [lo, hi]."""
    return max(lo, min(x, hi))

print(clip.__doc__)
print(clip(12, 0, 10))
```

```output
Limit x to the closed interval [lo, hi].
10
```

For anything non-trivial, use a structured style. The two in common use are **Google style** and **NumPy style**. NumPy, SciPy, Pandas and scikit-learn all use NumPy style, so it is the one you will read most often.

```text
def winsorize(values, lower=0.05, upper=0.95):
    """Clip values to the given quantiles.

    Parameters
    ----------
    values : list of float
        Input data. Missing values must be removed first.
    lower, upper : float, default 0.05 and 0.95
        Quantiles (0-1) used as the clipping bounds.

    Returns
    -------
    list of float
        A new list; the input is not modified.

    Raises
    ------
    ValueError
        If ``lower >= upper``.

    Examples
    --------
    >>> winsorize([1, 2, 3, 100], upper=0.75)
    [1, 2, 3, 3]
    """
```

The same function in Google style:

```text
def winsorize(values, lower=0.05, upper=0.95):
    """Clip values to the given quantiles.

    Args:
        values: Input data. Missing values must be removed first.
        lower: Lower quantile (0-1) used as the clipping bound.
        upper: Upper quantile (0-1) used as the clipping bound.

    Returns:
        A new list; the input is not modified.

    Raises:
        ValueError: If lower >= upper.
    """
```

Good docstrings say **what** the function does, its inputs and outputs (including units and shapes, such as "array of shape (n_samples, n_features)"), what it raises and whether it mutates anything. They do not restate the code line by line.

> [!TIP]
> In Jupyter, `func?` shows the signature and docstring and `func??` shows the source. In VS Code, hover over a name. Try `pd.read_csv?` in a notebook: the NumPy-style sections above are exactly what you will see.

## Examples

### Basic: a closure that counts calls

```python
def make_tracker(name: str):
    """Return a function that counts how often it has been called."""
    n = 0
    def hit() -> str:
        nonlocal n
        n += 1
        return f"{name}: {n}"
    return hit

clicks = make_tracker("clicks")
views = make_tracker("views")
clicks(); clicks()
views()
print(clicks(), "|", views())
```

```output
clicks: 3 | views: 2
```

Each tracker has its own `n` cell, so the counters are independent without any global state.

### Intermediate: flattening nested JSON

APIs return nested JSON, but tables need flat columns. A recursive function turns `{"user": {"geo": {"country": "UK"}}}` into `{"user.geo.country": "UK"}`. This is what `pd.json_normalize` does.

```python
def flatten(obj: dict, prefix: str = "", sep: str = ".") -> dict:
    """Flatten nested dicts into one level with dotted keys."""
    out = {}
    for key, value in obj.items():
        name = f"{prefix}{sep}{key}" if prefix else key
        if isinstance(value, dict):
            out.update(flatten(value, name, sep))   # recursive case
        else:
            out[name] = value                        # base case
    return out

event = {
    "id": 17,
    "user": {"id": "u42", "geo": {"country": "UK", "city": "Leeds"}},
    "device": {"os": "iOS"},
}
for k, v in flatten(event).items():
    print(f"{k:<18}{v}")
```

```output
id                17
user.id           u42
user.geo.country  UK
user.geo.city     Leeds
device.os         iOS
```

### Real-world Data Science: an outlier detector fitted on training data

A closure is a compact way to express *fit, then apply*. The statistics are computed once from training data and captured, and the returned function applies them to new values. scikit-learn's `fit`/`transform` follows the same idea (Phase 13), and it prevents *data leakage*: test data never influences the parameters.

```python
import csv
import statistics
from typing import Callable

def load_amounts(path: str) -> list[float]:
    with open(path, newline="") as f:
        return [float(r["amount"]) for r in csv.DictReader(f) if r["amount"]]

def fit_outlier_flagger(train: list[float], z: float = 3.0) -> Callable[[float], bool]:
    """Return a function that flags values more than `z` std devs from the training mean."""
    mean = statistics.mean(train)
    sd = statistics.stdev(train)
    print(f"fitted on n={len(train)}: mean={mean:.2f}, sd={sd:.2f}, cut-off={mean + z * sd:.2f}")
    def is_outlier(x: float) -> bool:
        return abs(x - mean) / sd > z
    return is_outlier

amounts = load_amounts("transactions.csv")
train, test = amounts[:150], amounts[150:]
flag = fit_outlier_flagger(train)
flagged = [a for a in test if flag(a)]
print(f"held-out rows: {len(test)}, flagged: {len(flagged)}")

incoming = [72.50, 410.00, 1250.00]          # new, made-up amounts arriving later
print({a: flag(a) for a in incoming})
```

```output
fitted on n=150: mean=95.45, sd=97.53, cut-off=388.04
held-out rows: 46, flagged: 0
{72.5: False, 410.0: True, 1250.0: True}
```

None of the 46 held-out rows is extreme, so nothing is flagged. That is a legitimate result, not a bug. The new amounts show the rule firing. `mean` and `sd` live in the closure, so `flag` can be applied to any later transaction without recomputing them and without access to the training list.

> [!WARNING]
> The standard deviation (97.53) is larger than the mean (95.45): amounts are strongly right-skewed, and the largest training values inflate `sd` itself. A z-score rule assumes roughly symmetric data. For skewed data, robust rules based on the median and IQR or MAD work better (Phase 12).

## Comparisons with other languages

| Concept | Python | C# | JavaScript / TypeScript |
| --- | --- | --- | --- |
| Block scope | none: function and module scope only | `{ }` blocks | `let`/`const` blocks (`var` is function-scoped) |
| Assign to outer variable | `global` / `nonlocal` required | allowed directly | allowed directly |
| Closures | capture variables (cells) | capture variables | capture variables |
| Loop-variable capture | one shared variable (late binding) | `foreach`: fresh per iteration; `for`: shared | `let`: fresh per iteration; `var`: shared |
| Tail-call optimisation | no | not guaranteed | no (except Safari) |
| Default recursion depth | 1000 frames | stack size (~1 MB) | engine-dependent (~10k) |
| Static types | optional hints, checked by mypy/pyright, ignored at run time | enforced by compiler and runtime | TS: checked by `tsc`, erased |
| Documentation | docstrings (`__doc__`) | XML doc comments `///` | JSDoc/TSDoc comments |

## Common mistakes

1. **`UnboundLocalError` from `+=` on a global or enclosing name.** Return the new value instead, or declare `global`/`nonlocal` if you really mean it.
2. **Using `global` as a design tool.** Hidden state makes functions untestable. Pass values in, return values out.
3. **Late binding in loops.** Lambdas created in a loop all see the loop variable's last value. Use a default argument, a factory or `partial`.
4. **Recursion without a reachable base case**, which ends in `RecursionError`. Check that every recursive call moves towards the base case.
5. **Recursing over long linear data.** Python has no tail-call optimisation; a loop is the right tool.
6. **Assuming type hints validate input.** `def f(x: int)` accepts a string. Validate explicitly or use a tool that reads hints at run time.
7. **Reading `Optional[str]` as "optional parameter".** It means "str or None". A default value is what makes a parameter optional.
8. **Docstrings that restate the code** ("Increments i by 1") instead of describing the contract: inputs, outputs, side effects, errors.
9. **Shadowing built-ins** (`list`, `sum`, `max`, `id`, `type`) with variables, so that the built-in is no longer reachable through LEGB.

## Under the hood

- **Compile-time scope analysis.** When a `def` is compiled, the symbol table classifies each name as local, enclosing (a *free* variable), global or built-in. Locals live in a fixed-size array in the frame and are accessed by index (`LOAD_FAST`), which is why local lookups are faster than global ones (`LOAD_GLOBAL`, a dict lookup).
- **Cells.** A variable that an inner function uses is stored in a *cell* object. The outer function reads and writes it through the cell (`LOAD_DEREF`/`STORE_DEREF`); the inner function holds a reference to the same cell in its `__closure__` tuple. The cell outlives the outer frame because the inner function references it, which is the whole mechanism behind closures and late binding.
- **Frames.** Each call creates a frame (local variables, the instruction pointer, a link to the caller). Since Python 3.11, frames are allocated cheaply in a per-thread stack, but the recursion limit still applies to protect the C stack.
- **Annotations** are evaluated when the `def` runs and stored in a dict; the interpreter never consults them again.

```python
import dis

def outer():
    n = 0
    def inner():
        return n + 1
    return inner

f = outer()
print(outer.__code__.co_cellvars, f.__code__.co_freevars)
print(type(f.__closure__[0]).__name__)
print([i.opname for i in dis.get_instructions(f) if "DEREF" in i.opname])
```

```output
('n',) ('n',)
cell
['LOAD_DEREF']
```

## Interview questions

1. **Explain the LEGB rule.** Python resolves a name by searching the Local, Enclosing, Global and Built-in scopes in that order, using the first match, and raises `NameError` if none has it.
2. **Why does `count += 1` inside a function raise `UnboundLocalError` when `count` is a global?** An assignment anywhere in the function makes the name local for the whole function, so the read part of `+=` looks for a local that has no value yet.
3. **What is the difference between `global` and `nonlocal`?** `global` rebinds a module-level name; `nonlocal` rebinds a name in the nearest enclosing function scope.
4. **What is a closure?** A function that keeps references to variables from the enclosing scope in which it was defined, even after that scope has finished executing.
5. **What does `[lambda: i for i in range(3)]` produce when each lambda is called, and how do you fix it?** Each returns 2, because they share one `i` that is looked up when called. Fix it with `lambda i=i: i`, a factory function or `functools.partial`.
6. **Does Python optimise tail recursion? What is the recursion limit?** No. The default limit is 1000 frames (`sys.getrecursionlimit()`); exceeding it raises `RecursionError`. Use iteration for deep recursion.
7. **Are type hints enforced at run time? Then why use them?** They are not enforced. They document intent, power IDE completion and let static checkers such as mypy catch bugs before the code runs.
8. **What is the difference between `Optional[int]` and a parameter with a default?** `Optional[int]` means the value may be `None`; a default makes the argument optional to pass. They are often used together: `x: int | None = None`.

## Summary

- Names are resolved by **LEGB**: Local, Enclosing, Global, Built-in.
- Any assignment makes a name local for the **whole** function. Use `global` or `nonlocal` to rebind an outer name, and prefer parameters and return values.
- A **closure** is an inner function that remembers enclosing variables. It captures variables, not values, so closures made in a loop share the loop variable unless you bind it with a default argument, a factory or `partial`.
- **Recursion** needs a base case and suits recursive data such as nested JSON. Python has no tail-call optimisation and a default depth limit of 1000; use loops for deep linear processing and `lru_cache` for repeated subproblems.
- **Type hints** (`list[float]`, `str | None`, `Callable[[float], float]`) are TypeScript-like annotations that Python does not enforce; use mypy or pyright to check them.
- **Docstrings** document the contract. Data Science libraries use the NumPy style (Parameters / Returns / Raises / Examples).

**Next:** iterators, generators, decorators and context managers.
