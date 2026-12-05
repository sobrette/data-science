## What, why and how

**What.** Python's **object model** describes how values exist in memory and how names refer to them. Four ideas fit together:

1. Every value is an **object**, with an identity, a type and a value.
2. Variables, list elements, dict values and function parameters are all **references** to objects.
3. Some objects are **mutable** (can change in place); others are **immutable**.
4. **Hashable** objects can be dict keys and set members, which in practice means immutable ones.

**Why.** Most "Python changed my data behind my back" bugs come from this model:

- a list shared between two variables
- a function that modifies its argument
- a "copy" that is not a copy
- a nested structure copied only one level deep

The same model explains Pandas' `SettingWithCopyWarning` and NumPy views. Once you understand it, these behaviours become predictable.

**How.** Use the interactive diagram, then work through mutability, hashability, references and copying, each with runnable code.

## Names, objects and references

Recall from Phase 1: an assignment binds a **name** to an **object**; it never copies.

```python
a = [1, 2, 3]
b = a                 # bind b to the SAME object
print(id(a) == id(b), a is b)
b.append(4)
print(a)
```

```output
True True
[1, 2, 3, 4]
```

`id(x)` returns an integer that uniquely identifies the object during its lifetime (in CPython, its memory address). `a is b` is equivalent to `id(a) == id(b)`.

Step through the operations below. On the left are names, on the right objects, and the arrows are references. Watch what `b = a`, `.copy()`, `+=` and `b = b + [6]` do:

```widget
object-references
```

## Mutable versus immutable objects

| Immutable (cannot change) | Mutable (can change in place) |
| --- | --- |
| `int`, `float`, `complex`, `bool` | `list` |
| `str`, `bytes` | `dict` |
| `tuple`, `frozenset` | `set` |
| `None`, `range` | `bytearray` |
| | most user-defined class instances |
| | NumPy arrays, Pandas DataFrames and Series |

An **immutable** object's value can never change after creation. Operations that *look* like modifications create a **new object** and rebind the name:

```python
s = "data"
print(id(s))
s += " science"                 # creates a new string; s now refers to it
print(id(s))
```

```output
...
...
```

(The two `id`s differ; the exact numbers vary from run to run.) Compare a list, which really is modified in place:

```python
xs = [1, 2]
before = id(xs)
xs += [3]                       # list.__iadd__ extends in place
print(id(xs) == before, xs)

t = (1, 2)
before = id(t)
t += (3,)                       # tuples are immutable: a new tuple
print(id(t) == before, t)
```

```output
True [1, 2, 3]
False (1, 2, 3)
```

### Why it matters: shared references

When an object is **immutable**, sharing it is always safe: nobody can change it under you. When it is **mutable**, every name referring to it sees every change:

```python
default_tags = ["new"]
product_a = {"name": "Pen", "tags": default_tags}
product_b = {"name": "Ink", "tags": default_tags}
product_a["tags"].append("sale")
print(product_b["tags"])
```

```output
['new', 'sale']
```

Both products refer to the **same** list, so tagging one product tagged both. Fix by giving each its own list: `"tags": list(default_tags)`.

### Functions receive references

Python passes arguments by **object reference** (sometimes called "call by sharing"): the parameter becomes a new name for the caller's object. Therefore:

- **Mutating** a mutable argument inside a function changes the caller's object.
- **Rebinding** the parameter inside the function does not affect the caller.

```python
def add_discount(prices):
    for i in range(len(prices)):
        prices[i] = round(prices[i] * 0.9, 2)     # mutation: visible to the caller

def replace(prices):
    prices = [0, 0]                               # rebinding: invisible to the caller

basket = [10.0, 20.0]
add_discount(basket)
print(basket)
replace(basket)
print(basket)
```

```output
[9.0, 18.0]
[9.0, 18.0]
```

> [!COMPARE]
> - **C#**: Python's model is like passing a *reference type* by value: the method can mutate the object but cannot make the caller's variable point elsewhere (that would need `ref`). There is no Python equivalent of `ref`/`out`; return the new value instead.
> - **JavaScript**: identical. Objects and arrays are passed as references by value; primitives are immutable.

Well-behaved data functions usually **do not mutate their inputs**. They return new objects, so callers are never surprised:

```python
def discounted(prices, rate=0.1):
    return [round(p * (1 - rate), 2) for p in prices]

basket = [10.0, 20.0]
sale = discounted(basket)
print(basket, sale)
```

```output
[10.0, 20.0] [9.0, 18.0]
```

