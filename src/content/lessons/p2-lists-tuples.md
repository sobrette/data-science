## Introduction to Python collections

A **collection** holds many values under one name. Python has four built-in collection types, and you will use all of them every day:

| Type | Literal | Ordered | Mutable | Duplicates | Typical use |
| --- | --- | --- | --- | --- | --- |
| `list` | `[1, 2, 3]` | yes | **yes** | yes | A sequence that grows and changes: rows, results, queues |
| `tuple` | `(1, 2, 3)` | yes | **no** | yes | A fixed record: coordinates, `(name, score)` pairs, function results |
| `dict` | `{"a": 1}` | insertion order | yes | keys unique | Lookup by key: records, indexes, counts |
| `set` | `{1, 2, 3}` | no | yes | **no** | Unique values, fast membership, set algebra |

This chapter covers **lists** and **tuples**, the two **sequence** types. Dicts and sets follow in the next chapter.

> [!COMPARE]
> - A Python `list` is like C#'s `List<T>` or a JavaScript array: a dynamic, resizable, ordered sequence. Unlike `List<T>`, it can hold values of different types (although in practice you should keep them uniform).
> - A `tuple` has no exact C# or JavaScript equivalent. It is closest to C#'s value tuples `(string, int)` and to TypeScript's tuple types `[string, number]`, except that it is truly immutable at runtime.

> [!DS]
> Lists are the bridge to NumPy and Pandas. `np.array([1, 2, 3])` and `pd.DataFrame(list_of_rows)` are built from lists, and `.tolist()` converts back. Lists are flexible but slow for numeric work on millions of values, because each element is a separate Python object. Arrays store raw numbers contiguously.

## Lists

A list is an ordered, mutable sequence of references to objects.

```python
prices = [19.99, 5.49, 12.00]
mixed = ["Ada", 36, True, None]          # allowed, but usually a design smell
empty = []
print(len(prices), prices[0], type(prices).__name__)
print(mixed)
print(empty, len(empty), bool(empty))
```

```output
3 19.99 list
['Ada', 36, True, None]
[] 0 False
```

## Creating and modifying lists

### Creating

```python
from_literal = [1, 2, 3]
from_range = list(range(5))
from_string = list("abc")                  # any iterable works
repeated = [0] * 4
split_words = "red green blue".split()
print(from_literal, from_range, from_string, repeated, split_words)
```

```output
[1, 2, 3] [0, 1, 2, 3, 4] ['a', 'b', 'c'] [0, 0, 0, 0] ['red', 'green', 'blue']
```

### Modifying in place

Lists are mutable: you can change, add and remove elements without creating a new list.

```python
scores = [70, 85, 90]
scores[0] = 72                 # replace by index
scores.append(88)              # add one item at the end
scores.extend([60, 95])        # add several items
scores.insert(1, 100)          # insert before index 1
print(scores)

removed = scores.pop()         # remove and return the last item
first = scores.pop(0)          # remove and return the item at index 0
scores.remove(60)              # remove the first occurrence of a value
del scores[0]                  # delete by index
print(removed, first, scores)
```

```output
[72, 100, 85, 90, 88, 60, 95]
95 72 [85, 90, 88]
```

`append` versus `extend` is a classic mix-up:

```python
a = [1, 2]
a.append([3, 4])      # adds ONE element, which is itself a list
b = [1, 2]
b.extend([3, 4])      # adds each element
print(a, len(a))
print(b, len(b))
```

```output
[1, 2, [3, 4]] 3
[1, 2, 3, 4] 4
```

### Performance characteristics

A list is a dynamic array (like `List<T>`), so the costs are the same as in C#:

| Operation | Cost |
| --- | --- |
| `xs[i]`, `xs[i] = v`, `len(xs)` | O(1) |
| `xs.append(v)`, `xs.pop()` | O(1) amortised |
| `xs.insert(0, v)`, `xs.pop(0)` | O(n): every element shifts |
| `v in xs`, `xs.index(v)`, `xs.remove(v)` | O(n): linear scan |
| `xs.sort()` | O(n log n) |

If you need fast insertion and removal at **both** ends (a queue), use `collections.deque` (covered later in this phase). If you need fast membership tests, use a `set`.

## List indexing and slicing

Lists use exactly the same indexing and slicing rules as strings: zero-based, `stop` excluded, out-of-range slices clipped.

```python
months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun"]
print(months[0], months[2])
print(months[1:4])
print(months[:3], months[3:])
print(months[::2])
print(months[::-1])
```

