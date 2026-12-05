## What, why and how

**What.** This chapter covers the flexible side of Python functions:

- **`*args`** collects any number of extra positional arguments into a tuple.
- **`**kwargs`** collects any number of extra keyword arguments into a dict.
- **`*` and `**` at a call site** unpack sequences and dicts into arguments.
- **Functions are first-class objects**: they can be stored in variables, passed to other functions and returned from them.
- **`lambda`** creates small anonymous functions.
- **Higher-order functions** take or return functions.

**Why.** Library signatures are full of these features:

- `plt.plot(*args, scalex=True, scaley=True, data=None, **kwargs)`
- `df.apply(func, axis=0, raw=False, result_type=None, args=(), **kwargs)`
- `sorted(rows, key=lambda r: r["date"])`

You need to read them to use the libraries, and to write wrappers, pipelines and reusable utilities of your own.

**How.** Learn packing (`*args`, `**kwargs` in definitions), then unpacking (`*`, `**` in calls), then treat functions as values: pass them, return them, and write them inline with `lambda`.

## Variable-length positional arguments

Sometimes a function should accept **any number** of arguments. `print`, `max` and `os.path.join` all do:

```python
print(max(3, 9, 4), max(1, 2, 3, 4, 5, 6))
import os.path
print(os.path.join("data", "raw", "2024", "sales.csv").replace("\\", "/"))
```

```output
9 6
data/raw/2024/sales.csv
```

You can write such functions yourself with a starred parameter.

## Understanding *args

A parameter written `*name` collects all **remaining positional arguments** into a **tuple**. By convention it is called `args`, but the `*` is what matters:

```python
def total(*amounts):
    print(type(amounts).__name__, amounts)
    return sum(amounts)

print(total(10, 20, 5))
print(total())
```

```output
tuple (10, 20, 5)
35
tuple ()
0
```

Regular parameters can come before `*args`. Any parameters **after** `*args` are keyword-only (the bare `*` you met in the previous chapter is the same idea, without collecting anything):

```python
def log(level, *messages, sep=" | "):
    print(f"[{level}] " + sep.join(str(m) for m in messages))

log("INFO", "loaded", 1200, "rows")
log("WARN", "missing values", 17, sep=" - ")
```

```output
[INFO] loaded | 1200 | rows
[WARN] missing values - 17
```

> [!COMPARE]
> - **C#**: `params int[] amounts`. It must be the last parameter, and the values have a single type.
> - **JavaScript/TypeScript**: rest parameters `(...amounts)` give an array.
> - **Python**: `*amounts` gives a tuple. Parameters after it become keyword-only.

## Understanding **kwargs

A parameter written `**name` collects all **remaining keyword arguments** into a **dict**, mapping names to values. It must be the last parameter:

```python
def make_record(id, **fields):
    print(type(fields).__name__, fields)
    return {"id": id, **fields}

rec = make_record("C001", name="Maya", city="Cardiff", segment="retail")
print(rec)
```

```output
dict {'name': 'Maya', 'city': 'Cardiff', 'segment': 'retail'}
{'id': 'C001', 'name': 'Maya', 'city': 'Cardiff', 'segment': 'retail'}
```

The full order of parameter kinds in a definition is:

```text
def f(pos_only, /, normal, *args, kw_only, **kwargs):
```

```python
def full(a, /, b, *args, c, d=4, **kwargs):
    return f"a={a} b={b} args={args} c={c} d={d} kwargs={kwargs}"

print(full(1, 2, 3, 4, c=5, e=6))
```

```output
a=1 b=2 args=(3, 4) c=5 d=4 kwargs={'e': 6}
```

### Why libraries use `**kwargs`: forwarding options

The most common professional use of `**kwargs` is **passing options through** to another function without listing them all. That is why `df.plot(...)` accepts Matplotlib options: Pandas forwards its unknown keyword arguments to Matplotlib.

