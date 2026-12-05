## What, why and how

**What.** This chapter covers four protocols that make Python code concise and memory-efficient:

- **Iterators**: the protocol behind every `for` loop, exposed through `iter()` and `next()`.
- **Generators**: functions that use `yield` to produce values lazily, one at a time.
- **Decorators**: the `@something` line above a function, which wraps it with extra behaviour.
- **Context managers**: the `with` statement, which guarantees that setup is followed by cleanup.

**Why.** Data Science code is full of these:

- `for chunk in pd.read_csv(path, chunksize=100_000)` iterates lazily over a file too big for memory.
- `with open(...) as f`, `with torch.no_grad():` and `with mlflow.start_run():` are all context managers.
- `@lru_cache`, `@pytest.fixture`, `@app.get("/predict")`, `@dataclass` and `@njit` (Numba) are decorators.

You need to read them to use these libraries, and writing them lets you build streaming pipelines and reusable utilities (timers, retries, logging) without copy-pasted boilerplate.

**How.** Each idea builds on the previous one:

1. Iterators explain what `for` does.
2. Generators are the easy way to write iterators.
3. Decorators apply the closures from the previous chapter.
4. Context managers can themselves be written as generators.

## Iterables and iterators

There are two roles to tell apart:

- An **iterable** is anything you can loop over: lists, tuples, strings, dicts, sets, files, `range`, DataFrames. It has an `__iter__` method that returns an iterator.
- An **iterator** is the object that does the looping. It has a `__next__` method that returns the next item, or raises `StopIteration` when there are no more. An iterator is also iterable: its `__iter__` returns itself.

A list is iterable but not an iterator. Each `for` loop over a list asks it for a **new** iterator, which is why you can loop over a list many times.

```python
nums = [10, 20, 30]
it = iter(nums)
print(type(nums).__name__, type(it).__name__)
print(hasattr(nums, "__next__"), hasattr(it, "__next__"))
print(iter(it) is it)
```

```output
list list_iterator
False True
True
```

## The iter() and next() functions

`iter(obj)` calls `obj.__iter__()`, and `next(it)` calls `it.__next__()`. You can drive an iterator by hand:

```python
it = iter(["a", "b"])
print(next(it))
print(next(it))
print(next(it, "<done>"))    # a default avoids StopIteration
next(it)
```

```output
a
b
<done>
Traceback (most recent call last):
  File "main.py", line 5, in <module>
    next(it)
StopIteration
```

### What a `for` loop really does

A `for` loop is shorthand for this:

```python
data = [3, 1, 2]

# for x in data:
#     print(x)
it = iter(data)
while True:
    try:
        x = next(it)
    except StopIteration:
        break
    print(x)
```

```output
3
1
2
```

So anything that implements `__iter__` works in `for`, `list()`, `sum()`, `sorted()`, unpacking, `in` and comprehensions.

### Iterators are single-use

An iterator remembers its position and never rewinds. Once exhausted, it stays exhausted:

```python
it = iter([1, 2, 3])
print(list(it))
print(list(it))

with open("transactions.csv") as f:
    header = next(f)                 # files are iterators over lines
    rest = sum(1 for _ in f)
print(header.strip())
print(rest, "data lines")
```

```output
[1, 2, 3]
[]
transaction_id,customer_id,date,category,amount,payment_method
201 data lines
```

> [!WARNING]
> `zip`, `map`, `filter`, `enumerate`, `reversed`, generator objects, file objects and `csv.reader` are all one-shot iterators. Passing one to two functions in turn is a common bug: the second function sees nothing. Materialise it with `list()` if you need it twice.

### Writing an iterator class

You will rarely need to, but implementing the protocol once makes everything else clear:

```python
class Countdown:
    def __init__(self, start):
        self.current = start

    def __iter__(self):
        return self

    def __next__(self):
        if self.current <= 0:
            raise StopIteration
        self.current -= 1
        return self.current + 1

print(list(Countdown(3)))
```

```output
[3, 2, 1]
```

> [!COMPARE]
> C#'s `IEnumerable<T>`/`IEnumerator<T>` (`GetEnumerator`, `MoveNext`, `Current`) and JavaScript's `[Symbol.iterator]()`/`next()` returning `{value, done}` are the same idea. Python signals the end with an exception (`StopIteration`) rather than a boolean.