## Hashable versus unhashable objects

An object is **hashable** if:

1. it has a hash value that never changes during its lifetime (`__hash__`), and
2. it can be compared for equality (`__eq__`), where equal objects have equal hashes.

Only hashable objects can be **dict keys** or **set members**, because dicts and sets file each entry under its hash. If the hash could change, the entry would be filed in the wrong place.

```python
print(hash("abc") == hash("abc"), hash(42), hash((1, "a")) == hash((1, "a")))
for value in [42, "text", (1, 2), frozenset({1}), [1, 2], {"a": 1}, {1, 2}, (1, [2])]:
    try:
        hash(value)
        result = "hashable"
    except TypeError:
        result = "UNHASHABLE"
    print(f"{type(value).__name__:<10}{result}")
```

```output
True 42 True
int       hashable
str       hashable
tuple     hashable
frozenset hashable
list      UNHASHABLE
dict      UNHASHABLE
set       UNHASHABLE
tuple     UNHASHABLE
```

The last line is important: a tuple is hashable only if **all its elements** are. `(1, [2])` contains a list, so it is not.

Practical consequences:

- To use a list as a key, convert it: `tuple(xs)`. For a set, use `frozenset(s)`.
- To deduplicate rows represented as dicts, convert each to something hashable, such as `tuple(sorted(row.items()))`.
- Instances of your own classes are hashable by identity by default. Dataclasses can be made hashable by value (Phase 5).

```python
rows = [{"id": 1, "city": "Leeds"}, {"id": 2, "city": "York"}, {"city": "Leeds", "id": 1}]
seen = set()
unique = []
for row in rows:
    key = tuple(sorted(row.items()))
    if key not in seen:
        seen.add(key)
        unique.append(row)
print(unique)
```

```output
[{'id': 1, 'city': 'Leeds'}, {'id': 2, 'city': 'York'}]
```

## Object references

Every container holds **references**, not values. A list of three lists holds three arrows to three list objects. This explains several famous surprises.

### Repetition copies references

```python
row = [0, 0, 0]
grid = [row] * 3                     # three references to one list
grid[0][0] = 1
print(grid)
print(grid[0] is grid[1])
```

```output
[[1, 0, 0], [1, 0, 0], [1, 0, 0]]
True
```

### The mutable default argument

Default argument values are evaluated **once**, when the `def` statement runs. A mutable default is therefore shared across all calls (Phase 3 covers this in detail):

```python
def add_item(item, basket=[]):       # one list, created once
    basket.append(item)
    return basket

print(add_item("pen"))
print(add_item("ink"))               # the same list as the previous call!
```

```output
['pen']
['pen', 'ink']
```

The fix is `basket=None` plus `if basket is None: basket = []` inside the function.

### Containers that contain themselves

Because containers hold references, a list can even contain itself. Python prints `[...]` to avoid infinite recursion:

```python
xs = [1, 2]
xs.append(xs)
print(xs)
```

```output
[1, 2, [...]]
```

### `is` versus `==`, revisited

`==` asks "equal value?"; `is` asks "same object?". After copying, values are equal but objects are different:

```python
a = [1, [2, 3]]
b = a.copy()
print(a == b, a is b, a[1] is b[1])
```

```output
True False True
```

`a[1] is b[1]` is `True`: the copy shares the inner list. That is a **shallow** copy, the subject of the next section.

## Shallow copies versus deep copies

| Operation | New outer object? | Inner objects |
| --- | --- | --- |
| `b = a` | **no**, an alias | shared |
| `a.copy()`, `list(a)`, `a[:]`, `dict(a)`, `copy.copy(a)` | yes | **shared** (shallow) |
| `copy.deepcopy(a)` | yes | **recursively copied** |

### Shallow copy

A **shallow copy** creates a new container whose elements are references to the **same** objects as the original. For a flat list of immutable values (numbers, strings) that is all you need. For nested mutable structures, the inner objects are still shared:

```python
import copy

config = {"name": "model-a", "params": {"depth": 3, "features": ["age", "income"]}}
shallow = config.copy()           # or copy.copy(config)
shallow["name"] = "model-b"       # top-level: independent
shallow["params"]["depth"] = 8    # nested: SHARED with config
shallow["params"]["features"].append("tenure")
print(config["name"], config["params"])
```

```output
model-a {'depth': 8, 'features': ['age', 'income', 'tenure']}
```

### Deep copy

