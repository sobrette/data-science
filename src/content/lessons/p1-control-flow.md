## What, why and how

**What.** Control flow decides *which* statements run and *how many times*:

- `if`/`elif`/`else` choose between branches
- `match` selects a branch by the **shape** of a value
- `for` loops iterate over collections
- `while` loops repeat until a condition changes
- `break`, `continue`, `pass` and loop-`else` fine-tune loops

**Why.** These are the building blocks of every algorithm: categorising records, validating inputs, retrying requests, searching data. In Data Science you will *eventually* replace many explicit loops with vectorised NumPy/Pandas operations. To do that well, you first need to know exactly what the loop does.

**How.** The syntax is shorter than in C#/JS — no parentheses around conditions, no braces, no `for (int i = 0; ...)` — but Python's `for` is a *for-each* over any iterable, which changes how you write loops.

## Conditional statements

A conditional runs a block only when a condition is truthy:

```python
temperature = 31
if temperature > 30:
    print("Heat warning")
print("Forecast complete")
```

```output
Heat warning
Forecast complete
```

Syntax rules:

- No parentheses are needed around the condition (`if (x > 3):` works but is unidiomatic).
- The condition is followed by a colon, and the block is indented.
- Any expression can be a condition. Its **truthiness** decides (previous chapter): `if items:` means "if the list is not empty".

## if, elif and else

`elif` is short for "else if". Python checks the conditions **top to bottom** and runs the **first** branch whose condition is truthy; the rest are skipped:

```python
def grade(score):
    if score >= 85:
        return "distinction"
    elif score >= 70:
        return "merit"
    elif score >= 50:
        return "pass"
    else:
        return "fail"

for s in [92, 85, 70, 69, 12]:
    print(s, grade(s))
```

```output
92 distinction
85 distinction
70 merit
69 pass
12 fail
```

Order matters: if `score >= 50` came first, every passing score would be labelled `"pass"`.

> [!COMPARE]
> - C#/JS: `if (score >= 85) { ... } else if (score >= 70) { ... } else { ... }`
> - Python: `if score >= 85: ... elif score >= 70: ... else: ...`. `else if` written as two words is a syntax error at that position.

### Nested conditions and guard clauses

Deeply nested `if` blocks are hard to read. Prefer **guard clauses** that handle special cases early and return:

```python
def shipping_cost(weight_kg, country):
    if weight_kg <= 0:
        raise ValueError("weight must be positive")
    if country != "UK":
        return 25.0
    if weight_kg <= 2:
        return 3.5
    return 3.5 + (weight_kg - 2) * 1.2

print(shipping_cost(1.5, "UK"), shipping_cost(5, "UK"), shipping_cost(5, "FR"))
```

```output
3.5 7.1 25.0
```

### Conditional expressions