```output
Jan Mar
['Feb', 'Mar', 'Apr']
['Jan', 'Feb', 'Mar'] ['Apr', 'May', 'Jun']
['Jan', 'Mar', 'May']
['Jun', 'May', 'Apr', 'Mar', 'Feb', 'Jan']
```

Practise with the slicing diagram, which uses the same rules for lists and strings:

```widget
slicing
```

### Slices create new lists

A slice returns a **new list** (a shallow copy of that range). `xs[:]` is a common idiom for copying a whole list:

```python
original = [1, 2, 3]
copy = original[:]
copy.append(4)
print(original, copy)
```

```output
[1, 2, 3] [1, 2, 3, 4]
```

> [!WARNING]
> This is **not** true of NumPy arrays: a NumPy slice is a *view* that shares memory with the original. Modifying the slice modifies the array. Phase 6 covers this important difference.

### Slice assignment

Because lists are mutable, you can **assign to a slice** to replace, insert or delete a range:

```python
xs = [0, 1, 2, 3, 4, 5]
xs[1:3] = ["a", "b", "c"]      # replace 2 items with 3
print(xs)
xs[:2] = []                    # delete the first two
print(xs)
del xs[::2]                    # delete every second item
print(xs)
```

```output
[0, 'a', 'b', 'c', 3, 4, 5]
['b', 'c', 3, 4, 5]
['c', 4]
```

## Negative indexing

Negative indexes count from the end: `xs[-1]` is the last element, `xs[-2]` the second to last. It saves writing `xs[len(xs) - 1]`:

```python
readings = [12.1, 12.4, 12.9, 13.6, 14.0]
print(readings[-1])            # latest reading
print(readings[-3:])           # last three readings
print(readings[:-1])           # all but the last
change = readings[-1] - readings[-2]
print(round(change, 2))
```

```output
14.0
[12.9, 13.6, 14.0]
[12.1, 12.4, 12.9, 13.6]
0.4
```

Indexing an empty list with `[-1]` still raises `IndexError`. Check that the list is not empty first (`if readings:`).

## List methods

| Method | Effect | Returns |
| --- | --- | --- |
| `append(x)` | add `x` at the end | `None` |
| `extend(iterable)` | add each item | `None` |
| `insert(i, x)` | insert before index `i` | `None` |
| `pop(i=-1)` | remove the item at `i` | the item |
| `remove(x)` | remove the first `x` (`ValueError` if absent) | `None` |
| `clear()` | remove everything | `None` |
| `index(x)` | position of the first `x` (`ValueError` if absent) | `int` |
| `count(x)` | number of occurrences | `int` |
| `sort(key=None, reverse=False)` | sort **in place** | `None` |
| `reverse()` | reverse **in place** | `None` |
| `copy()` | shallow copy | new `list` |

### `sort()` versus `sorted()`

This distinction matters and causes bugs:

- `xs.sort()` sorts the list **in place** and returns `None`.
- `sorted(xs)` returns a **new** sorted list and leaves `xs` unchanged. It accepts any iterable.

```python
scores = [70, 95, 82]
result = scores.sort()
print(result, scores)          # sort() returned None

scores = [70, 95, 82]
ranked = sorted(scores, reverse=True)
print(ranked, scores)          # original untouched
```

```output
None [70, 82, 95]
[95, 82, 70] [70, 95, 82]
```

### Sorting with a key

`key` is a **function** applied to each element to produce the value to sort by. This replaces C#'s `OrderBy(x => ...)` and JavaScript's comparator functions:

```python
names = ["bob", "Alice", "dave", "Carol"]
print(sorted(names))                     # uppercase sorts before lowercase
print(sorted(names, key=str.lower))      # case-insensitive
print(sorted(names, key=len))            # by length; ties keep their original order
```

```output
['Alice', 'Carol', 'bob', 'dave']
['Alice', 'bob', 'Carol', 'dave']
['bob', 'dave', 'Alice', 'Carol']
```

Python's sort is **stable**: elements with equal keys keep their original relative order. This lets you sort by several criteria in successive passes, but a tuple key is usually simpler (next section). Lambdas (`key=lambda row: row[1]`) are covered in Phase 3.

> [!COMPARE]
> JavaScript's `[10, 9, 1].sort()` gives `[1, 10, 9]`, because it compares as strings by default! Python compares numbers numerically, and refuses to compare unrelated types: `sorted([3, "a"])` raises `TypeError`.

### Other built-ins that work on lists

```python
values = [4, 8, 15, 16, 23, 42]
print(len(values), sum(values), min(values), max(values))
print(sum(values) / len(values))
print(any(v > 40 for v in values), all(v > 0 for v in values))
print(list(reversed(values)))
```