`copy.deepcopy` copies the container **and everything reachable from it**, recursively (handling cycles correctly):

```python
import copy

config = {"name": "model-a", "params": {"depth": 3, "features": ["age", "income"]}}
experiment = copy.deepcopy(config)
experiment["params"]["depth"] = 8
experiment["params"]["features"].append("tenure")
print(config["params"])
print(experiment["params"])
```

```output
{'depth': 3, 'features': ['age', 'income']}
{'depth': 8, 'features': ['age', 'income', 'tenure']}
```

### Which one to use

- **Flat containers of immutable values** (`[1, 2, 3]`, `{"a": 1}`): a shallow copy is enough and is cheaper.
- **Nested mutable structures** that you will modify at any depth (configs, JSON documents, experiment parameters): `deepcopy`.
- **Large data**: deep copies are slow and memory-hungry. Often the better design is not to mutate at all, but to build a new structure with the changes.
- **Objects holding external resources** (open files, database connections) cannot or should not be deep-copied.

> [!DS]
> **Pandas and NumPy follow the same idea, with their own twist.**
>
> - `df2 = df` is an alias.
> - `df.copy()` is a deep copy of the data by default (`deep=True`). A Series or DataFrame that contains Python objects (such as lists in cells) still shares those objects.
> - NumPy **slices are views**: `arr[1:3]` shares memory with `arr`, so writing to the slice writes to the original. Use `.copy()` when you need independence.
> - Pandas' "SettingWithCopyWarning" (pandas < 3) appears when you modify something that *might* be a view of another DataFrame. Pandas 3 enables Copy-on-Write by default, which makes every derived object behave like a copy. Phases 6–7 return to this.

```python
import numpy as np

arr = np.array([1, 2, 3, 4])
view = arr[1:3]
view[0] = 99
print(arr)
independent = arr[1:3].copy()
independent[0] = -1
print(arr)
```

```output
[ 1 99  3  4]
[ 1 99  3  4]
```

## Examples

### Basic: defensive copies in a function

```python
def normalise(values):
    """Return values scaled to the range 0-1 without modifying the input."""
    lo, hi = min(values), max(values)
    return [(v - lo) / (hi - lo) for v in values]

raw = [10, 15, 20]
scaled = normalise(raw)
print(raw, scaled)
```

```output
[10, 15, 20] [0.0, 0.5, 1.0]
```

### Intermediate: per-experiment configuration

Running several experiments from one base configuration. A shallow copy would let experiments leak settings into each other:

```python
import copy

base = {"model": "tree", "params": {"max_depth": 3, "min_samples": 5}}
experiments = []
for depth in [2, 4, 8]:
    cfg = copy.deepcopy(base)
    cfg["params"]["max_depth"] = depth
    experiments.append(cfg)

print([e["params"]["max_depth"] for e in experiments])
print(base["params"]["max_depth"])
```

```output
[2, 4, 8]
3
```

Try it with `base.copy()` instead, and all three experiments, and the base, end up with `max_depth = 8`.

### Real-world Data Science: an accidental mutation in a cleaning step

```python
raw_rows = [{"id": 1, "amount": "12.50"}, {"id": 2, "amount": "N/A"}]

def clean_bad(rows):
    for r in rows:
        r["amount"] = float(r["amount"]) if r["amount"] != "N/A" else None
    return rows

def clean_good(rows):
    return [
        {**r, "amount": float(r["amount"]) if r["amount"] != "N/A" else None}
        for r in rows
    ]

cleaned = clean_good(raw_rows)
print(raw_rows[0]["amount"], cleaned[0]["amount"])
cleaned = clean_bad(raw_rows)
print(raw_rows[0]["amount"], cleaned[0]["amount"])
```

```output
12.50 12.5
12.5 12.5
```

`clean_bad` overwrote the raw data, so the original strings are gone and the step cannot be rerun or audited. `clean_good` builds new dicts with `{**r, ...}` (copy, then override one key), leaving the raw data intact. This is the "raw data is immutable" principle from Phase 0, applied in code.

## Comparisons with other languages