```python
def read_table(path, *, required_columns=(), **read_options):
    # In real code: return pd.read_csv(path, **read_options)
    print(f"reading {path} with options {read_options}")
    print(f"will check columns: {list(required_columns)}")

read_table("sales.csv", sep=";", encoding="latin-1", required_columns=("date", "amount"))
```

```output
reading sales.csv with options {'sep': ';', 'encoding': 'latin-1'}
will check columns: ['date', 'amount']
```

> [!WARNING]
> `**kwargs` hides the real options from readers, IDE autocompletion and type checkers, and a misspelled option may be passed on silently instead of failing. Use it to *forward* options to another function, and list the parameters your own function understands explicitly.

## Argument unpacking

The same `*` and `**` symbols mean the **opposite** thing at a call site: they **unpack** a sequence into positional arguments, and a dict into keyword arguments.

```python
def describe(name, age, city):
    return f"{name} ({age}) from {city}"

row = ["Ada", 36, "London"]
print(describe(*row))                         # describe("Ada", 36, "London")

details = {"city": "Leeds", "age": 41, "name": "Alan"}
print(describe(**details))                    # describe(name="Alan", age=41, city="Leeds")

print(describe("Grace", **{"age": 85, "city": "New York"}))
```

```output
Ada (36) from London
Alan (41) from Leeds
Grace (85) from New York
```

| Where | `*` | `**` |
| --- | --- | --- |
| In a **definition** (`def f(*args, **kwargs)`) | **pack** extra positional args into a tuple | **pack** extra keyword args into a dict |
| In a **call** (`f(*seq, **mapping)`) | **unpack** an iterable into positional args | **unpack** a dict into keyword args |
| In a **literal** (`[*a, *b]`, `{**d1, **d2}`) | merge iterables | merge dicts |
| In an **assignment** (`first, *rest = xs`) | collect the rest into a list | — |

Common data idioms:

```python
points = [(1, 2), (3, 4), (5, 6)]
xs, ys = zip(*points)                       # unpack the list into zip's arguments
print(xs, ys)

base = {"sep": ",", "header": 0}
custom = {**base, "sep": ";"}               # merge, the later key wins
print(custom)

combined = [*range(3), *"ab"]
print(combined)

print(*["a", "b", "c"], sep=" -> ")         # unpack into print
```

```output
(1, 3, 5) (2, 4, 6)
{'sep': ';', 'header': 0}
[0, 1, 2, 'a', 'b']
a -> b -> c
```

### Forwarding everything: the wrapper pattern

Combining packing and unpacking lets a function accept any arguments and pass them on unchanged. This is the foundation of decorators (next chapter):

```python
import time

def timed_call(func, *args, **kwargs):
    start = time.perf_counter()
    result = func(*args, **kwargs)         # forward everything
    elapsed = time.perf_counter() - start
    print(f"{func.__name__} took {elapsed:.4f}s")
    return result

def slow_sum(n, *, step=1):
    return sum(range(0, n, step))

print(timed_call(slow_sum, 1_000_000, step=2))
```

```output
slow_sum took ...s
249999500000
```

(The timing varies from run to run.)

## First-class functions

In Python, functions are **objects**, like integers and lists. You can:

- assign them to variables
- store them in lists and dicts
- pass them as arguments
- return them from other functions

Each function also has attributes such as `__name__` and `__doc__`.

```python
def shout(text):
    return text.upper() + "!"

def whisper(text):
    return text.lower() + "..."

speak = shout                         # no parentheses: the function itself, not a call
print(speak("hello"))
print(speak is shout, speak.__name__)

styles = {"loud": shout, "quiet": whisper}
for name, fn in styles.items():
    print(name, fn("Data"))
```

```output
HELLO!
True shout
loud DATA!
quiet data...
```

The parentheses make the difference: `shout` is the function object; `shout("hi")` **calls** it. Forgetting the parentheses is a classic bug:

```python
def get_rows():
    return [1, 2, 3]

rows = get_rows                 # oops: no call
print(rows)
print(len(get_rows()))
```