## Generators

Writing iterator classes is verbose. A **generator function** is an ordinary `def` that contains `yield`. Calling it does **not** run the body; it returns a *generator object*, which is an iterator. Each `next()` runs the body until the next `yield`, hands out that value and **pauses**, keeping all local variables.

```python
def countdown(start):
    print("starting")
    n = start
    while n > 0:
        yield n
        n -= 1
    print("finished")

gen = countdown(3)
print(type(gen).__name__)
print(next(gen))
print(next(gen))
print(list(gen))
```

```output
generator
starting
3
2
finished
[1]
```

Notice that `"starting"` was printed only at the first `next()`, not when `countdown(3)` was called. `list(gen)` resumed the paused generator: it received the last value, 1, and the body ran on to print `"finished"` before `list` returned.

### The yield keyword

`yield` differs from `return` in three ways:

| | `return value` | `yield value` |
| --- | --- | --- |
| Effect | ends the function | pauses the function |
| Can appear | any number of times, but the first one executed ends the call | any number of times; each produces a value |
| Caller receives | the value | a generator; values arrive one per `next()` |

A `return` inside a generator ends iteration (it raises `StopIteration` for you). `yield from iterable` yields every item of another iterable:

```python
def chunks(items, size):
    for i in range(0, len(items), size):
        yield items[i:i + size]

def all_ids(batches):
    for batch in batches:
        yield from batch

batches = list(chunks(list(range(1, 8)), 3))
print(batches)
print(list(all_ids(batches)))
```

```output
[[1, 2, 3], [4, 5, 6], [7]]
[1, 2, 3, 4, 5, 6, 7]
```

### Why generators matter: constant memory

A generator holds only its current state, not all its values. That is how you process files larger than RAM:

```python
import sys

squares_list = [x * x for x in range(1_000_000)]
squares_gen = (x * x for x in range(1_000_000))
print(f"list: {sys.getsizeof(squares_list):,} bytes")
print(f"generator: {sys.getsizeof(squares_gen)} bytes")
print(sum(squares_gen) == sum(squares_list))
```

```output
list: 8,448,728 bytes
generator: 200 bytes
True
```

