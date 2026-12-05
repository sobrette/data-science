## What, why and how

**What.**

- A **dictionary** (`dict`) maps **keys** to **values**, with fast lookup by key.
- A **set** is an unordered collection of **unique** values, with fast membership tests and set algebra (union, intersection, difference).

**Why.** Dictionaries are everywhere in Python. They represent records (`{"name": "Ada", "age": 36}`), JSON documents, lookup tables, counters, configuration, caches — and Python's own namespaces and objects are built on them. Sets answer questions such as "which customers bought in both months?" or "which IDs are in the CRM but not in billing?" in a single expression.

**How.** Learn to create and query dicts, the methods that make them safe and concise, how to nest them like JSON, and then sets and their operations.

> [!COMPARE]
> - `dict` ≈ C#'s `Dictionary<TKey, TValue>` ≈ JavaScript's `Map` (or a plain object used as a map).
> - `set` ≈ C#'s `HashSet<T>` ≈ JavaScript's `Set`.
>
> Differences: Python dicts keep **insertion order** (guaranteed since 3.7), keys can be any **hashable** type (not just strings, unlike JS objects), and a missing key raises `KeyError` instead of returning `undefined`.

## Dictionaries

```python
customer = {
    "id": "C001",
    "name": "Maya Brown",
    "city": "Cardiff",
    "orders": 12,
}
print(customer["name"])
print(len(customer))
customer["orders"] += 1          # update a value
customer["segment"] = "retail"   # add a new key
del customer["city"]             # remove a key
print(customer)
```

```output
Maya Brown
4
{'id': 'C001', 'name': 'Maya Brown', 'orders': 13, 'segment': 'retail'}
```

Other ways to create a dict:

```python
from_pairs = dict([("a", 1), ("b", 2)])
from_kwargs = dict(x=1, y=2)                 # keys become strings
from_zip = dict(zip(["mon", "tue"], [3, 5]))
empty = {}                                   # NOT an empty set!
print(from_pairs, from_kwargs, from_zip, type(empty).__name__)
```

```output
{'a': 1, 'b': 2} {'x': 1, 'y': 2} {'mon': 3, 'tue': 5} dict
```

## Dictionary keys and values

### Keys must be hashable

A key must be **hashable**: its hash value must never change. Immutable built-ins qualify (`str`, `int`, `float`, `bool`, `None`, `tuple` of hashables, `frozenset`); mutable ones (`list`, `dict`, `set`) do not:

```python
distances = {("London", "Paris"): 344, ("London", "Leeds"): 272}
print(distances[("London", "Paris")])
bad = {["London", "Paris"]: 344}
```

```output
344
Traceback (most recent call last):
  File "main.py", line 3, in <module>
    bad = {["London", "Paris"]: 344}
          ^^^^^^^^^^^^^^^^^^^^^^^^^^
TypeError: unhashable type: 'list'
```

Keys are compared with `==` after hashing, and equal numbers hash equally, so `1`, `1.0` and `True` are the **same key**:

```python
d = {1: "int"}
d[1.0] = "float"
d[True] = "bool"
print(d)
```

```output
{1: 'bool'}
```

Values can be anything: numbers, lists, other dicts, functions, DataFrames.

### Looking up keys

`d[key]` raises `KeyError` if the key is missing. Use `in` to check first, or `get` to supply a default:

```python
stock = {"apples": 12, "pears": 0}
print("plums" in stock)
print(stock.get("plums"))          # None when missing
print(stock.get("plums", 0))       # your own default
print(stock.get("pears", 99))      # existing value wins, even when it is 0
print(stock["plums"])
```

```output
False
None
0
0
Traceback (most recent call last):
  File "main.py", line 6, in <module>
    print(stock["plums"])
          ~~~~~^^^^^^^^^
KeyError: 'plums'
```

Use `d[key]` when a missing key is a **bug** (you want the error) and `d.get(key, default)` when missing keys are **expected**.

### Iterating over a dict