```output
<function get_rows at 0x...>
3
```

A dict of functions is a clean replacement for long `if`/`elif` chains (a **dispatch table**):

```python
import statistics

AGGREGATIONS = {
    "mean": statistics.mean,
    "median": statistics.median,
    "max": max,
    "count": len,
}

def aggregate(values, how):
    try:
        return AGGREGATIONS[how](values)
    except KeyError:
        raise ValueError(f"unknown aggregation {how!r}; choose from {sorted(AGGREGATIONS)}") from None

data = [3, 9, 4, 10, 4]
print([aggregate(data, h) for h in ["mean", "median", "max", "count"]])
```

```output
[6, 4, 10, 5]
```

> [!COMPARE]
> JavaScript functions are first-class in exactly the same way. In C#, you need delegates (`Func<int, int>`, `Action`) or method groups. Python needs nothing special, because every function already is an object.

## Lambda functions

`lambda params: expression` creates a small **anonymous function** whose body is a **single expression**; its value is returned automatically:

```python
square = lambda x: x * x            # works, but see the note below
print(square(5))
print((lambda a, b=10: a + b)(1))
```

```output
25
11
```

Lambdas are meant to be used **inline**, where a short function is needed only once — above all as `key=` arguments:

```python
employees = [("Ada", "Data", 72000), ("Alan", "Eng", 68000), ("Grace", "Data", 81000)]
print(sorted(employees, key=lambda e: e[2], reverse=True)[0])
print(max(employees, key=lambda e: len(e[0])))
print(sorted(employees, key=lambda e: (e[1], -e[2])))
```

```output
('Grace', 'Data', 81000)
('Grace', 'Data', 81000)
[('Grace', 'Data', 81000), ('Ada', 'Data', 72000), ('Alan', 'Eng', 68000)]
```

Rules and limits:

- The body must be **one expression**: no statements, no assignments (except `:=`), no `return`, no multi-line blocks.
- Conditional expressions are allowed: `lambda x: "high" if x > 100 else "low"`.
- PEP 8 discourages assigning a lambda to a name (`square = lambda ...`). Use `def`, which gives the function a proper `__name__` for tracebacks.

> [!COMPARE]
> - Python: `lambda x: x * 2`
> - JavaScript: `x => x * 2`
> - C#: `x => x * 2`
>
> JavaScript and C# lambdas can contain block bodies `{ ... }`; Python's cannot. When the logic needs more than one expression, write a named `def`.

> [!DS]
> You will write lambdas constantly in Pandas: `df.sort_values(key=lambda s: s.str.lower())`, `df.assign(margin=lambda d: d.revenue - d.cost)`, `df.groupby("g").agg(p90=("x", lambda s: s.quantile(0.9)))`. Remember that `df.apply(lambda row: ..., axis=1)` calls a Python function once per row, which is slow on large frames. Prefer vectorised column arithmetic whenever possible (Phase 7).

## Higher-order functions

A **higher-order function** takes a function as an argument, or returns one. You have already used several: `sorted`, `min` and `max` (with `key`), `map` and `filter`.

### Taking a function as an argument

```python
def apply_to_column(rows, column, transform):
    return [{**row, column: transform(row[column])} for row in rows]

rows = [{"city": " leeds "}, {"city": "YORK"}]
print(apply_to_column(rows, "city", lambda s: s.strip().title()))
print(apply_to_column(rows, "city", str.lower))
```

```output
[{'city': 'Leeds'}, {'city': 'York'}]
[{'city': ' leeds '}, {'city': 'york'}]
```

`str.lower` is the **unbound method**: a function that takes the string as its first argument. Passing existing functions like this (`str.strip`, `len`, `float`) is often cleaner than writing a lambda.

### Returning a function (function factories)

```python
def make_scaler(factor):
    def scale(x):
        return x * factor
    return scale

to_pence = make_scaler(100)
to_percent = make_scaler(100)
double = make_scaler(2)
print(to_pence(1.25), double(21), to_pence.__name__)
```