```output
6 108 4 42
18.0
True True
[42, 23, 16, 15, 8, 4]
```

## Nested lists

A list can contain lists, which gives you a simple table (a "list of rows"), or a matrix:

```python
table = [
    ["Ada", 36, "London"],
    ["Alan", 41, "Manchester"],
    ["Grace", 85, "New York"],
]
print(table[1])          # a row
print(table[1][2])       # row 1, column 2
ages = [row[1] for row in table]       # a column (list comprehension: next chapter)
print(ages, sum(ages) / len(ages))
```

```output
['Alan', 41, 'Manchester']
Manchester
[36, 41, 85] 54.0
```

```python
matrix = [[1, 2, 3],
          [4, 5, 6]]
transposed = [list(col) for col in zip(*matrix)]
print(transposed)
```

```output
[[1, 4], [2, 5], [3, 6]]
```

`zip(*matrix)` unpacks the rows as separate arguments to `zip`, which pairs up their elements column by column. It is a neat trick, but for real numeric matrices use NumPy, where this is just `matrix.T`.

### The `[[0] * n] * m` trap

Multiplying a list repeats **references**, not copies. For nested lists this creates rows that are all the same object:

```python
grid = [[0] * 3] * 2          # two references to ONE inner list
grid[0][0] = 9
print(grid)

grid = [[0] * 3 for _ in range(2)]   # a new inner list per row
grid[0][0] = 9
print(grid)
```

```output
[[9, 0, 0], [9, 0, 0]]
[[9, 0, 0], [0, 0, 0]]
```

The chapter on mutability and references explains why.

## Tuples

A tuple is an **immutable** ordered sequence. Create one with commas (the parentheses are often optional, and are only there for grouping):

```python
point = (3, 4)
rgb = 255, 128, 0              # parentheses optional
single = (42,)                 # a one-element tuple needs a trailing comma
not_a_tuple = (42)             # just the int 42 in parentheses
empty = ()
print(type(point).__name__, rgb, type(single).__name__, type(not_a_tuple).__name__, len(empty))
```

```output
tuple (255, 128, 0) tuple int 0
```

Tuples support indexing, slicing, `len`, `in`, `count`, `index`, iteration, `+` and `*` — everything that does not modify:

```python
point = (3, 4)
print(point[0], point[-1], point[:1], 4 in point)
point[0] = 10
```

```output
3 4 (3,) True
Traceback (most recent call last):
  File "main.py", line 3, in <module>
    point[0] = 10
    ~~~~~^^^
TypeError: 'tuple' object does not support item assignment
```

### Why tuples exist

1. **Records with fixed positions.** `(latitude, longitude)`, `(name, score)`, a database row. A tuple's length and the meaning of each position are part of its identity.
2. **Safety.** Immutable data cannot be changed by accident somewhere else in the program.
3. **Hashability.** A tuple of immutable values can be a **dictionary key** or a **set member**; a list cannot. For example, `{(51.5, -0.1): "London"}`.
4. **Multiple return values.** `return mean, std` returns one tuple.
5. **Slightly less memory**, and faster creation, than lists.

A useful rule: **lists are for many items of the same kind; tuples are for a fixed number of fields of different kinds.** `[23.1, 22.8, 24.0]` is a list of temperatures; `("Ada", 36, "London")` is one record.

"Immutable" means the tuple's references cannot change. If a tuple contains a mutable object, that object can still change:

```python
t = ([1, 2], "x")
t[0].append(3)
print(t)
```

```output
([1, 2, 3], 'x')
```

### Named tuples

When positions become hard to remember, give the fields names with `collections.namedtuple` (or `typing.NamedTuple`, Phase 3). They behave exactly like tuples, but also support attribute access:

```python
from collections import namedtuple

Point = namedtuple("Point", ["x", "y"])
p = Point(3, 4)
print(p.x, p[1], p)
x, y = p
print((x ** 2 + y ** 2) ** 0.5)
```

```output
3 4 Point(x=3, y=4)
5.0
```

## Tuple unpacking

**Unpacking** assigns the elements of a sequence (any iterable) to several names in one statement. The number of names must match the number of elements:

```python
record = ("Ada", 36, "London")
name, age, city = record
print(name, age, city)

latitude, longitude = (51.5074, -0.1278)
print(f"{latitude:.2f}, {longitude:.2f}")

name, age = record
```

```output
Ada 36 London
51.51, -0.13
Traceback (most recent call last):
  File "main.py", line 8, in <module>
    name, age = record
    ^^^^^^^^^
ValueError: too many values to unpack (expected 2)
```

