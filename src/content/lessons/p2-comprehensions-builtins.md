## What, why and how

**What.** **Comprehensions** build a new list, dict or set from an iterable in one expression, optionally filtering, like a compact `for` loop. Python also ships built-in functions that transform iterables:

- `enumerate`
- `zip`
- `sorted`
- `map`, `filter`
- `sum`, `min`, `max`, `any`, `all`

The standard-library `collections` module adds specialised containers:

- `Counter`
- `defaultdict`
- `namedtuple`
- `deque`

**Why.** These are the idioms that make Python code short and readable, and that reviewers expect. They replace most explicit "create empty list, loop, append" code. If you know C#'s LINQ or JavaScript's `map`/`filter`/`reduce`, you already know the ideas; this chapter maps them onto Python.

**How.** Learn comprehension syntax by translating loops, then the built-in tools, then `collections`, and finish with a guide to choosing the right data structure.

## List comprehensions

A **list comprehension** has the form `[expression for item in iterable if condition]`:

```python
prices = [12.5, 3.0, 47.99, 8.25, 120.0]

# Loop version
with_vat = []
for p in prices:
    if p > 10:
        with_vat.append(round(p * 1.2, 2))

# Comprehension version: the same result
with_vat_2 = [round(p * 1.2, 2) for p in prices if p > 10]
print(with_vat)
print(with_vat == with_vat_2)
```

```output
[15.0, 57.59, 144.0]
True
```

Read it as: "give me `round(p * 1.2, 2)`, for each `p` in `prices`, if `p > 10`". The parts map directly onto the loop:

```text
[ round(p * 1.2, 2)   for p in prices   if p > 10 ]
  ^ what to collect   ^ the loop         ^ optional filter
```

> [!COMPARE]
> - **C# LINQ**: `prices.Where(p => p > 10).Select(p => Math.Round(p * 1.2, 2)).ToList()`
> - **JavaScript**: `prices.filter(p => p > 10).map(p => Math.round(p * 1.2 * 100) / 100)`
> - **Python**: `[round(p * 1.2, 2) for p in prices if p > 10]`. Note that the "select" comes first and the "where" comes last.

### Transform with a conditional expression

A filter (`if` at the end) **drops** items. A conditional expression (`x if cond else y` at the front) **transforms** every item:

```python
values = [4, -2, 7, -9, 0]
positives_only = [v for v in values if v > 0]              # filter
clipped = [v if v > 0 else 0 for v in values]              # transform all
labels = ["pos" if v > 0 else "neg" if v < 0 else "zero" for v in values]
print(positives_only, clipped, labels)
```

```output
[4, 7] [4, 0, 7, 0, 0] ['pos', 'neg', 'pos', 'neg', 'zero']
```

### Nested loops in a comprehension

Multiple `for` clauses nest from **left to right**, in the same order as the equivalent loops:

```python
sizes = ["S", "M"]
colours = ["red", "blue"]
variants = [f"{s}-{c}" for s in sizes for c in colours]
print(variants)

matrix = [[1, 2, 3], [4, 5, 6]]
flat = [x for row in matrix for x in row]       # flatten one level
print(flat)
```

```output
['S-red', 'S-blue', 'M-red', 'M-blue']
[1, 2, 3, 4, 5, 6]
```

Keep comprehensions readable: two `for` clauses is usually the limit. If a comprehension no longer fits comfortably on a line or two, write a loop or a helper function.

### Comprehension scope

The comprehension's loop variable is local to the comprehension and does not leak (unlike a `for` loop):

```python
x = 100
squares = [x * x for x in range(3)]
print(squares, x)
```

```output
[0, 1, 4] 100
```

## Dictionary comprehensions

`{key_expr: value_expr for item in iterable if condition}` builds a dict:

```python
names = ["Ada", "Alan", "Grace"]
lengths = {name: len(name) for name in names}
print(lengths)

prices = {"apple": 0.5, "pear": 0.75, "plum": 0.3}
pricey = {k: v for k, v in prices.items() if v >= 0.5}
in_pence = {k: round(v * 100) for k, v in prices.items()}
inverted = {v: k for k, v in prices.items()}           # swap keys and values
print(pricey, in_pence, inverted, sep="\n")
```