```output
125.0 42 scale
```

The inner function "remembers" `factor` even after `make_scaler` has returned. That memory is called a **closure**, and the next chapter explains how it works and its main pitfall.

### Composing functions into a pipeline

```python
def pipeline(*steps):
    def run(value):
        for step in steps:
            value = step(value)
        return value
    return run

clean_name = pipeline(str.strip, str.lower, lambda s: " ".join(s.split()), str.title)
print([clean_name(n) for n in ["  ada   LOVELACE ", "grace  hopper"]])
```

```output
['Ada Lovelace', 'Grace Hopper']
```

This is the same idea as scikit-learn's `Pipeline` and Pandas' `df.pipe(f).pipe(g)`: build processing from small, testable steps.

### functools.partial

`functools.partial(f, *args, **kwargs)` creates a new function with some arguments pre-filled. It is a tidy alternative to a lambda:

```python
from functools import partial

def round_to(value, ndigits):
    return round(value, ndigits)

round2 = partial(round_to, ndigits=2)
print(list(map(round2, [3.14159, 2.71828])))

parse_hex = partial(int, base=16)
print(parse_hex("ff"), parse_hex("1a"))
```

```output
[3.14, 2.72]
255 26
```

## Examples

### Basic: a flexible average

```python
def mean(*values, ignore_none=True):
    if ignore_none:
        values = [v for v in values if v is not None]
    if not values:
        raise ValueError("mean() of no values")
    return sum(values) / len(values)

print(mean(3, 4, None, 5))
print(mean(*[10, 20, 30]))
```

```output
4.0
20.0
```

### Intermediate: configurable validators

```python
def between(lo, hi):
    return lambda x: lo <= x <= hi

def not_empty(x):
    return x not in (None, "")

RULES = {
    "age": [not_empty, between(0, 120)],
    "score": [not_empty, between(0.0, 1.0)],
}

def validate(record):
    errors = []
    for field, checks in RULES.items():
        value = record.get(field)
        for check in checks:
            try:
                ok = check(value)
            except TypeError:
                ok = False
            if not ok:
                name = getattr(check, "__name__", "check")
                errors.append(f"{field}: failed {name}")
                break
    return errors

print(validate({"age": 34, "score": 0.82}))
print(validate({"age": 150, "score": None}))
```

```output
[]
['age: failed <lambda>', 'score: failed not_empty']
```

The failure message for `age` reads `<lambda>`, because lambdas have no name. That is exactly why named `def` functions make better reusable rules.

### Real-world Data Science: a reusable aggregation report

```python
import csv
import statistics
from collections import defaultdict

def group_values(path, key, value, *, cast=float):
    groups = defaultdict(list)
    with open(path, newline="") as f:
        for row in csv.DictReader(f):
            if row[value]:
                groups[row[key]].append(cast(row[value]))
    return groups

def fmt(value):
    return f"{value:,.2f}" if isinstance(value, float) else f"{value:,}"

def report(groups, **metrics):
    for name, values in sorted(groups.items()):
        cells = ", ".join(f"{m}={fmt(fn(values))}" for m, fn in metrics.items())
        print(f"{name:<15}{cells}")

groups = group_values("transactions.csv", "payment_method", "amount")
report(groups, n=len, mean=statistics.mean, median=statistics.median, p_max=max)
```

```output
bank_transfer  n=59, mean=94.22, median=67.17, p_max=525.20
card           n=74, mean=102.41, median=74.47, p_max=487.18
paypal         n=63, mean=78.28, median=56.23, p_max=363.11
```

`report` accepts any number of named metric functions through `**metrics`, so new metrics need no code change. In every group the mean is well above the median, a sign of right-skewed spending: a few large purchases pull the mean up (Phase 12).

## Comparisons with other languages