### Star unpacking

A starred name collects "the rest" into a **list**:

```python
first, *middle, last = [10, 20, 30, 40, 50]
print(first, middle, last)

head, *tail = "a,b,c".split(",")
print(head, tail)

*_, latest = [3.1, 3.4, 3.9]       # _ is the conventional "ignore" name
print(latest)
```

```output
10 [20, 30, 40] 50
a ['b', 'c']
3.9
```

### Unpacking in loops

Unpacking is most common in `for` loops over pairs or records:

```python
sales = [("North", 1200), ("South", 950), ("East", 1430)]
for region, amount in sales:
    print(f"{region:<6}{amount:>6}")

best_region, best_amount = max(sales, key=lambda pair: pair[1])
print("best:", best_region)
```

```output
North   1200
South    950
East    1430
best: East
```

Nested structures unpack with nested patterns: `for name, (lat, lon) in places:`.

> [!COMPARE]
> This is the same idea as JavaScript array destructuring (`const [a, b] = arr; const [first, ...rest] = arr;`) and C# tuple deconstruction (`var (name, age) = record;`).

## Multiple variable assignment

Several names can be assigned in one statement. The right-hand side is evaluated completely **before** any name is bound, which is why the swap idiom works:

```python
x, y, z = 1, 2, 3
x, y = y, x                 # swap
print(x, y, z)

a = b = c = 0               # chained: all three names -> the same object
print(a, b, c)

width, height = (1920, 1080)
aspect = width / height
print(round(aspect, 3))
```

```output
2 1 3
0 0 0
1.778
```

A subtle trap with chained assignment of **mutable** objects: `a = b = []` makes `a` and `b` the *same* list. Use `a, b = [], []` for two independent lists.

```python
a = b = []
a.append(1)
print(a, b)
a, b = [], []
a.append(1)
print(a, b)
```

```output
[1] [1]
[1] []
```

Functions return several values as a tuple, and callers unpack them:

```python
def min_max_mean(values):
    return min(values), max(values), sum(values) / len(values)

low, high, avg = min_max_mean([4, 8, 15, 16, 23, 42])
print(low, high, avg)
```

```output
4 42 18.0
```

## Examples

### Basic: a running to-do list

```python
todo = []
todo.append("load data")
todo.append("clean nulls")
todo.insert(0, "create venv")
done = todo.pop(0)
print("done:", done)
print("remaining:", todo)
print("next:", todo[0] if todo else "nothing")
```

```output
done: create venv
remaining: ['load data', 'clean nulls']
next: load data
```

### Intermediate: top-N with ties broken

Sort by score descending, then by name ascending for equal scores, using a tuple as the key. Tuples compare element by element:

```python
results = [("Alan", 88), ("Ada", 95), ("Grace", 88), ("Linus", 70)]
ranked = sorted(results, key=lambda r: (-r[1], r[0]))
for position, (name, score) in enumerate(ranked[:3], start=1):
    print(position, name, score)
```

```output
1 Ada 95
2 Alan 88
3 Grace 88
```

### Real-world Data Science: rolling statistics over a list

A 3-day moving average of daily sales, written with slices. This is exactly what Pandas' `rolling(3).mean()` computes:

```python
daily_sales = [120, 135, 128, 160, 155, 170, 190]
window = 3
moving_avg = []
for i in range(window - 1, len(daily_sales)):
    chunk = daily_sales[i - window + 1 : i + 1]
    moving_avg.append(round(sum(chunk) / window, 1))
print(moving_avg)
print("days:", len(daily_sales), "averages:", len(moving_avg))
```

```output
[127.7, 141.0, 147.7, 161.7, 171.7]
days: 7 averages: 5
```

The first `window - 1` days have no full window, so there are 2 fewer averages than days. Pandas represents those as `NaN` at the start.

## Comparisons with other languages

| Operation | Python | C# (`List<T>`) | JavaScript (Array) |
| --- | --- | --- | --- |
| Create | `[1, 2]` | `new List<int> {1, 2}` | `[1, 2]` |
| Length | `len(xs)` | `xs.Count` | `xs.length` |
| Add to end | `xs.append(x)` | `xs.Add(x)` | `xs.push(x)` |
| Add many | `xs.extend(ys)` | `xs.AddRange(ys)` | `xs.push(...ys)` |
| Remove last | `xs.pop()` | `xs.RemoveAt(xs.Count - 1)` | `xs.pop()` |
| Last element | `xs[-1]` | `xs[^1]` | `xs.at(-1)` |
| Sub-range | `xs[1:4]` | `xs.GetRange(1, 3)` | `xs.slice(1, 4)` |
| Contains | `x in xs` | `xs.Contains(x)` | `xs.includes(x)` |
| Sort in place | `xs.sort()` | `xs.Sort()` | `xs.sort((a, b) => a - b)` |
| Sorted copy | `sorted(xs)` | `xs.OrderBy(x => x).ToList()` | `[...xs].sort(...)` / `toSorted()` |
| Immutable tuple | `(a, b)` | `(a, b)` value tuple (mutable fields) | — |
| Destructure | `a, *rest = xs` | `var (a, b) = t;` | `const [a, ...rest] = xs;` |