```output
{'Ada': 3, 'Alan': 4, 'Grace': 5}
{'apple': 0.5, 'pear': 0.75}
{'apple': 50, 'pear': 75, 'plum': 30}
{0.5: 'apple', 0.75: 'pear', 0.3: 'plum'}
```

When inverting a dict, duplicate values collapse: the last key wins.

A common use is building a **lookup index** from a list of records:

```python
customers = [{"id": "C1", "name": "Maya"}, {"id": "C2", "name": "Finn"}]
by_id = {c["id"]: c for c in customers}
print(by_id["C2"]["name"])
```

```output
Finn
```

## Set comprehensions

`{expression for item in iterable}` (braces, no colon) builds a set, which removes duplicates automatically:

```python
emails = ["Ada@X.com", "ada@x.com ", "alan@y.org", "ALAN@Y.ORG"]
domains = {e.strip().lower().split("@")[1] for e in emails}
unique_emails = {e.strip().lower() for e in emails}
print(sorted(domains), len(unique_emails))
```

```output
['x.com', 'y.org'] 2
```

### Generator expressions

With **parentheses** instead of brackets you get a **generator expression**: it produces values lazily, one at a time, without building a list in memory. Pass one directly to functions that consume an iterable, such as `sum`, `max`, `any` and `"".join`:

```python
total_squares = sum(x * x for x in range(1_000_000))   # no million-element list
print(total_squares)
print(any(word.startswith("py") for word in ["java", "python", "rust"]))
```

```output
333332833333500000
True
```

There is no tuple comprehension: `(x for x in ...)` is a generator. Use `tuple(x for x in ...)` if you need a tuple. Phase 3 covers generators in depth.

## The enumerate() function

`enumerate(iterable, start=0)` yields `(index, item)` pairs, so you never need `range(len(...))`:

```python
steps = ["load", "clean", "model", "report"]
for i, step in enumerate(steps, start=1):
    print(f"Step {i}: {step}")

first_long = next(i for i, s in enumerate(steps) if len(s) > 4)
print("first long step at index", first_long)
```

```output
Step 1: load
Step 2: clean
Step 3: model
Step 4: report
first long step at index 1
```