```python
prices = {"apple": 0.50, "pear": 0.75, "plum": 0.30}
for fruit in prices:                     # keys
    print(fruit, end=" ")
print()
print(list(prices.keys()))
print(list(prices.values()))
for fruit, price in prices.items():      # (key, value) pairs: the most common form
    print(f"{fruit}: £{price:.2f}")
```

```output
apple pear plum 
['apple', 'pear', 'plum']
[0.5, 0.75, 0.3]
apple: £0.50
pear: £0.75
plum: £0.30
```

`keys()`, `values()` and `items()` return **views**: live windows onto the dict that reflect later changes. Wrap them in `list()` if you need a snapshot. Do not add or remove keys while iterating over a dict (`RuntimeError: dictionary changed size during iteration`); iterate over `list(d)` instead.

## Dictionary methods

| Method | Effect |
| --- | --- |
| `d.get(k, default=None)` | value, or default if `k` is missing |
| `d.setdefault(k, default)` | value if present; otherwise inserts `default` and returns it |
| `d.pop(k[, default])` | remove `k` and return its value (`KeyError` without a default) |
| `d.popitem()` | remove and return the last inserted `(key, value)` |
| `d.update(other)` / `d \|= other` | merge another dict in, overwriting existing keys |
| `d \| other` | new merged dict (3.9+) |
| `d.keys()`, `d.values()`, `d.items()` | views |
| `d.copy()` | shallow copy |
| `d.clear()` | remove everything |
| `dict.fromkeys(keys, value)` | new dict with every key mapped to `value` |

### Counting with `get`

```python
words = "the cat and the hat and the bat".split()
counts = {}
for w in words:
    counts[w] = counts.get(w, 0) + 1
print(counts)
print(max(counts, key=counts.get))     # the most frequent word
```

```output
{'the': 3, 'cat': 1, 'and': 2, 'hat': 1, 'bat': 1}
the
```

### Grouping with `setdefault`

```python
orders = [("C1", 20.0), ("C2", 35.5), ("C1", 12.25), ("C3", 8.0), ("C2", 4.5)]
by_customer = {}
for customer_id, amount in orders:
    by_customer.setdefault(customer_id, []).append(amount)
print(by_customer)
print({cid: sum(amounts) for cid, amounts in by_customer.items()})
```

```output
{'C1': [20.0, 12.25], 'C2': [35.5, 4.5], 'C3': [8.0]}
{'C1': 32.25, 'C2': 40.0, 'C3': 8.0}
```

`setdefault(k, [])` returns the existing list if `k` is present; otherwise it inserts a new empty list and returns *that*, so `.append` always has a list to append to. The `collections` module's `Counter` and `defaultdict` make both patterns even shorter (later in this phase). This is exactly what Pandas' `groupby(...).sum()` does for you.

### Merging

```python
defaults = {"sep": ",", "encoding": "utf-8", "header": True}
user = {"sep": ";"}
config = defaults | user              # right-hand side wins on conflicts
print(config)
defaults.update(encoding="latin-1")
print(defaults["encoding"])
```

```output
{'sep': ';', 'encoding': 'utf-8', 'header': True}
latin-1
```

