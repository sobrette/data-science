## What, why and how

**What.** Operators combine values into expressions. Python has the arithmetic, comparison and assignment operators you know, but several differ from C#/JavaScript:

- logical operators are **words** (`and`, `or`, `not`)
- comparisons can be **chained** (`0 < x < 10`)
- **membership** (`in`) and **identity** (`is`) are operators
- every object has a **truthiness**

**Why.** Filtering data is mostly boolean logic. Getting `and`/`or`, `==`/`is` and truthiness right is the difference between a correct filter and one that silently drops rows. Pandas also *re-purposes* some operators (`&`, `|`, `~`), and you need to know why.

**How.** Work through each operator family, predict each output before reading it, then study the comparisons and mistakes.

## Arithmetic operators

| Operator | Meaning | Example | Result |
| --- | --- | --- | --- |
| `+` | addition / concatenation | `7 + 2` | `9` |
| `-` | subtraction / negation | `7 - 2` | `5` |
| `*` | multiplication / repetition | `7 * 2` | `14` |
| `/` | true division (always float) | `7 / 2` | `3.5` |
| `//` | floor division | `7 // 2` | `3` |
| `%` | modulo (remainder) | `7 % 2` | `1` |
| `**` | exponentiation | `2 ** 3` | `8` |
| `@` | matrix multiplication (NumPy) | `A @ B` | — |

```python
minutes = 135
hours, rest = minutes // 60, minutes % 60
print(f"{hours}h {rest}m")
print(divmod(135, 60))          # both at once
print(10 % 3, -10 % 3, 10 % -3) # the result takes the sign of the divisor
print(2 ** -1, 9 ** 0.5)        # negative and fractional powers
```

```output
2h 15m
(2, 15)
1 2 -2
0.5 3.0
```

> [!COMPARE]
> In C# and JavaScript, `-10 % 3` is `-1` (the remainder takes the sign of the *dividend*). In Python it is `2`. Python's rule pairs with floor division so that `(a // b) * b + (a % b) == a` always holds, and it makes `%` convenient for wrapping around: `(day_index - 1) % 7` is never negative.

### Precedence

From highest to lowest (the ones you will use most):

| Precedence | Operators |
| --- | --- |
| 1 | `**` (right-associative: `2 ** 3 ** 2 == 2 ** 9`) |
| 2 | unary `-x`, `+x`, `~x` |
| 3 | `*`, `/`, `//`, `%`, `@` |
| 4 | `+`, `-` |
| 5 | `&` (bitwise and) |
| 6 | `^`, then `\|` |
| 7 | comparisons: `==`, `!=`, `<`, `>`, `<=`, `>=`, `in`, `not in`, `is`, `is not` |
| 8 | `not` |
| 9 | `and` |
| 10 | `or` |
| 11 | `if`–`else` (conditional expression) |

```python
print(-2 ** 2)       # ** binds tighter than unary minus: -(2 ** 2)
print((-2) ** 2)
print(2 ** 3 ** 2)
print(10 - 4 - 3)    # left to right
```

```output
-4
4
512
3
```

When in doubt, add parentheses. Readers will thank you.

### Operators on other types

The same operators work on sequences when it makes sense:

```python
print("ab" + "cd", "ab" * 3)
print([1, 2] + [3], [0] * 4)
print("Total: " + str(3 * 4))
```

```output
abcd ababab
[1, 2, 3] [0, 0, 0, 0]
Total: 12
```

## Comparison operators

`==`, `!=`, `<`, `>`, `<=`, `>=` return `True` or `False`. Python has no `===`, because it does not coerce types in the first place:

```python
print(3 == 3.0)        # int and float compare by numeric value
print("3" == 3)        # different types: simply not equal (no coercion, no error)
print("apple" < "banana", "Zebra" < "apple")   # lexicographic, by code point
print([1, 2, 3] < [1, 3])                      # element by element
```

```output
True
False
True True
True
```

Note `"Zebra" < "apple"`: uppercase letters have lower code points than lowercase letters. For human ordering, compare `.lower()` (or `.casefold()`) versions.