## Common mistakes

1. **Using the return value of an in-place method:** `xs = xs.sort()` sets `xs` to `None`. Use `xs.sort()` or `xs = sorted(xs)`.
2. **`append` versus `extend`:** `append([3, 4])` nests a list.
3. **`[[0] * n] * m`** creates rows that share one inner list.
4. **`(42)` is not a tuple.** Write `(42,)`.
5. **Modifying a list while looping over it.** Build a new list or loop over a copy.
6. **`xs.remove(v)` when `v` may be absent** → `ValueError`. Check `if v in xs:` first.
7. **`pop(0)` / `insert(0, x)` in a loop** over big lists (O(n) each). Use `collections.deque`.
8. **`a = b = []`** creating one shared list.
9. **Unpacking the wrong number of values** → `ValueError: too many values to unpack`.

## Under the hood

- A CPython list is a C array of **pointers** to `PyObject`s, plus a length and a capacity. `append` writes into spare capacity; when it is full, the array is reallocated with roughly 12.5% extra room (plus a small constant), so appends are amortised O(1).
- Because a list stores pointers, a list of a million floats is a million separate float objects (24 bytes each) plus 8 bytes per pointer. A NumPy `float64` array stores the same numbers in 8 bytes each, contiguously, which is cache-friendly and vectorisable.
- A tuple stores its pointers inline, in a fixed-size block, with no spare capacity. Empty tuples are shared, and small tuples are recycled.
- `sort` uses **Timsort** (Powersort since 3.11): a stable, adaptive merge sort that is very fast on partially sorted data. Java and V8 also adopted Timsort.

```python
import sys

xs = []
sizes = []
for i in range(10):
    sizes.append(sys.getsizeof(xs))
    xs.append(i)
print(sizes)
print(sys.getsizeof([1, 2, 3]), sys.getsizeof((1, 2, 3)))
```

```output
[56, 88, 88, 88, 88, 120, 120, 120, 120, 184]
88 64
```

The size jumps only occasionally — over-allocation at work. (Exact numbers vary by Python version and platform; these are from 64-bit CPython 3.12.)

## Interview questions

1. **What is the difference between a list and a tuple?** Lists are mutable and resizable; tuples are immutable. Tuples of hashable items are hashable (usable as dict keys), are slightly smaller and faster, and signal a fixed-structure record.
2. **What is the difference between `sort()` and `sorted()`?** `sort()` is a list method that sorts in place and returns `None`; `sorted()` accepts any iterable and returns a new list.
3. **What is the time complexity of `x in my_list`, `my_list.append(x)` and `my_list.insert(0, x)`?** O(n), amortised O(1), and O(n).
4. **Why does `[[0] * 3] * 3` behave unexpectedly?** It repeats a reference to the same inner list three times; mutating one "row" changes all of them.
5. **How do you swap two variables?** `a, b = b, a`. The right side is packed into a tuple and then unpacked.
6. **What does `first, *rest = [1, 2, 3]` produce?** `first == 1` and `rest == [2, 3]`; the starred name always becomes a list.
7. **Is Python's sort stable, and why does it matter?** Yes. Equal keys keep their order, which allows multi-pass sorting and predictable results.

## Summary

- Lists are mutable, ordered, dynamic arrays: `append`, `extend`, `insert`, `pop`, `remove`, `sort`, slicing, negative indexes.
- Slices of lists are new lists; `xs[:]` copies. Slice assignment can replace, insert or delete ranges.
- `sort()` works in place and returns `None`; `sorted()` returns a new list. Both accept `key=` and `reverse=`, and both are stable.
- Nested lists model tables and matrices. Beware `[[0] * n] * m`.
- Tuples are immutable, fixed-structure records, hashable when their contents are. `(x,)` is a one-element tuple.
- Unpacking (`a, b = pair`, `first, *rest = xs`) and multiple assignment (`a, b = b, a`) are everywhere in idiomatic Python.

**Next:** dictionaries and sets.