The `{**a, **b}` unpacking syntax does the same as `a | b` and works on older Pythons (it is the equivalent of JavaScript's `{...a, ...b}`).

### Removing safely

```python
session = {"user": "ada", "token": "x9", "theme": "dark"}
token = session.pop("token")
missing = session.pop("expires", None)       # no KeyError with a default
print(token, missing, session)
```

```output
x9 None {'user': 'ada', 'theme': 'dark'}
```

## Nested dictionaries

Dicts and lists nest freely, which is exactly the shape of **JSON**. API responses, configuration files and NoSQL documents all arrive as nested dicts and lists in Python:

```python
order = {
    "id": "O-1001",
    "customer": {"id": "C001", "name": "Maya Brown", "address": {"city": "Cardiff"}},
    "items": [
        {"sku": "BK-12", "qty": 2, "price": 7.50},
        {"sku": "EL-03", "qty": 1, "price": 59.99},
    ],
}
print(order["customer"]["address"]["city"])
print(order["items"][1]["sku"])
total = sum(item["qty"] * item["price"] for item in order["items"])
print(round(total, 2))
```

```output
Cardiff
EL-03
74.99
```

Deeply nested optional fields are a frequent source of `KeyError`. Chain `get` calls with empty-dict defaults for safe access:

```python
order = {"id": "O-1002", "customer": {"id": "C002"}}
city = order.get("customer", {}).get("address", {}).get("city", "unknown")
print(city)
```

```output
unknown
```

### Records: a list of dicts is a table

A **list of dicts**, one dict per row, is the most common way to hold tabular data in plain Python, and it converts directly into a Pandas DataFrame:

```python
rows = [
    {"name": "Ada", "dept": "Data", "salary": 72000},
    {"name": "Alan", "dept": "Eng", "salary": 68000},
    {"name": "Grace", "dept": "Data", "salary": 81000},
]
data_team = [r["name"] for r in rows if r["dept"] == "Data"]
avg_salary = sum(r["salary"] for r in rows) / len(rows)
print(data_team, round(avg_salary))

import pandas as pd
df = pd.DataFrame(rows)
print(df.groupby("dept")["salary"].mean())
```

```output
['Ada', 'Grace'] 73667
dept
Data    76500.0
Eng     68000.0
Name: salary, dtype: float64
```

The other orientation, a **dict of lists** (`{"name": [...], "salary": [...]}`, one list per column), is also accepted by `pd.DataFrame` and is closer to how DataFrames are stored internally.

## Sets

A set holds **unique**, hashable values with no order. Create one with braces or `set(iterable)`:

```python
tags = {"python", "data", "python", "ml"}
print(tags == {"data", "ml", "python"}, len(tags))
unique_cities = set(["Leeds", "York", "Leeds", "Hull"])
print(sorted(unique_cities))
empty = set()               # {} would be an empty DICT
print(type(empty).__name__, type({}).__name__)
```

```output
True 3
['Hull', 'Leeds', 'York']
set dict
```

Sets are **unordered**: never rely on the order they print in. Sort them for display.

```python
s = {3, 1, 2}
s.add(4)
s.discard(10)          # remove if present: no error
s.remove(1)            # remove: KeyError if absent
print(sorted(s), 2 in s)
```

```output
[2, 3, 4] True
```

The two classic uses in data work:

1. **Deduplication:** `len(set(customer_ids))` counts distinct values. (To keep the original order, use `list(dict.fromkeys(items))`.)
2. **Fast membership:** `x in some_set` is O(1) on average, versus O(n) for a list.

```python
emails = ["a@x.com", "b@x.com", "a@x.com", "c@x.com", "b@x.com"]
print(len(emails), len(set(emails)))
print(list(dict.fromkeys(emails)))       # dedupe, keeping first-seen order
```

```output
5 3
['a@x.com', 'b@x.com', 'c@x.com']
```

`frozenset` is an immutable set. Because it is hashable, it can be a dict key or a member of another set.

## Set operations

Sets support mathematical set algebra, with both operators and methods:

| Operation | Operator | Method | Result |
| --- | --- | --- | --- |
| Union | `a \| b` | `a.union(b)` | in either |
| Intersection | `a & b` | `a.intersection(b)` | in both |
| Difference | `a - b` | `a.difference(b)` | in `a` but not in `b` |
| Symmetric difference | `a ^ b` | `a.symmetric_difference(b)` | in exactly one |
| Subset | `a <= b` | `a.issubset(b)` | every element of `a` is in `b` |
| Superset | `a >= b` | `a.issuperset(b)` | — |
| Disjoint | — | `a.isdisjoint(b)` | no common elements |

The methods accept **any iterable** (`a.union(some_list)`); the operators require both sides to be sets.

```python
january = {"C01", "C02", "C03", "C05", "C08"}
february = {"C02", "C03", "C04", "C08", "C09"}

print("bought in both months:", sorted(january & february))
print("active in either month:", len(january | february))
print("churned after January:", sorted(january - february))
print("new in February:", sorted(february - january))
print("bought in exactly one month:", sorted(january ^ february))
```

```output
bought in both months: ['C02', 'C03', 'C08']
active in either month: 7
churned after January: ['C01', 'C05']
new in February: ['C04', 'C09']
bought in exactly one month: ['C01', 'C04', 'C05', 'C09']
```

> [!DS]
> This is cohort and reconciliation analysis in five lines. Retention rate = `len(january & february) / len(january)` = 3/5 = 60%. Comparing the IDs in two systems (`crm_ids - billing_ids`) is one of the first data-quality checks on any new pipeline.

## Examples

### Basic: a phone book

```python
phone_book = {"Ada": "0161 496 0000", "Alan": "0161 496 0001"}
phone_book["Grace"] = "0161 496 0002"
for name in sorted(phone_book):
    print(f"{name:<6}{phone_book[name]}")
print(phone_book.get("Linus", "not listed"))
```

```output
Ada   0161 496 0000
Alan  0161 496 0001
Grace 0161 496 0002
not listed
```

### Intermediate: an index for fast joins

Instead of searching a list of customers for each order (a nested loop), build a dict keyed by ID once. This is how a database hash join, and Pandas' `merge`, work:

```python
customers = [
    {"id": "C1", "name": "Maya", "city": "Cardiff"},
    {"id": "C2", "name": "Finn", "city": "Leeds"},
]
orders = [{"order": 1, "customer": "C2", "amount": 30.0},
          {"order": 2, "customer": "C1", "amount": 12.5},
          {"order": 3, "customer": "C9", "amount": 5.0}]

by_id = {c["id"]: c for c in customers}          # dict comprehension: next chapter
for o in orders:
    c = by_id.get(o["customer"])
    city = c["city"] if c else "UNKNOWN CUSTOMER"
    print(o["order"], o["amount"], city)
```

```output
1 30.0 Leeds
2 12.5 Cardiff
3 5.0 UNKNOWN CUSTOMER
```

Order 3 references a customer that does not exist — an orphan record, worth flagging in a data-quality report.

### Real-world Data Science: category revenue and distinct customers

Using the playground's `transactions.csv`:

```python
import csv

revenue = {}
customers_per_category = {}
with open("transactions.csv", newline="") as f:
    for row in csv.DictReader(f):
        cat = row["category"]
        customers_per_category.setdefault(cat, set()).add(row["customer_id"])
        if row["amount"]:
            revenue[cat] = revenue.get(cat, 0.0) + float(row["amount"])

for cat in sorted(revenue, key=revenue.get, reverse=True):
    n = len(customers_per_category[cat])
    print(f"{cat:<12}£{revenue[cat]:>9,.2f}  {n:>2} customers  £{revenue[cat] / n:,.2f}/customer")
```

```output
Electronics £ 7,748.05  21 customers  £368.95/customer
Home        £ 3,533.91  25 customers  £141.36/customer
Sports      £ 3,170.93  27 customers  £117.44/customer
Clothing    £ 1,454.41  16 customers  £90.90/customer
Groceries   £ 1,224.46  25 customers  £48.98/customer
Books       £   937.26  24 customers  £39.05/customer
```

A dict of floats accumulates revenue, while a dict of **sets** counts distinct customers. In Pandas this is `df.groupby("category").agg(revenue=("amount", "sum"), customers=("customer_id", "nunique"))`.

## Comparisons with other languages

| Operation | Python | C# | JavaScript |
| --- | --- | --- | --- |
| Create map | `{"a": 1}` | `new Dictionary<string,int>{{"a",1}}` | `new Map([["a", 1]])` / `{a: 1}` |
| Read (strict) | `d["a"]` → `KeyError` | `d["a"]` → `KeyNotFoundException` | `m.get("a")` → `undefined` |
| Read with default | `d.get("a", 0)` | `d.GetValueOrDefault("a", 0)` | `m.get("a") ?? 0` |
| Contains key | `"a" in d` | `d.ContainsKey("a")` | `m.has("a")` / `"a" in obj` |
| Iterate pairs | `for k, v in d.items():` | `foreach (var (k, v) in d)` | `for (const [k, v] of m)` |
| Merge | `a \| b` / `{**a, **b}` | LINQ / loop | `{...a, ...b}` |
| Set | `{1, 2}` / `set()` | `new HashSet<int>{1, 2}` | `new Set([1, 2])` |
| Intersection | `a & b` | `a.IntersectWith(b)` (in place) | `a.intersection(b)` (ES2025) |
| Order | insertion order | unspecified | insertion order |

## Common mistakes

1. **`{}` is an empty dict**, not an empty set. Use `set()`.
2. **`d[key]` for keys that may be missing** → `KeyError`. Use `get` or `in`.
3. **Truthiness on `get`:** `if d.get("count"):` is false for a stored `0`. Use `if "count" in d:`.
4. **Lists or dicts as keys** → `TypeError: unhashable type`. Convert to a tuple or frozenset.
5. **Changing a dict's size while iterating over it** → `RuntimeError`. Iterate over `list(d)`.
6. **Relying on set order.** Sort before displaying or comparing as lists.
7. **`1` and `1.0` and `True` colliding** as the same key.
8. **`s.remove(x)` for absent elements** → `KeyError`. Use `discard`.
9. **Deeply nested `["a"]["b"]["c"]` access** on optional JSON fields. Use `get` chains or validation.

## Under the hood

- **Hash tables.** A dict stores entries in a compact array in insertion order, plus a sparse index table addressed by `hash(key)`. Lookup hashes the key, probes the index, then compares with `==`. That gives O(1) average time for get, set, delete and `in`.
- **Why keys must be hashable.** If a key's hash changed after insertion, the dict would look in the wrong slot and never find it again.
- **`__hash__` and `__eq__` must agree:** objects that compare equal must have equal hashes. That is why `hash(1) == hash(1.0) == hash(True)`.
- **String hashing is randomised per process** (`PYTHONHASHSEED`) to resist denial-of-service attacks. One consequence is that set iteration order for strings can differ between runs. Another reason never to rely on it.
- **Sets** use the same hashing technique, without values.
- Python's object attributes, module globals and class namespaces are dicts (`obj.__dict__`, `globals()`), so dict speed is Python's speed.

```python
print(hash(1) == hash(1.0) == hash(True))
print(hash((1, 2)) == hash((1, 2)))
try:
    hash([1, 2])
except TypeError as err:
    print(err)
```

```output
True
True
unhashable type: 'list'
```

## Interview questions

1. **How is a Python dict implemented, and what are the complexities?** A hash table (compact ordered entries plus an index). Average O(1) lookup, insert and delete; O(n) worst case with many collisions.
2. **Are dicts ordered?** Yes. Insertion order is guaranteed since Python 3.7.
3. **What can be a dict key?** Any hashable object: immutable built-ins, tuples of hashables, frozensets, and user objects with a consistent `__hash__`/`__eq__`.
4. **`d[k]` vs `d.get(k)`?** `d[k]` raises `KeyError` for missing keys; `get` returns `None` or a supplied default.
5. **How do you find customers present in one system but not another?** Set difference: `set(crm_ids) - set(billing_ids)`.
6. **How do you remove duplicates from a list while keeping order?** `list(dict.fromkeys(items))`.
7. **Why is `x in set` faster than `x in list`?** Hash lookup, O(1) average, versus a linear scan, O(n).

## Summary

- Dicts map hashable keys to any values, keep insertion order, and give O(1) average lookups.
- `d[k]` is strict; `d.get(k, default)` is lenient. `in` tests keys. Iterate with `.items()`.
- `get` for counting, `setdefault` for grouping, `|`/`update` for merging, `pop` with a default for safe removal.
- Nested dicts and lists model JSON. A list of dicts is a table, ready for `pd.DataFrame`.
- Sets store unique hashable values: deduplication, fast membership, and the operators `|`, `&`, `-`, `^` for cohort and reconciliation questions.
- `{}` is a dict; `set()` is an empty set.

**Next:** mutability, hashability, references and copies — the object model that explains many of these behaviours.