`next(generator)` returns the first value the generator produces. It is a concise "find first" (C#'s `First(...)`, JavaScript's `findIndex`).

## The zip() function

`zip(a, b, ...)` pairs up elements from several iterables, position by position:

```python
names = ["Ada", "Alan", "Grace"]
scores = [91, 78, 88]
teams = ["red", "blue", "red"]
for name, score, team in zip(names, scores, teams):
    print(name, score, team)

score_by_name = dict(zip(names, scores))
print(score_by_name)
```

```output
Ada 91 red
Alan 78 blue
Grace 88 red
{'Ada': 91, 'Alan': 78, 'Grace': 88}
```

`zip` stops at the **shortest** input, silently. In Python 3.10+, pass `strict=True` to raise an error when the lengths differ — strongly recommended when the lengths should match, as with columns of a dataset:

```python
features = [1.0, 2.0, 3.0]
labels = [0, 1]
print(list(zip(features, labels)))
print(list(zip(features, labels, strict=True)))
```

```output
[(1.0, 0), (2.0, 1)]
Traceback (most recent call last):
  File "main.py", line 4, in <module>
    print(list(zip(features, labels, strict=True)))
          ^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
ValueError: zip() argument 2 is shorter than argument 1
```

`zip(*rows)` "unzips" or transposes, because `*` unpacks the rows as separate arguments:

```python
pairs = [("a", 1), ("b", 2), ("c", 3)]
letters, numbers = zip(*pairs)
print(letters, numbers)
```

```output
('a', 'b', 'c') (1, 2, 3)
```

## The sorted() function

`sorted(iterable, key=None, reverse=False)` returns a new sorted list from any iterable. The `key` function computes the sort value for each item:

```python
products = [
    {"name": "Desk", "price": 120.0, "stock": 4},
    {"name": "Lamp", "price": 35.0, "stock": 0},
    {"name": "Chair", "price": 85.0, "stock": 12},
]
by_price = sorted(products, key=lambda p: p["price"])
print([p["name"] for p in by_price])

by_stock_then_name = sorted(products, key=lambda p: (-p["stock"], p["name"]))
print([p["name"] for p in by_stock_then_name])

print(sorted({"b": 2, "a": 1}))               # sorting a dict gives its sorted keys
print(sorted("data"))                          # sorting a string gives characters
```

```output
['Lamp', 'Chair', 'Desk']
['Chair', 'Desk', 'Lamp']
['a', 'b']
['a', 'a', 'd', 't']
```

`lambda p: p["price"]` is a small anonymous function (Phase 3). The standard library's `operator.itemgetter("price")` and `operator.attrgetter("price")` do the same thing slightly faster.

`min` and `max` take the same `key=` argument and return the item itself, not the key value:

```python
products = [("Desk", 120.0), ("Lamp", 35.0), ("Chair", 85.0)]
cheapest = min(products, key=lambda p: p[1])
print(cheapest)
print(max([], default=None))      # avoid ValueError on empty input
```

```output
('Lamp', 35.0)
None
```

## The map() function

`map(function, iterable, ...)` applies a function to every item, lazily:

```python
raw = ["12", "7", "30"]
numbers = list(map(int, raw))
print(numbers)
print(list(map(round, [1.26, 2.71], [1, 1])))    # several iterables -> several arguments
```

```output
[12, 7, 30]
[1.3, 2.7]
```

`map` returns an **iterator**, not a list: wrap it in `list()` to see the values. It can be consumed only once.

In idiomatic Python, a comprehension is usually preferred: `[int(s) for s in raw]` reads more naturally than `list(map(int, raw))`, and it can filter too. `map` is neat when you already have a named function (`map(str.strip, lines)`).

> [!NOTE]
> Pandas also has `Series.map` and `Series.apply`, which look similar but are different methods on Pandas objects (Phase 7). For numeric columns, vectorised arithmetic (`df["price"] * 1.2`) is much faster than either.

## The filter() function

`filter(function, iterable)` keeps the items for which the function returns a truthy value:

```python
values = [3, -1, 0, 8, -5]
print(list(filter(lambda v: v > 0, values)))
print(list(filter(None, ["a", "", None, "b", 0])))   # None as the function: keep truthy items
```

```output
[3, 8]
['a', 'b']
```

The comprehension `[v for v in values if v > 0]` is the more common spelling.

### reduce

`functools.reduce(function, iterable, initial)` folds a sequence into one value (C#'s `Aggregate`, JavaScript's `reduce`). It exists, but Python programmers reach for `sum`, `min`, `max`, `any`, `all`, `math.prod` or a plain loop first, because they are clearer:

```python
from functools import reduce
import math

growth = [1.05, 0.98, 1.10]
print(round(reduce(lambda acc, g: acc * g, growth, 1.0), 4))
print(round(math.prod(growth), 4))
```

```output
1.1319
1.1319
```

### Aggregating built-ins

| Function | Returns |
| --- | --- |
| `sum(it, start=0)` | total |
| `min(it, key=, default=)` / `max(...)` | smallest / largest item |
| `any(it)` | `True` if at least one item is truthy (short-circuits) |
| `all(it)` | `True` if every item is truthy (`True` for empty input) |
| `len(x)` | size (containers only, not iterators) |
| `math.prod(it)` | product |
| `statistics.mean`, `median`, `stdev` | basic statistics (Phase 12 for real stats) |

## The collections module

### Counter: counting things

`Counter` is a dict subclass for counting hashable items:

```python
from collections import Counter

payments = ["card", "paypal", "card", "cash", "card", "paypal"]
counts = Counter(payments)
print(counts)
print(counts["card"], counts["bitcoin"])      # missing keys count as 0
print(counts.most_common(2))

words = "to be or not to be".split()
print(Counter(words).most_common(1))
```

```output
Counter({'card': 3, 'paypal': 2, 'cash': 1})
3 0
[('card', 3), ('paypal', 2)]
[('to', 2)]
```

Counters support arithmetic (`c1 + c2`, `c1 - c2`) and `update()` for incremental counting. Pandas' equivalent is `series.value_counts()`.

### defaultdict: dicts with automatic defaults

`defaultdict(factory)` calls `factory()` to create a value whenever a missing key is accessed. It replaces `setdefault` and `get(..., 0)` patterns:

```python
from collections import defaultdict

orders = [("C1", 20.0), ("C2", 35.5), ("C1", 12.25), ("C3", 8.0)]
by_customer = defaultdict(list)
totals = defaultdict(float)
for cid, amount in orders:
    by_customer[cid].append(amount)
    totals[cid] += amount
print(dict(by_customer))
print(dict(totals))
```

```output
{'C1': [20.0, 12.25], 'C2': [35.5], 'C3': [8.0]}
{'C1': 32.25, 'C2': 35.5, 'C3': 8.0}
```

Beware: merely *reading* a missing key inserts it (`totals["C9"]` creates `0.0`). Use `in` or `.get()` when you only want to look.

### namedtuple: lightweight records

```python
from collections import namedtuple

Txn = namedtuple("Txn", "id customer amount")
t = Txn("T1", "C1", 19.99)
print(t.amount, t[2], t)
print(t._asdict())
t2 = t._replace(amount=25.0)        # tuples are immutable: create a modified copy
print(t2)
```

```output
19.99 19.99 Txn(id='T1', customer='C1', amount=19.99)
{'id': 'T1', 'customer': 'C1', 'amount': 19.99}
Txn(id='T1', customer='C1', amount=25.0)
```

For records with defaults, type hints and methods, prefer `dataclasses` (Phase 5) or `typing.NamedTuple` (Phase 3).

### deque: fast at both ends

`deque` (pronounced "deck") is a double-ended queue with O(1) appends and pops at both ends. Lists are O(n) at the front. With `maxlen` it keeps only the latest items, which is perfect for sliding windows:

```python
from collections import deque

queue = deque(["job1", "job2"])
queue.append("job3")
queue.appendleft("urgent")
print(queue.popleft(), list(queue))

last_three = deque(maxlen=3)
for reading in [10, 12, 11, 15, 14]:
    last_three.append(reading)
    print(list(last_three), round(sum(last_three) / len(last_three), 2))
```

```output
urgent ['job1', 'job2', 'job3']
[10] 10.0
[10, 12] 11.0
[10, 12, 11] 11.0
[12, 11, 15] 12.67
[11, 15, 14] 13.33
```

### Others worth knowing

- `OrderedDict`: a dict with extra ordering operations (`move_to_end`). Mostly historical, since plain dicts are ordered now.
- `ChainMap`: looks keys up in several dicts in order (layered configuration).
- `itertools` (a separate module): `chain`, `groupby`, `islice`, `product`, `combinations`, `accumulate`. Powerful iteration building blocks, revisited in Phase 3.

## Choosing the appropriate Python data structure

| You need… | Use | Why |
| --- | --- | --- |
| An ordered sequence that changes | `list` | Fast append and index |
| A fixed record of a few fields | `tuple` / `namedtuple` / dataclass | Immutable, hashable, self-documenting |
| Lookup by key | `dict` | O(1) average access |
| Counting occurrences | `Counter` | Counting built in, `most_common` |
| Grouping items under keys | `defaultdict(list)` | No missing-key handling needed |
| Unique values / fast membership | `set` (`frozenset` if it must be hashable) | O(1) `in`, set algebra |
| A queue or sliding window | `deque` (with `maxlen`) | O(1) at both ends |
| Sorted data with fast insertion | `bisect` on a list, or the `sortedcontainers` package | Keeps order cheaply |
| Large numeric arrays | NumPy `ndarray` | Contiguous, vectorised, memory-efficient |
| Tabular data with mixed column types | Pandas `DataFrame` | Labelled columns, groupby, joins, I/O |

> [!DS]
> A good rule for Data Science: **use built-in collections for structure and metadata** (configs, lookups, lists of file names, small results), and **NumPy/Pandas for the data itself**. Once you are iterating over more than a few thousand numeric rows in Python, it is time to switch to arrays.

## Examples

### Basic: cleaning a list of strings

```python
raw = [" 42", "17 ", "", "n/a", "8", "  "]
numbers = [int(s) for s in (r.strip() for r in raw) if s.isdigit()]
print(numbers, sum(numbers))
```

```output
[42, 17, 8] 67
```

The inner generator strips each value once; the outer comprehension filters and converts.

### Intermediate: a word-frequency report

```python
from collections import Counter
import string

text = """Data science combines statistics, programming and domain knowledge.
Statistics without programming is slow; programming without statistics is risky."""
words = [w.strip(string.punctuation).lower() for w in text.split()]
stop = {"and", "is", "without"}
freq = Counter(w for w in words if w and w not in stop)
for word, n in freq.most_common(3):
    print(f"{word:<12}{'#' * n} {n}")
```

```output
statistics  ### 3
programming ### 3
data        # 1
```

### Real-world Data Science: summarising the A/B test file

Using the playground's `ab_test.csv` (columns `user_id, group, converted, revenue`):

```python
import csv
from collections import defaultdict

stats = defaultdict(lambda: {"users": 0, "conversions": 0, "revenue": 0.0})
with open("ab_test.csv", newline="") as f:
    for row in csv.DictReader(f):
        g = stats[row["group"]]
        g["users"] += 1
        g["conversions"] += int(row["converted"])
        g["revenue"] += float(row["revenue"])

summary = {
    group: {
        "users": s["users"],
        "conversion_rate": round(s["conversions"] / s["users"], 4),
        "revenue_per_user": round(s["revenue"] / s["users"], 2),
    }
    for group, s in sorted(stats.items())
}
for group, s in summary.items():
    print(group, s)
```

```output
control {'users': 300, 'conversion_rate': 0.0933, 'revenue_per_user': 4.68}
treatment {'users': 300, 'conversion_rate': 0.0867, 'revenue_per_user': 3.98}
```

The treatment group converted slightly *less* (8.7% vs 9.3%). Whether a difference of this size is real or just noise, with 300 users per group, is a statistics question: Phase 12 answers it with a hypothesis test.

## Comparisons with other languages

| Task | Python | C# LINQ | JavaScript |
| --- | --- | --- | --- |
| Map | `[f(x) for x in xs]` | `xs.Select(f)` | `xs.map(f)` |
| Filter | `[x for x in xs if p(x)]` | `xs.Where(p)` | `xs.filter(p)` |
| Map + filter | `[f(x) for x in xs if p(x)]` | `.Where(p).Select(f)` | `.filter(p).map(f)` |
| Flatten | `[y for x in xs for y in x]` | `xs.SelectMany(x => x)` | `xs.flat()` |
| To dictionary | `{k(x): v(x) for x in xs}` | `xs.ToDictionary(k, v)` | `Object.fromEntries(...)` |
| Distinct | `set(xs)` / `{f(x) for x in xs}` | `xs.Distinct()` | `new Set(xs)` |
| Any / All | `any(...)`, `all(...)` | `Any`, `All` | `some`, `every` |
| First match | `next((x for x in xs if p(x)), None)` | `FirstOrDefault(p)` | `find(p)` |
| Sort by key | `sorted(xs, key=k)` | `OrderBy(k)` | `[...xs].sort((a, b) => ...)` |
| Group | `defaultdict(list)` / `itertools.groupby` | `GroupBy(k)` | `Object.groupBy(xs, k)` |
| Count | `Counter(xs)` | `GroupBy(...).Count()` | manual / `reduce` |
| Index + item | `enumerate(xs)` | `Select((x, i) => ...)` | `xs.entries()` |
| Pair up | `zip(a, b)` | `a.Zip(b)` | manual |
| Laziness | generators, `map`, `filter`, `zip` are lazy | LINQ is lazy until `ToList()` | arrays are eager |

## Common mistakes

1. **Over-complex comprehensions** (three `for`s and two `if`s). Use a loop.
2. **Putting the `if`/`else` in the wrong place.** A filter goes at the end (`if` only); a transformation goes at the front (`a if c else b`).
3. **Using a comprehension for side effects:** `[print(x) for x in xs]` builds a useless list of `None`s. Use a loop.
4. **Forgetting that `map`, `filter`, `zip` and generators are single-use iterators.** A second pass yields nothing.
5. **`zip` silently truncating** mismatched lengths. Use `strict=True`.
6. **Reading a missing key of a `defaultdict`** and accidentally inserting it.
7. **`max([])`** raises `ValueError`. Pass `default=`.
8. **Building huge intermediate lists** inside `sum([...])`. Drop the brackets to use a generator.

```python
squares = map(lambda x: x * x, [1, 2, 3])
print(list(squares))
print(list(squares))        # already exhausted
```

```output
[1, 4, 9]
[]
```

## Under the hood

- Comprehensions compile to a tight loop with specialised bytecode (`LIST_APPEND`, `MAP_ADD`, `SET_ADD`). They are typically faster than the equivalent `append` loop because they avoid the repeated attribute lookup of `.append`. Since Python 3.12 (PEP 709), comprehensions are **inlined** into the surrounding function instead of creating a hidden function call, which makes them faster still.
- `map`, `filter`, `zip`, `enumerate` and `reversed` return **iterator objects** that compute items on demand. They use constant memory regardless of the input size.
- `Counter` and `defaultdict` are implemented in C on top of `dict`. `defaultdict` overrides `__missing__`, the hook `dict.__getitem__` calls for absent keys.
- `sorted` uses the same stable Timsort/Powersort as `list.sort`. A `key` function is called once per element (the "decorate–sort–undecorate" pattern), not once per comparison.

```python
from collections import defaultdict

class Zeroes(dict):
    def __missing__(self, key):
        return 0

z = Zeroes(a=1)
print(z["a"], z["missing"], "missing" in z)
d = defaultdict(int)
d["x"]
print(dict(d))
```

```output
1 0 False
{'x': 0}
```

`__missing__` returning a value (without storing it) gives a "read-only default", while `defaultdict` stores the new key.

## Interview questions

1. **Rewrite this loop as a comprehension:** `out = []; for x in xs: if x % 2 == 0: out.append(x ** 2)`. Answer: `[x ** 2 for x in xs if x % 2 == 0]`.
2. **What is the difference between a list comprehension and a generator expression?** A list comprehension builds the whole list eagerly; a generator expression yields items lazily with constant memory, and can be iterated once.
3. **How would you count the frequency of items?** `collections.Counter(items)`; `most_common(n)` gives the top n.
4. **What does `zip` do with sequences of different lengths?** It stops at the shortest, unless `strict=True` (3.10+), which raises `ValueError`.
5. **When would you use `deque` instead of a list?** For queues or sliding windows needing O(1) operations at both ends, or a bounded "last N items" buffer with `maxlen`.
6. **`defaultdict` vs `dict.get` vs `setdefault`?** `defaultdict` creates missing values automatically on access; `get` reads with a default without inserting; `setdefault` inserts a default only when the key is missing.
7. **How do you sort a list of dicts by two fields?** `sorted(rows, key=lambda r: (r["a"], -r["b"]))`.

## Summary

- Comprehensions: `[f(x) for x in xs if cond]`, `{k: v for ...}`, `{x for ...}`, and lazy generator expressions `(f(x) for x in xs)`. Filters go at the end; conditional transforms at the front.
- `enumerate` for indexes; `zip` (with `strict=True`) for parallel sequences and transposing; `sorted`/`min`/`max` with `key=`.
- `map` and `filter` exist, but comprehensions are usually preferred. `sum`, `any`, `all` and `math.prod` cover most reductions.
- `collections`: `Counter` (counting), `defaultdict` (grouping/accumulating), `namedtuple` (records), `deque` (queues, sliding windows).
- Choose structures by access pattern, and move numeric data to NumPy/Pandas.

**Phase 2 complete.** Next, Phase 3 covers functions: how to define them, pass arguments, and use Python's functional features.