(The list figure counts only the list's array of pointers; the million int objects add more.)

Generators also allow **infinite** sequences, which a list cannot hold:

```python
from itertools import islice

def ids(prefix):
    n = 1
    while True:
        yield f"{prefix}-{n:04d}"
        n += 1

print(list(islice(ids("TX"), 3)))
```

```output
['TX-0001', 'TX-0002', 'TX-0003']
```

## Generator expressions

Phase 2 introduced generator expressions: a comprehension in parentheses. They are the one-line form of a generator function:

```python
rows = ["12.5", "", "7", "n/a", "30"]
values = (float(r) for r in rows if r.replace(".", "", 1).isdigit())
print(values)
print(sum(values))
```

```output
<generator object <genexpr> at 0x...>
49.5
```

When a generator expression is the only argument of a call, you can drop its parentheses: `sum(x for x in xs)`.

### Lazy pipelines

Chaining generators builds a **pipeline**. Each stage pulls one item at a time from the previous stage, so the whole file never sits in memory, as with Unix pipes or C# LINQ deferred execution:

```python
import csv

def read_rows(path):
    with open(path, newline="") as f:
        yield from csv.DictReader(f)

def valid(rows):
    for r in rows:
        if r["amount"]:
            yield r

def amounts(rows, category):
    for r in rows:
        if r["category"] == category:
            yield float(r["amount"])

pipeline = amounts(valid(read_rows("transactions.csv")), "Books")
print(f"Books total: {sum(pipeline):.2f}")
```

```output
Books total: 937.26
```

Nothing is read until `sum` starts pulling values. This is the same pattern as `pd.read_csv(..., chunksize=...)`, which yields one DataFrame per chunk.

### The itertools toolbox

The standard library's `itertools` module provides fast, lazy building blocks:

```python
from itertools import islice, chain, groupby, accumulate, count

print(list(islice(count(10, 5), 4)))          # 10, 15, 20, ... first 4
print(list(chain([1, 2], (3, 4), "ab")))       # concatenate iterables
print(list(accumulate([5, 3, 2])))             # running total

sales = [("2024-01", 10), ("2024-01", 5), ("2024-02", 7)]
for month, grp in groupby(sales, key=lambda s: s[0]):   # input must be sorted by key
    print(month, sum(v for _, v in grp))
```

```output
[10, 15, 20, 25]
[1, 2, 3, 4, 'a', 'b']
[5, 8, 10]
2024-01 15
2024-02 7
```

> [!WARNING]
> `itertools.groupby` groups **consecutive** equal keys, like Unix `uniq`, not like SQL `GROUP BY` or `df.groupby`. Sort by the key first, or use a dict or `defaultdict`.

## Decorators

A **decorator** is a function that takes a function and returns a replacement, usually a wrapper that adds behaviour before or after the original. The `@` syntax is shorthand:

```text
@timer
def train(...):
    ...

# means exactly:
def train(...):
    ...
train = timer(train)
```

Decorators combine three earlier ideas: functions are objects, `*args`/`**kwargs` forward any arguments, and closures remember `func`.

```python
def shout(func):
    def wrapper(*args, **kwargs):
        result = func(*args, **kwargs)
        return result.upper()
    return wrapper

@shout
def greet(name):
    return f"hello, {name}"

print(greet("ada"))
```

```output
HELLO, ADA
```

### Preserving metadata with `functools.wraps`

The wrapper replaces the original function, so its name and docstring are lost. That makes tracebacks, `help()` and tools such as pytest and FastAPI misbehave. `functools.wraps` copies the metadata across:

```python
import functools

def plain(func):
    def wrapper(*args, **kwargs):
        return func(*args, **kwargs)
    return wrapper

def proper(func):
    @functools.wraps(func)
    def wrapper(*args, **kwargs):
        return func(*args, **kwargs)
    return wrapper

@plain
def load():
    """Load the data."""

@proper
def clean():
    """Clean the data."""

print(load.__name__, load.__doc__)
print(clean.__name__, clean.__doc__)
```

```output
wrapper None
clean Clean the data.
```

Always use `@functools.wraps(func)` in your decorators.

### A timing decorator

```python
import functools
import time

def timer(func):
    @functools.wraps(func)
    def wrapper(*args, **kwargs):
        start = time.perf_counter()
        try:
            return func(*args, **kwargs)
        finally:
            elapsed = time.perf_counter() - start
            print(f"{func.__name__} took {elapsed:.3f}s")
    return wrapper

@timer
def slow_sum(n):
    return sum(i * i for i in range(n))

print(slow_sum(1_000_000))
```

```output
slow_sum took ...s
333332833333500000
```

The `try/finally` reports the time even if the function raises. `time.perf_counter()` is the right clock for measuring durations; `time.time()` can jump when the system clock is adjusted.

### Decorators with arguments

`@retry(times=3)` first **calls** `retry(times=3)`, which must return the actual decorator. That adds a third level of nesting:

```python
import functools

def retry(times):
    def decorator(func):
        @functools.wraps(func)
        def wrapper(*args, **kwargs):
            for attempt in range(1, times + 1):
                try:
                    return func(*args, **kwargs)
                except ConnectionError as e:
                    print(f"attempt {attempt} failed: {e}")
            raise RuntimeError(f"{func.__name__} failed after {times} attempts")
        return wrapper
    return decorator

responses = iter([ConnectionError("timeout"), ConnectionError("reset"), {"rows": 120}])

@retry(times=3)
def fetch():
    r = next(responses)
    if isinstance(r, Exception):
        raise r
    return r

print(fetch())
```

```output
attempt 1 failed: timeout
attempt 2 failed: reset
{'rows': 120}
```

Decorators stack. The one nearest the `def` is applied first:

```text
@app.get("/predict")     # applied second (outermost)
@timer                   # applied first
def predict(...): ...
```

> [!COMPARE]
> C# attributes (`[HttpGet]`) and TypeScript decorators (`@Component`) look similar, but they mostly attach **metadata** that a framework reads later. A Python decorator is plain code that runs at definition time and **replaces** the function with whatever it returns.

## Context managers

A **context manager** pairs setup with guaranteed cleanup. The `with` statement calls `__enter__` at the start and `__exit__` at the end, even if an exception occurs, like C#'s `using` or a `try/finally`:

```python
with open("notes.txt", "w") as f:
    f.write("hello\n")
print(f.closed)
```

```output
True
```

### Writing one with a class

```python
class Section:
    def __init__(self, name):
        self.name = name

    def __enter__(self):
        print(f"[start {self.name}]")
        return self                   # bound to the name after `as`

    def __exit__(self, exc_type, exc, tb):
        status = "error" if exc_type else "ok"
        print(f"[end {self.name}: {status}]")
        return False                  # False: let any exception propagate

with Section("load"):
    print("loading...")

try:
    with Section("parse"):
        int("abc")
except ValueError as e:
    print("caught:", e)
```

```output
[start load]
loading...
[end load: ok]
[start parse]
[end parse: error]
caught: invalid literal for int() with base 10: 'abc'
```

### Writing one with `contextlib.contextmanager`

Most custom context managers are simpler as a generator. Everything before `yield` is setup, the yielded value is bound by `as`, and everything after `yield` (inside `finally`) is cleanup:

```python
from contextlib import contextmanager
import time

@contextmanager
def timed(label):
    start = time.perf_counter()
    try:
        yield
    finally:
        print(f"{label}: {time.perf_counter() - start:.2f}s")

with timed("feature engineering"):
    total = sum(range(2_000_000))
print(total)
```

```output
feature engineering: ...s
1999999000000
```

Other context managers you will meet in Data Science:

| Context manager | Purpose |
| --- | --- |
| `open(path)` | closes the file |
| `pd.option_context("display.max_rows", 5)` | temporarily changes Pandas options |
| `np.errstate(divide="ignore")` | temporarily silences NumPy floating-point warnings |
| `torch.no_grad()` | disables gradient tracking during inference |
| `mlflow.start_run()` | opens and closes an experiment-tracking run |
| `contextlib.suppress(FileNotFoundError)` | ignores a specific exception |
| `tempfile.TemporaryDirectory()` | creates a directory and deletes it afterwards |

## Writing reusable data processing functions

The tools in this chapter combine into a style that scales from notebooks to production:

- **Small, single-purpose functions** that take data in and return data out (no globals).
- **Generators** for streaming stages, so the same code works on 1,000 rows or 100 million.
- **Parameters for anything that varies** (column names, thresholds, paths), with keyword-only flags.
- **Decorators for cross-cutting concerns** (timing, logging, retries, caching), so the core logic stays clean.
- **Context managers for resources** (files, connections, temporary settings).

## Writing clean and Pythonic functions

| Less Pythonic | Pythonic |
| --- | --- |
| `for i in range(len(xs)): print(i, xs[i])` | `for i, x in enumerate(xs):` |
| `for i in range(len(a)): f(a[i], b[i])` | `for x, y in zip(a, b, strict=True):` |
| `result = []` + loop + `append` | a comprehension |
| `sum([x for x in xs])` | `sum(x for x in xs)` |
| manual `f.close()` | `with open(...) as f:` |
| copy-pasted timing code | a `@timer` decorator |
| returning a huge list only to iterate it once | `yield` |
| `if len(xs) == 0:` | `if not xs:` |

## Examples

### Basic: a batching generator

Batching is needed for API calls, database inserts and mini-batch training.

```python
def batched(iterable, size):
    batch = []
    for item in iterable:
        batch.append(item)
        if len(batch) == size:
            yield batch
            batch = []
    if batch:
        yield batch

for b in batched(range(1, 11), 4):
    print(b)
```

```output
[1, 2, 3, 4]
[5, 6, 7, 8]
[9, 10]
```

Unlike the `chunks` function above, this works on any iterable, including generators and files, because it never calls `len()` or slices. Python 3.12 added `itertools.batched`, which yields tuples.

### Intermediate: a decorator that logs row counts

In data pipelines, a sudden drop in row count is often the first sign of a bug (a bad join, a filter that is too strict).

```python
import functools

def log_rows(func):
    @functools.wraps(func)
    def wrapper(rows, *args, **kwargs):
        rows = list(rows)
        out = func(rows, *args, **kwargs)
        print(f"{func.__name__:<16}{len(rows):>4} -> {len(out):>4} rows")
        return out
    return wrapper

@log_rows
def drop_missing(rows, col):
    return [r for r in rows if r.get(col) not in (None, "")]

@log_rows
def only_category(rows, cat):
    return [r for r in rows if r["category"] == cat]

import csv
with open("transactions.csv", newline="") as f:
    data = list(csv.DictReader(f))

books = only_category(drop_missing(data, "amount"), "Books")
```

```output
drop_missing     201 ->  196 rows
only_category    196 ->   44 rows
```

### Real-world Data Science: streaming aggregation of a large file

This processes `transactions.csv` as if it were too large for memory. Rows are streamed through generators and aggregated with constant memory per category. The pattern is identical for a 50 GB file.

```python
import csv
from collections import defaultdict
from contextlib import contextmanager
import time

@contextmanager
def timed(label):
    start = time.perf_counter()
    try:
        yield
    finally:
        print(f"[{label}: {time.perf_counter() - start:.3f}s]")

def stream(path):
    with open(path, newline="") as f:
        yield from csv.DictReader(f)

def parsed(rows):
    for r in rows:
        if r["amount"]:
            yield r["category"], float(r["amount"])

class Stats:
    __slots__ = ("n", "total", "max")
    def __init__(self):
        self.n, self.total, self.max = 0, 0.0, float("-inf")
    def add(self, x):
        self.n += 1
        self.total += x
        self.max = max(self.max, x)

with timed("aggregate"):
    by_cat = defaultdict(Stats)
    for cat, amount in parsed(stream("transactions.csv")):
        by_cat[cat].add(amount)

for cat, s in sorted(by_cat.items(), key=lambda kv: -kv[1].total):
    print(f"{cat:<12} n={s.n:>3}  total={s.total:>9,.2f}  mean={s.total / s.n:>7.2f}  max={s.max:>7.2f}")
```

```output
[aggregate: ...s]
Electronics  n= 31  total= 7,748.05  mean= 249.94  max= 525.20
Home         n= 34  total= 3,533.91  mean= 103.94  max= 275.44
Sports       n= 36  total= 3,170.93  mean=  88.08  max= 186.92
Clothing     n= 21  total= 1,454.41  mean=  69.26  max= 135.64
Groceries    n= 30  total= 1,224.46  mean=  40.82  max=  82.11
Books        n= 44  total=   937.26  mean=  21.30  max=  88.17
```

Electronics is only 31 of 196 transactions but 43% of revenue (7,748.05 of 18,069.02), because its mean basket is far larger. Only one row and one `Stats` object per category are in memory at any time. Computing a **median** this way would be harder: medians need all values (or an approximate algorithm), which is one reason Pandas loads data into memory. Phase 7 covers Pandas' chunked reading.

## Comparisons with other languages

| Concept | Python | C# | JavaScript / TypeScript |
| --- | --- | --- | --- |
| Iteration protocol | `__iter__` / `__next__`, `StopIteration` | `IEnumerable<T>` / `IEnumerator<T>` | `[Symbol.iterator]()` / `next()` → `{value, done}` |
| Lazy generator | `def` with `yield` | method with `yield return` | `function*` with `yield` |
| Delegate to inner iterable | `yield from xs` | `foreach ... yield return` | `yield* xs` |
| Lazy pipeline | generator chain, `itertools` | LINQ deferred execution | iterator helpers, RxJS |
| Function decorator | `@decorator`: replaces the function at definition time | attributes (metadata only) | TS decorators (mainly classes and members) |
| Scoped cleanup | `with` + `__enter__`/`__exit__` | `using` + `IDisposable` | `try/finally`; `using` (TS 5.2, explicit resource management) |

## Common mistakes

1. **Reusing an exhausted iterator** (a generator, `zip`, `map` or file) and silently getting nothing the second time.
2. **Calling `len()` on a generator**: `TypeError: object of type 'generator' has no len()`. Count with `sum(1 for _ in gen)`, which consumes it, or use a list.
3. **Expecting the body of a generator function to run when it is called.** Nothing runs until the first `next()`.
4. **Using `return value` in a generator** and expecting the caller to receive it; `for` loops ignore it.
5. **Forgetting `functools.wraps`**, which loses the function's name and docstring and confuses frameworks.
6. **Forgetting to return the wrapper's result** (`func(*args)` instead of `return func(*args)`), so the decorated function returns `None`.
7. **Confusing `@decorator` with `@decorator()`**: the second form needs a decorator factory.
8. **Using `itertools.groupby` on unsorted data** and getting fragmented groups.
9. **Opening a file inside a generator and abandoning the generator half-way.** The file closes only when the generator is garbage-collected or closed. Close generators explicitly or consume them fully when resources matter.

## Under the hood

- **Generator frames.** A generator object owns a suspended *frame*: its local variables plus the position of the last `yield`. `next()` resumes the frame; `yield` suspends it again. Since Python 3.11 the frame is stored inside the generator object itself.
- **`StopIteration`** is how every iterator ends. Inside a generator, `return` raises it for you. Since Python 3.7 (PEP 479), a `StopIteration` that escapes *from inside* a generator body becomes a `RuntimeError`, so bugs cannot silently end a loop early.
- **`generator.close()`** throws `GeneratorExit` into the paused frame, so `finally` blocks and `with` blocks inside the generator run. That is how `@contextmanager` ensures cleanup.
- **Decorators run at definition time**, when the module is imported, not when the function is called. Registration-style decorators (`@app.get`, `@pytest.fixture`) rely on this.
- **`with` desugars** roughly to: call `__enter__`; run the body in `try`; on exception call `__exit__(type, value, traceback)` and suppress the exception if it returns true; otherwise call `__exit__(None, None, None)`.

```python
def gen():
    try:
        yield 1
        yield 2
    finally:
        print("cleanup ran")

g = gen()
print(next(g))
print(g.gi_frame.f_lineno, g.gi_suspended)
g.close()
print(g.gi_frame)
```

```output
1
3 True
cleanup ran
None
```

## Interview questions

1. **What is the difference between an iterable and an iterator?** An iterable produces iterators via `__iter__`; an iterator produces values via `__next__`, keeps its position and is exhausted after one pass. Lists are iterable; generators and files are iterators.
2. **What does `yield` do, and how is a generator different from a function that returns a list?** `yield` pauses the function and produces one value; the generator resumes where it left off on the next `next()`. It is lazy, uses constant memory, can be infinite and can be consumed only once.
3. **How would you process a file larger than memory in Python?** Iterate it lazily: loop over the file object line by line, chain generators, or use `pd.read_csv(chunksize=...)`, and aggregate incrementally.
4. **What is a decorator? Write a timing decorator.** A callable that takes a function and returns a replacement; see the `timer` example with `functools.wraps`, `perf_counter` and `try/finally`.
5. **Why use `functools.wraps`?** It copies `__name__`, `__doc__`, `__module__`, `__qualname__` and `__wrapped__` to the wrapper, keeping introspection, debugging and documentation correct.
6. **What does the `with` statement guarantee? How do you write a context manager?** That `__exit__` (cleanup) runs whether or not the block raises. Write a class with `__enter__`/`__exit__`, or a generator decorated with `@contextlib.contextmanager` that uses `try: yield ... finally:`.
7. **Is `range(10)` an iterator?** No. It is an iterable sequence: it supports `len`, indexing and repeated iteration. `iter(range(10))` is the iterator.

## Summary

- **Iterables** hand out **iterators**; iterators produce values with `next()` until `StopIteration`. `for`, `sum`, `list` and unpacking all use this protocol.
- Iterators are **single-use**. Lists can be iterated many times; generators, `zip`, `map` and files cannot.
- **Generators** (`yield`) are lazy and pause between values. Chain them into pipelines to process data larger than memory. `itertools` provides fast lazy building blocks.
- **Decorators** wrap functions with reusable behaviour. Use `*args, **kwargs` and `functools.wraps`, and add an outer factory layer for decorators that take arguments.
- **Context managers** (`with`) guarantee cleanup. Write them as classes (`__enter__`/`__exit__`) or with `@contextmanager` and `try/yield/finally`.

**Next (Phase 4):** modules, imports and packages, followed by files, CSV, JSON and dates.