| Concept | Python | C# | JavaScript |
| --- | --- | --- | --- |
| Variadic positional | `def f(*args)` → tuple | `params T[] args` | `function f(...args)` → array |
| Variadic named | `def f(**kwargs)` → dict | — (options object) | options object |
| Spread into call | `f(*xs, **opts)` | — (arrays to `params`) | `f(...xs)` |
| Merge dicts/objects | `{**a, **b}` | — | `{...a, ...b}` |
| Lambda | `lambda x: x + 1` (one expression) | `x => x + 1` / block bodies | `x => x + 1` / block bodies |
| Function type | any callable object | `Func<>`, `Action<>`, delegates | `Function` |
| Partial application | `functools.partial` | closures | `f.bind(null, a)` |

## Common mistakes

1. **Confusing packing and unpacking.** `*` in a `def` packs; `*` in a call unpacks.
2. **Passing a list where `*args` is expected:** `total([1, 2, 3])` passes **one** argument (the list). Use `total(*[1, 2, 3])`.
3. **Forgetting the call parentheses** (`rows = get_rows`) or adding them where a function is expected (`key=str.lower()` → `TypeError`).
4. **Complex lambdas**. If it needs a comment, it should be a `def`.
5. **Assigning lambdas to names** instead of using `def`.
6. **Swallowing typos with `**kwargs`**: misspelled options can be silently ignored or forwarded.
7. **Mutable `*args` assumptions**: `args` is a tuple, so `args.append(x)` raises `AttributeError`.
8. **`df.apply(lambda ...)` on large data** where a vectorised expression exists.

## Under the hood

- A function object holds its code object (`__code__`), its globals, its defaults and its closure cells. `callable(x)` reports whether `x` can be called. Classes, bound methods, `functools.partial` objects and instances with `__call__` are all callable.
- At a call, CPython builds the positional arguments into a vector and the keywords into a separate structure, then binds them to parameters following the signature. Extra positionals go into a new tuple for `*args`; extra keywords into a new dict for `**kwargs`.
- A `lambda` compiles to exactly the same kind of function object as `def`; the only differences are the syntax limits and the name `<lambda>`.
- Bound methods: `"abc".upper` is a bound method object that remembers its instance; `str.upper` is the plain function expecting the instance as its first argument.

```python
f = lambda x: x
def g(x):
    return x

print(type(f) is type(g), f.__name__, g.__name__)
print(callable(len), callable(42), callable(str.upper))
method = "data".upper
print(method(), method.__self__)
```

```output
True <lambda> g
True False True
DATA data
```

## Interview questions

1. **What are `*args` and `**kwargs`?** Starred parameters that collect extra positional arguments into a tuple and extra keyword arguments into a dict.
2. **What does `f(*xs, **d)` do?** It unpacks the iterable `xs` into positional arguments and the dict `d` into keyword arguments.
3. **What is a first-class function?** A function that is a value: it can be assigned, stored, passed as an argument and returned.
4. **What are the limitations of `lambda`?** A single expression, no statements or annotations, and an anonymous `<lambda>` name in tracebacks. Use `def` for anything non-trivial.
5. **What is a higher-order function? Give examples from the standard library.** A function that takes or returns functions: `sorted`/`min`/`max` with `key`, `map`, `filter`, `functools.partial`, decorators.
6. **How would you write a wrapper that forwards all arguments to another function?** `def wrapper(*args, **kwargs): return func(*args, **kwargs)`.

## Summary

- In a definition, `*args` packs extra positional arguments into a tuple and `**kwargs` packs extra keyword arguments into a dict. Parameters after `*args` are keyword-only.
- In a call, `*seq` and `**mapping` unpack. In literals, `[*a, *b]` and `{**a, **b}` merge.
- Use `**kwargs` mainly to forward options to another function; list your own options explicitly.
- Functions are first-class objects: store them in dicts (dispatch tables), pass them (`key=`), return them (factories).
- `lambda` is for short, single-expression, inline functions; use `def` otherwise.
- Higher-order functions and `functools.partial` let you build pipelines from small, testable pieces.

**Next:** scope in depth, closures, recursion, and type hints.