For simple two-way choices, the conditional expression fits on one line (C#/JS ternary `cond ? a : b`):

```python
balance = -20
status = "overdrawn" if balance < 0 else "ok"
print(status)
```

```output
overdrawn
```

## Match statements

Python 3.10 added **structural pattern matching**: `match` compares a value against a series of `case` patterns. It looks like C#'s `switch` but is far more powerful: patterns can test literal values, sequence shapes, dict keys, object types and attributes, and bind parts of the value to names.

### Literal patterns and the wildcard

```python
def http_status(code):
    match code:
        case 200 | 201 | 204:          # | means "or"
            return "success"
        case 301 | 302:
            return "redirect"
        case 404:
            return "not found"
        case 500:
            return "server error"
        case _:                        # wildcard: matches anything (like default)
            return "other"

print([http_status(c) for c in [200, 302, 404, 418]])
```

```output
['success', 'redirect', 'not found', 'other']
```

There is **no fall-through** and no `break`: the first matching case runs and the `match` ends. Use `|` to combine values.

### Capture patterns and guards

A bare name in a pattern **captures** the matched value. A `case` can add an `if` guard:

```python
def classify(value):
    match value:
        case 0:
            return "zero"
        case int(n) if n < 0:            # type check + capture + guard
            return f"negative int {n}"
        case int(n):
            return f"positive int {n}"
        case float(x):
            return f"float {x:.2f}"
        case str(text) if text.strip() == "":
            return "blank string"
        case str(text):
            return f"string {text!r}"
        case _:
            return f"unsupported {type(value).__name__}"

for v in [0, -3, 7, 2.5, "  ", "hi", None]:
    print(classify(v))
```

```output
zero
negative int -3
positive int 7
float 2.50
blank string
string 'hi'
unsupported NoneType
```

### Sequence and mapping patterns

Patterns can destructure lists, tuples and dicts — handy for parsing commands or JSON-like records:

```python
def handle(command):
    match command.split():
        case ["load", filename]:
            return f"loading {filename}"
        case ["filter", column, op, value]:
            return f"filter {column} {op} {value}"
        case ["quit" | "exit"]:
            return "bye"
        case []:
            return "empty command"
        case [verb, *rest]:
            return f"unknown verb {verb!r} with {len(rest)} args"

for c in ["load sales.csv", "filter amount > 100", "exit", "", "plot x y"]:
    print(handle(c))
```

```output
loading sales.csv
filter amount > 100
bye
empty command
unknown verb 'plot' with 2 args
```

```python
events = [
    {"type": "purchase", "amount": 49.99, "user": "u1"},
    {"type": "refund", "amount": 10.0},
    {"type": "login", "user": "u2"},
]
for event in events:
    match event:
        case {"type": "purchase", "amount": amount, "user": user}:
            print(f"{user} spent {amount}")
        case {"type": "refund", "amount": amount}:
            print(f"refund of {amount}")
        case {"type": other}:
            print(f"ignored {other}")
```

```output
u1 spent 49.99
refund of 10.0
ignored login
```

Mapping patterns match if the listed keys are present; extra keys are allowed.

> [!WARNING]
> A bare name in a `case` always **captures**; it does not compare with an existing variable. `case LIMIT:` matches *anything* and rebinds `LIMIT`. To compare with a constant, use a dotted name (`case Status.OPEN:`, `case config.LIMIT:`) or a guard (`case x if x == LIMIT:`).

When should you use `match`? When you branch on the **structure** of data: commands, messages, parsed JSON, tokens. For simple numeric ranges, `if`/`elif` remains clearer.

## For loops

Python's `for` loop is a **for-each**: it iterates directly over the items of any **iterable** (lists, strings, tuples, dicts, sets, files, ranges, generators). There is no `for (int i = 0; i < n; i++)` form.

```python
cities = ["Leeds", "Cardiff", "Glasgow"]
for city in cities:
    print(city.upper())

for ch in "abc":
    print(ch, end=" ")
print()
```

```output
LEEDS
CARDIFF
GLASGOW
a b c 
```

> [!COMPARE]
> - **C#:** `foreach (var city in cities) { ... }` is exactly Python's `for city in cities:`.
> - **JavaScript:** `for (const city of cities)` is the equivalent; `for...in` iterates *keys/indices*, a classic JS trap that Python does not have.

### When you need the index: enumerate

Avoid `for i in range(len(items))` just to get an index. `enumerate` yields `(index, item)` pairs:

```python
cities = ["Leeds", "Cardiff", "Glasgow"]
for i, city in enumerate(cities, start=1):
    print(f"{i}. {city}")
```

```output
1. Leeds
2. Cardiff
3. Glasgow
```

### Iterating over two sequences: zip

```python
names = ["Ada", "Alan", "Grace"]
scores = [91, 78, 88]
for name, score in zip(names, scores):
    print(f"{name:<6}{score}")
```

```output
Ada   91
Alan  78
Grace 88
```

`zip` stops at the shortest input. Both `enumerate` and `zip` are covered further in Phase 2.

### Iterating over a dictionary

```python
stock = {"apples": 12, "pears": 0, "plums": 7}
for fruit, count in stock.items():
    if count == 0:
        print(f"{fruit}: out of stock")
```

```output
pears: out of stock
```

Iterating over a dict directly (`for key in stock:`) yields its keys.

### The loop variable survives the loop

Python has **no block scope**: a loop variable remains defined after the loop, holding the last value. (This is covered properly in the next chapter.)

```python
for n in range(3):
    pass
print(n)
```

```output
2
```

## While loops

A `while` loop repeats as long as its condition is truthy. Use it when you do not know the number of iterations in advance: polling, retrying, converging algorithms, reading until a sentinel.

```python
balance = 1000.0
years = 0
while balance < 2000:
    balance *= 1.07        # 7% annual growth
    years += 1
print(years, round(balance, 2))
```

```output
11 2104.85
```

There is no `do ... while` loop. The idiom is `while True:` with a `break`:

```python
attempt = 0
while True:
    attempt += 1
    success = attempt >= 3          # pretend the 3rd attempt succeeds
    print(f"attempt {attempt}: {'ok' if success else 'failed'}")
    if success:
        break
```

```output
attempt 1: failed
attempt 2: failed
attempt 3: ok
```

> [!WARNING]
> Make sure something inside a `while` loop eventually makes the condition false. An infinite loop in a notebook keeps the kernel busy until you interrupt it (■ button, or **I I** in command mode); in the playground, press **Stop**.

## The range() function

`range(stop)`, `range(start, stop)` and `range(start, stop, step)` produce arithmetic sequences of integers. Like slicing, **`stop` is excluded**:

```python
print(list(range(5)))
print(list(range(2, 7)))
print(list(range(0, 20, 5)))
print(list(range(10, 0, -3)))
print(len(range(0, 1_000_000_000, 7)))
```

```output
[0, 1, 2, 3, 4]
[2, 3, 4, 5, 6]
[0, 5, 10, 15]
[10, 7, 4, 1]
142857143
```

`range` is **lazy**: it stores only start, stop and step, computing values on demand. `range(1_000_000_000)` uses a few dozen bytes, not gigabytes. `list(range(...))` materialises it. `range` only produces integers; for float steps use NumPy's `np.arange` or `np.linspace` (Phase 6).

```python
for i in range(3):
    print("repeat", i)
```

```output
repeat 0
repeat 1
repeat 2
```

The conventional name for a loop variable you do not use is `_`: `for _ in range(3):`.

## Break, continue and pass

| Statement | Effect |
| --- | --- |
| `break` | Exit the innermost loop immediately |
| `continue` | Skip the rest of this iteration and go to the next |
| `pass` | Do nothing (a placeholder where a statement is required) |

```python
readings = [12.1, -999, 13.4, None, 15.0, 99999, 14.2]
valid = []
for r in readings:
    if r is None or r == -999:
        continue                  # skip missing-value codes
    if r > 1000:
        print("sensor fault detected, stopping")
        break                     # stop processing entirely
    valid.append(r)
print(valid)
```

```output
sensor fault detected, stopping
[12.1, 13.4, 15.0]
```

### Loop `else`

A `for` or `while` loop may have an `else` block that runs **only if the loop finished without `break`**. It is ideal for search loops (think of it as "no break"):

```python
def find_first_negative(values):
    for i, v in enumerate(values):
        if v < 0:
            print(f"first negative at index {i}")
            break
    else:
        print("no negatives found")

find_first_negative([3, 5, -2, 7])
find_first_negative([1, 2, 3])
```

```output
first negative at index 2
no negatives found
```

No other mainstream language has loop-`else`. It removes the need for a `found = False` flag. Use it sparingly and comment it if your team is unfamiliar with it.

## Nested loops

Loops can be nested; the inner loop runs completely for each iteration of the outer loop:

```python
for row in range(1, 4):
    line = ""
    for col in range(1, 4):
        line += f"{row * col:4}"
    print(line)
```

```output
   1   2   3
   2   4   6
   3   6   9
```

`break` exits only the **innermost** loop. To stop both, put the loops in a function and `return`, or use loop-`else`:

```python
def find_pair(numbers, target):
    for i in range(len(numbers)):
        for j in range(i + 1, len(numbers)):
            if numbers[i] + numbers[j] == target:
                return numbers[i], numbers[j]   # exits both loops
    return None

print(find_pair([3, 9, 14, 5, 11], 16))
```

```output
(5, 11)
```

> [!DS]
> Nested loops multiply work: 10,000 × 10,000 is 100 million iterations — minutes in pure Python. Data Science replaces them with vectorised operations, joins (`pd.merge`), or lookups in dicts/sets. When you write a nested loop over data, ask whether a dict lookup, a set, or a library function would do it in one pass.

## Examples

### Basic: FizzBuzz, with match

```python
for n in range(1, 16):
    match (n % 3, n % 5):
        case (0, 0):
            print("FizzBuzz", end=" ")
        case (0, _):
            print("Fizz", end=" ")
        case (_, 0):
            print("Buzz", end=" ")
        case _:
            print(n, end=" ")
print()
```

```output
1 2 Fizz 4 Buzz Fizz 7 8 Fizz Buzz 11 Fizz 13 14 FizzBuzz 
```

### Intermediate: input validation loop

This reads from a list rather than `input()`, so it runs anywhere; in a real program each attempt would come from the user:

```python
attempts = iter(["abc", "-5", "42"])     # simulated user input
while True:
    text = next(attempts)
    if not text.lstrip("-").isdigit():
        print(f"{text!r}: not a number")
        continue
    value = int(text)
    if value < 0:
        print(f"{value}: must be positive")
        continue
    break
print("accepted", value)
```

```output
'abc': not a number
-5: must be positive
accepted 42
```

### Real-world Data Science: summarising transactions without Pandas

Reading the playground's `transactions.csv` with the standard library, then aggregating with a loop. This is the logic Pandas' `groupby` performs for you in C:

```python
import csv

totals = {}
skipped = 0
with open("transactions.csv", newline="") as f:
    for row in csv.DictReader(f):
        if row["amount"] == "":
            skipped += 1
            continue
        totals[row["category"]] = totals.get(row["category"], 0) + float(row["amount"])

for category, total in sorted(totals.items(), key=lambda kv: kv[1], reverse=True):
    print(f"{category:<12}{total:>10,.2f}")
print("rows skipped (missing amount):", skipped)
```

```output
Electronics   7,748.05
Home          3,533.91
Sports        3,170.93
Clothing      1,454.41
Groceries     1,224.46
Books           937.26
rows skipped (missing amount): 5
```

(`with open(...)`, `csv` and `lambda` are explained in later chapters; read it now for the loop structure: iterate, skip invalid rows with `continue`, accumulate.)

## Comparisons with other languages

| Construct | Python | C# | JavaScript |
| --- | --- | --- | --- |
| If / else if | `if c:` / `elif c:` / `else:` | `if (c) {} else if (c) {} else {}` | same as C# |
| Ternary | `a if c else b` | `c ? a : b` | `c ? a : b` |
| Switch | `match x: case 1:` (no fall-through) | `switch` / switch expressions + patterns | `switch` (falls through without `break`) |
| Default case | `case _:` | `default:` / `_ =>` | `default:` |
| For-each | `for x in xs:` | `foreach (var x in xs)` | `for (const x of xs)` |
| Counted loop | `for i in range(n):` | `for (int i = 0; i < n; i++)` | `for (let i = 0; i < n; i++)` |
| Index + item | `for i, x in enumerate(xs):` | `xs.Select((x, i) => ...)` | `xs.forEach((x, i) => ...)` |
| Do-while | `while True: ... if not c: break` | `do { } while (c);` | `do { } while (c);` |
| Loop else | `for ... else:` | — | — |
| Empty block | `pass` | `{}` or `;` | `{}` |

## Common mistakes

1. **Missing colon** after `if`, `elif`, `else`, `for`, `while`, `match` or `case`.
2. **Writing `else if`** instead of `elif`.
3. **`for i in range(len(xs))`** just to read `xs[i]`. Iterate directly, or use `enumerate`.
4. **Off-by-one with `range`:** `range(1, 10)` stops at 9. Use `range(1, 11)` for 1–10.
5. **Modifying a list while iterating over it** (removing items skips elements). Build a new list instead.
6. **Infinite `while` loops** whose condition never changes.
7. **Capture-pattern surprise** in `match`: `case limit:` captures everything instead of comparing.
8. **Expecting `break` to exit all nested loops.** Use a function with `return`.
9. **Pure-Python loops over large datasets** where a vectorised operation exists.

```python
nums = [1, 2, 2, 3]
for n in nums:
    if n == 2:
        nums.remove(n)       # mutating while iterating: skips the second 2
print(nums)

nums = [1, 2, 2, 3]
nums = [n for n in nums if n != 2]   # correct: build a new list
print(nums)
```

```output
[1, 2, 3]
[1, 3]
```

## Under the hood

- **The iterator protocol.** `for x in obj:` calls `iter(obj)` to get an iterator, then calls `next()` on it repeatedly until it raises `StopIteration`, which the loop catches silently. Any object implementing `__iter__` can be looped over — lists, files, database cursors, generators (Phase 3).

```python
it = iter(["a", "b"])
print(next(it), next(it))
try:
    next(it)
except StopIteration:
    print("StopIteration: the loop would end here")
```

```output
a b
StopIteration: the loop would end here
```

- **`range` objects** implement `__len__`, `__contains__` (O(1) membership arithmetic: `10**12 in range(0, 10**15, 2)` is instant) and indexing without storing values.
- **`match`** compiles to a sequence of type checks, length checks and key lookups in bytecode, roughly what you would write by hand with `isinstance` and `if`, but declaratively.
- **Loop overhead.** Each iteration executes several bytecodes (`FOR_ITER`, stores, the body). That fixed cost per element is why NumPy's single C loop is so much faster for numeric work.

## Interview questions

1. **What does the `else` clause on a `for` loop do?** It runs only when the loop completes without `break`; it is typically used for search-not-found logic.
2. **How does `match` differ from a C-style `switch`?** No fall-through; patterns can destructure sequences and mappings, check types, capture values and use guards.
3. **How do you loop with an index in Python?** `for i, item in enumerate(items):`.
4. **Why is `range(10**9)` cheap?** It is a lazy sequence that stores only start, stop and step and computes elements on demand.
5. **What happens if you remove items from a list while iterating over it?** Elements shift left under the iterator, so items are skipped. Iterate over a copy or build a new filtered list.
6. **How do you exit two nested loops at once?** Return from a function, use a flag, or use loop-`else` with `continue`/`break`. Python has no labelled break.

## Summary

- `if`/`elif`/`else` runs the first truthy branch. Use guard clauses to avoid deep nesting, and `a if c else b` for simple choices.
- `match` (3.10+) branches on the structure of data: literals, `|`, captures, guards, sequence and mapping patterns, `_` as default; no fall-through. Bare names capture.
- `for` is for-each over any iterable. Use `enumerate` for indexes and `zip` for parallel sequences.
- `while` loops until a condition is false; `while True` + `break` replaces do-while.
- `range(start, stop, step)` is lazy and excludes `stop`.
- `break` exits the innermost loop, `continue` skips to the next iteration, `pass` is a placeholder, and loop-`else` runs when there was no `break`.
- Nested loops multiply cost. In data work, prefer lookups and vectorised operations.

**Next:** where variables live (scope), common syntax errors, and reading tracebacks.