| Concept | Python | C# | JavaScript |
| --- | --- | --- | --- |
| Assignment of a collection | alias (reference) | alias for reference types | alias |
| Value types copied on assignment | none: everything is a reference to an object (immutables make this invisible) | `struct`, `int`, `double` | primitives |
| Immutable string | yes | yes | yes |
| Immutable list | `tuple` | `ImmutableList<T>`, `IReadOnlyList<T>` (read-only view) | `Object.freeze` (shallow) |
| Shallow copy | `x.copy()`, `list(x)`, `x[:]` | `new List<T>(x)` | `[...x]`, `{...o}` |
| Deep copy | `copy.deepcopy(x)` | manual / serialisation | `structuredClone(o)` |
| Parameter passing | call by sharing | by value (refs for reference types), `ref`/`out` | call by sharing |
| Hash-based key rules | hashable = immutable value | `GetHashCode` + `Equals` | `Map` keys by identity for objects |

A notable difference from JavaScript: a JS `Map` compares object keys by **identity**, so two different `[1, 2]` arrays are two different keys. Python requires hashable keys and compares them by **value**: `(1, 2)` and another `(1, 2)` are the same key.

## Common mistakes

1. **Assuming `b = a` copies** a list, dict, DataFrame or array.
2. **Shallow-copying nested structures** and then modifying an inner level.
3. **Mutable default arguments** (`def f(x=[])`).
4. **`[[]] * n`** for nested lists.
5. **Functions that silently mutate their arguments.** Document it clearly, or return new objects instead.
6. **Using `deepcopy` reflexively on large data**, causing slow code and doubled memory.
7. **Expecting a NumPy slice to be independent** like a list slice.
8. **Putting lists in sets or using them as dict keys.** Convert to tuples.
9. **Comparing objects with `is`** when you mean equal values.

## Under the hood

- Every CPython object begins with a **reference count** and a **type pointer**. Assignments, container insertions and argument passing increment the count; rebinding, `del` and leaving scope decrement it. At zero, the object is freed immediately. `sys.getrefcount(x)` shows the count (plus one for the call's own reference).
- **Reference cycles** (like the self-containing list) never reach zero on their own. The **cyclic garbage collector** (`gc` module) finds and frees unreachable cycles periodically.
- `copy.copy` and `copy.deepcopy` use the special methods `__copy__` and `__deepcopy__` if a class defines them, falling back to the pickle protocol (`__reduce_ex__`). `deepcopy` keeps a **memo** dict of objects already copied, so shared references and cycles are preserved in the copy.
- **Immutability enables optimisations**: small ints and some strings are cached and shared, and tuples of constants are folded at compile time. This is safe precisely because nobody can modify them.

```python
import copy
import sys

shared = [1, 2]
outer = [shared, shared]                 # the same inner list twice
dup = copy.deepcopy(outer)
print(dup[0] is dup[1])                  # the memo preserves the sharing in the copy
print(dup[0] is shared)

x = []
before = sys.getrefcount(x)
y = x
print(sys.getrefcount(x) - before)
```

```output
True
False
1
```

## Interview questions

1. **What is the difference between mutable and immutable objects? Give examples.** Mutable objects can change in place (list, dict, set); immutable ones cannot (int, str, tuple, frozenset). "Modifying" an immutable object creates a new one.
2. **How are arguments passed in Python?** By object reference ("call by sharing"). A function can mutate a mutable argument but cannot rebind the caller's variable.
3. **What makes an object hashable, and why must dict keys be hashable?** A constant hash consistent with equality. Dicts locate entries by hash, so a changing hash would lose the entry.
4. **Is `(1, [2, 3])` hashable?** No. A tuple is hashable only if all its elements are.
5. **Shallow vs deep copy?** A shallow copy duplicates the container but shares the elements; a deep copy recursively duplicates everything reachable (preserving shared references and cycles via a memo).
6. **Why does `def f(x=[])` behave strangely?** The default list is created once, at definition time, and shared by every call that does not pass `x`.
7. **How does a NumPy slice differ from a list slice?** A list slice is a new list (shallow copy); a NumPy basic slice is a view sharing the same memory.

## Summary

- Names, container slots and parameters are **references** to objects. Assignment never copies.
- **Immutable** objects (numbers, strings, tuples, frozensets) cannot change; operations create new objects. **Mutable** objects (lists, dicts, sets, arrays, DataFrames) change in place and every reference sees the change.
- Functions receive references: they can mutate a caller's object but cannot rebind the caller's name. Prefer returning new objects.
- **Hashable** objects (constant hash consistent with equality) can be dict keys and set members; a tuple is hashable only if its contents are.
- **Shallow copies** share nested objects; **`copy.deepcopy`** duplicates everything. Choose deliberately.
- NumPy slices are views; Pandas has its own copy semantics, with Copy-on-Write the default from pandas 3.

**Next:** comprehensions and the built-in tools for working with collections.