Ordering comparisons between unrelated types raise an error instead of guessing:

```python
print(3 < "4")
```

```output
Traceback (most recent call last):
  File "main.py", line 1, in <module>
    print(3 < "4")
TypeError: '<' not supported between instances of 'int' and 'str'
```

> [!WARNING]
> In JavaScript, `"10" < "9"` is `true` (string comparison) but `10 < "9"` is `false` (numeric coercion). Python never coerces, so a column of numbers stored as strings sorts as `"10" < "9"` — a classic data bug. Convert first.

### Chained comparisons

Python lets you write range checks the way mathematicians do:

```python
age = 34
print(18 <= age < 65)          # means: 18 <= age and age < 65
x = 5
print(1 < x < 10 < 100)
print(1 < x > 3)               # legal but confusing: 1 < x and x > 3
```

```output
True
True
True
```

`a < b < c` evaluates `b` only once and stops early if the first part is false. In C# or JavaScript, `1 < x < 10` compiles or runs but means something else: `(1 < x) < 10` compares a boolean with 10.

## Logical operators

`and`, `or` and `not` are keywords:

| Python | C# / JS / TS |
| --- | --- |
| `a and b` | `a && b` |
| `a or b` | `a \|\| b` |
| `not a` | `!a` |

```python
age, has_id = 20, True
print(age >= 18 and has_id)
print(not has_id)
print(age < 13 or age > 65)
```

```output
True
False
False
```

### Short-circuit evaluation

Like `&&` and `||`, `and` and `or` stop evaluating as soon as the result is known. This makes guard expressions safe:

```python
values = []
print(len(values) > 0 and values[0] > 10)   # values[0] is never evaluated

def noisy(label, result):
    print("evaluating", label)
    return result

print(noisy("A", False) and noisy("B", True))
```

```output
False
evaluating A
False
```

### `and` and `or` return operands, not booleans

This surprises engineers coming from C#. `x or y` returns `x` if `x` is truthy, otherwise `y`. `x and y` returns `x` if `x` is falsy, otherwise `y`:

```python
print(0 or "default")
print("given" or "default")
print("" and "never")
print("a" and "b")
print(None or 0 or [] or "last")
```

```output
default
given

b
last
```

(The third line printed an empty string.) JavaScript's `||` and `&&` work the same way, so `name || "Anonymous"` translates directly to `name or "Anonymous"`. The catch is the same in both languages: `0`, `""` and `[]` are falsy, so `count or 10` replaces a legitimate `0`. When only `None` should be replaced, be explicit:

```python
count = 0
print(count or 10)                           # 10: probably a bug
print(count if count is not None else 10)    # 0: correct
```

```output
10
0
```

> [!COMPARE]
> C# has `??` (null-coalescing) and JavaScript/TypeScript have `??` (nullish-coalescing), which replace only `null`/`undefined`. Python has no `??` operator. Use the conditional expression `a if a is not None else b`.

## Assignment operators

```python
total = 100
total += 10      # total = total + 10
total -= 5
total *= 2
total /= 4       # now a float!
total //= 1
total **= 2
print(total)
```

```output
2704.0
```

Augmented assignment exists for all arithmetic and bitwise operators (`+=`, `-=`, `*=`, `/=`, `//=`, `%=`, `**=`, `&=`, `|=`, `^=`, `>>=`, `<<=`, `@=`). There is no `++` or `--`.

For **mutable** objects, `+=` mutates in place (it calls `__iadd__`), while `x = x + y` builds a new object. The difference matters when the object has another name:

```python
a = [1, 2]
b = a
a += [3]          # in place: b sees the change
print(b)

a = [1, 2]
b = a
a = a + [3]       # new list: b keeps the old one
print(b)
```

```output
[1, 2, 3]
[1, 2]
```

### The walrus operator `:=`

`:=` (Python 3.8+) assigns **and** returns a value inside an expression. It is useful when you need a value both to test and to use:

```python
data = [4, 8, 15, 16, 23, 42]
if (n := len(data)) > 5:
    print(f"list too long ({n} elements)")
```

```output
list too long (6 elements)
```

Use it sparingly; a separate assignment line is often clearer.

## Membership operators

`in` and `not in` test whether a value is contained in a collection. They work on strings (substring search), lists, tuples, sets and dicts (keys):

```python
print("sci" in "data science")
print(3 in [1, 2, 3])
print("UK" not in ("US", "FR"))
prices = {"apple": 0.5, "pear": 0.75}
print("apple" in prices, 0.5 in prices)    # dict: tests KEYS, not values
print(0.5 in prices.values())
```

```output
True
True
True
True False
True
```

Performance matters with data: `in` on a **list** scans every element (O(n)), while `in` on a **set** or **dict** is a hash lookup (O(1) on average). For 100,000 lookups against 100,000 IDs, that is roughly 10 billion comparisons versus 100,000 lookups.

```python
blocked_ids = {"C017", "C042", "C099"}       # a set: fast membership
orders = ["C001", "C042", "C003"]
print([cid for cid in orders if cid not in blocked_ids])
```

```output
['C001', 'C003']
```

> [!COMPARE]
> JavaScript's `in` checks *keys/properties* (`2 in [5, 6, 7]` is `true` because index 2 exists!). Python's `in` checks *values* for sequences. C# uses `.Contains()` and `.ContainsKey()`.

## Identity operators

`is` and `is not` test whether two names refer to **the same object** (same identity, `id()`), not whether they have equal values.

```python
a = [1, 2, 3]
b = [1, 2, 3]
c = a
print(a == b, a is b)
print(a == c, a is c)
print(id(a) == id(c))
```

```output
True False
True True
True
```

## Equality versus identity

| | `==` (equality) | `is` (identity) |
| --- | --- | --- |
| Question | Do these have the same **value**? | Are these the **same object**? |
| Implemented by | the type's `__eq__` method (can be customised) | comparing `id()`s (cannot be customised) |
| C# analogue | `.Equals()` / overloaded `==` | `ReferenceEquals(a, b)` |
| JS analogue | (deep equality — needs a library) | `===` on objects |
| Use for | numbers, strings, collections, almost everything | `None`, `True`/`False` singletons, sentinel objects |

Rule of thumb: **use `is` only with `None`** (and occasionally other singletons). Use `==` for everything else.

Why not `is` for numbers and strings? Because whether two equal values are the same object is a CPython implementation detail (caching and interning):

```python
x = 256
y = 256
print(x is y)        # True: CPython caches small ints (-5..256)
x = int("1000")
y = int("1000")
print(x == y, x is y)
```

```output
True
True False
```

Code that uses `is` to compare numbers or strings may pass in testing and fail on other inputs. Recent Python versions even emit a `SyntaxWarning` for `x is 1000`.

> [!DS]
> NumPy and Pandas redefine `==` to compare **element-wise** and return an array of booleans: `np.array([1, 2]) == 1` gives `array([ True, False])`. So `if df["x"] == 5:` raises "The truth value of a Series is ambiguous". You will learn to use `.any()`, `.all()` and boolean masks in Phase 6.

## Truthy and falsy values

Every object can be used in a boolean context (`if`, `while`, `and`, `or`, `not`, `bool()`). The **falsy** values are:

- `None` and `False`
- numeric zeros: `0`, `0.0`, `0j`, `Decimal(0)`
- empty sequences and collections: `""`, `[]`, `()`, `{}`, `set()`, `range(0)`
- objects whose class defines `__bool__` returning `False` or `__len__` returning 0

**Everything else is truthy**, including `"0"`, `"False"`, `" "`, `[0]`, `[[]]`, `-1` and `float("nan")`.

```python
for value in [0, 1, -1, "", "0", " ", [], [0], {}, None, 0.0, float("nan")]:
    print(repr(value).ljust(10), bool(value))
```

```output
0          False
1          True
-1         True
''         False
'0'        True
' '        True
[]         False
[0]        True
{}         False
None       False
0.0        False
nan        True
```

Idiomatic Python uses truthiness for emptiness checks:

```python
orders = []
if not orders:                 # instead of: if len(orders) == 0
    print("no orders yet")
name = "Ada"
if name:                       # non-empty string
    print(f"Hello, {name}")
```

```output
no orders yet
Hello, Ada
```

> [!WARNING]
> Truthiness conflates "missing" with "zero" and "empty". `if price:` skips a legitimate price of `0.0`. When `0` or `""` are valid data, write the test you mean: `if price is not None:`.

### The conditional expression

Python's ternary operator reads like English: `value_if_true if condition else value_if_false`.

```python
score = 72
grade = "pass" if score >= 50 else "fail"
print(grade)
```

```output
pass
```

C#/JS: `score >= 50 ? "pass" : "fail"`.

## Bitwise operators (and why Pandas uses them)

`&` (and), `|` (or), `^` (xor), `~` (not), `<<`, `>>` operate on the bits of integers:

```python
print(0b1100 & 0b1010, 0b1100 | 0b1010, 0b1100 ^ 0b1010, ~5, 1 << 4)
```

```output
8 14 6 -6 16
```

They matter in Data Science for one reason: **Python's `and`, `or` and `not` cannot be overloaded**, because they must return one of their operands. NumPy and Pandas therefore use `&`, `|` and `~` for **element-wise** logic on boolean arrays, and because `&` binds more tightly than `==` or `>`, each condition must be **parenthesised**:

```python
import pandas as pd

df = pd.DataFrame({"age": [25, 70, 45], "active": [True, False, True]})
mask = (df["age"] > 30) & df["active"]
print(mask.tolist())
print(df[~df["active"]]["age"].tolist())
```

```output
[False, False, True]
[70]
```

Without the parentheses, `df["age"] > 30 & df["active"]` parses as `df["age"] > (30 & df["active"])`. Phase 7 covers this in depth.

## Examples

### Basic: is a year a leap year?

```python
def is_leap(year):
    return year % 4 == 0 and (year % 100 != 0 or year % 400 == 0)

print([y for y in [1900, 2000, 2023, 2024] if is_leap(y)])
```

```output
[2000, 2024]
```

### Intermediate: validating a record

```python
record = {"email": "ada@example.com", "age": 0, "country": "UK"}
ALLOWED = {"UK", "IE", "FR"}

errors = []
if "@" not in record.get("email", ""):
    errors.append("invalid email")
if record.get("age") is None or not 0 <= record["age"] <= 120:
    errors.append("invalid age")
if record.get("country") not in ALLOWED:
    errors.append("unsupported country")
print(errors or "valid")
```

```output
valid
```

Note that `age = 0` passes, because the code checks `is None` and a range rather than truthiness. `errors or "valid"` uses `or`'s operand-returning behaviour.

### Real-world Data Science: segmenting customers

```python
customers = [
    {"id": "C1", "spend": 1200, "visits": 14},
    {"id": "C2", "spend": 0, "visits": 1},
    {"id": "C3", "spend": 300, "visits": 9},
    {"id": "C4", "spend": 2500, "visits": 2},
]
for c in customers:
    if c["spend"] >= 1000 and c["visits"] >= 10:
        segment = "loyal high-value"
    elif c["spend"] >= 1000:
        segment = "big spender"
    elif 5 <= c["visits"] < 10:
        segment = "regular"
    else:
        segment = "occasional"
    print(c["id"], segment)
```

```output
C1 loyal high-value
C2 occasional
C3 regular
C4 big spender
```

## Comparisons with other languages

| Concept | Python | C# | JavaScript / TypeScript |
| --- | --- | --- | --- |
| Logical | `and`, `or`, `not` | `&&`, `\|\|`, `!` | `&&`, `\|\|`, `!` |
| Strict equality | `==` (no coercion exists) | `==` | `===` |
| Reference equality | `is` | `ReferenceEquals` | `===` (objects) |
| Null-coalescing | `a if a is not None else b` | `a ?? b` | `a ?? b` |
| Ternary | `x if cond else y` | `cond ? x : y` | `cond ? x : y` |
| Range check | `0 <= x < 10` | `x >= 0 && x < 10` | `x >= 0 && x < 10` |
| Membership | `x in coll` | `coll.Contains(x)` | `coll.includes(x)` (arrays) |
| Integer division | `//` | `/` on ints | `Math.floor(a / b)` |
| Power | `**` | `Math.Pow` | `**` |
| Increment | `+= 1` | `++` | `++` |

## Common mistakes

1. **Using `&&`, `||`, `!`** → `SyntaxError`. Use `and`, `or`, `not`.
2. **Using `is` to compare numbers or strings.** Use `==`. Reserve `is` for `None`.
3. **`x or default` when `x` may legitimately be `0` or `""`.** Check `is None` instead.
4. **`if x == 1 or 2:`**, which is always true because it parses as `(x == 1) or 2`. Write `if x in (1, 2):`.
5. **Expecting `-7 % 3 == -1`** (C#/JS). Python gives `2`.
6. **`and`/`or` on NumPy arrays or Pandas Series** → "truth value is ambiguous". Use `&`, `|` and `~`, with parentheses.
7. **Comparing numbers stored as strings** (`"10" < "9"` is `True`).
8. **`in` on a large list inside a loop.** Convert it to a set.

## Under the hood

- Operators are **method calls**: `a + b` calls `type(a).__add__(a, b)`, falling back to `type(b).__radd__(b, a)`. `a == b` calls `__eq__`, `a < b` calls `__lt__`, `x in c` calls `c.__contains__(x)`, and truthiness calls `__bool__` or `__len__`. That is how NumPy makes `+` and `==` work element by element (Phase 5 shows how to implement these "dunder" methods yourself).
- `is` compares object identities directly and cannot be overloaded, which is exactly why it is reliable for `None`.
- `and`/`or` compile to conditional **jumps** in bytecode, which is why they short-circuit and return operands.
- `a < b < c` compiles to code that evaluates `b` once, keeps it on the stack and jumps out early.

```python
print((5).__add__(3), "ab".__mul__(2), [1, 2].__contains__(2))
print((0).__bool__(), [].__len__())
```

```output
8 abab True
False 0
```

## Interview questions

1. **What is the difference between `==` and `is`?** `==` compares values (via `__eq__`); `is` checks whether both names refer to the same object. Use `is` for `None`.
2. **What does `[] or "x"` return? And `0 and 1/0`?** `"x"` (the first truthy operand, or the last one), and `0` (short-circuit, so the division never runs).
3. **List Python's falsy values.** `None`, `False`, zeros of numeric types, empty strings and collections, and objects whose `__bool__`/`__len__` say so.
4. **Why does Pandas use `&` instead of `and`?** `and` cannot be overloaded and needs a single truth value; `&` can be overloaded to work element by element. Its high precedence means each comparison needs parentheses.
5. **Why is membership testing faster on a set than a list?** Sets are hash tables, giving O(1) average lookups; lists are scanned linearly, O(n).
6. **What is `-7 // 2` and `-7 % 2`?** `-4` and `1`. Python floors, keeping `(a // b) * b + a % b == a`.

## Summary

- `/` gives a float, `//` floors, `%` takes the divisor's sign, and `**` binds tighter than unary minus.
- Comparisons never coerce types; they chain (`0 <= x < 10`); ordering unrelated types raises `TypeError`.
- `and`, `or`, `not` short-circuit, and `and`/`or` return one of their operands.
- `+=` mutates mutable objects in place. There is no `++`.
- `in` tests membership (dict keys; substrings), and is fast on sets and dicts.
- `==` compares values; `is` compares identity. Use `is` only for `None`.
- Falsy: `None`, `False`, zeros, empty containers. Do not use truthiness when `0` or `""` are valid data.
- Pandas/NumPy use `&`, `|`, `~` with parentheses for element-wise logic.

**Next:** working with strings and user input.
