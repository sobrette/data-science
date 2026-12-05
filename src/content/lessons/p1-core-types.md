## What, why and how

**What.** Five built-in types make up almost every value in a basic program:

| Type | Example literals | Represents |
| --- | --- | --- |
| `int` | `0`, `-7`, `1_000_000`, `0xFF` | Whole numbers of unlimited size |
| `float` | `3.14`, `-0.5`, `1e-3`, `float("nan")` | 64-bit IEEE-754 floating-point numbers |
| `bool` | `True`, `False` | Truth values (a subtype of `int`) |
| `str` | `"text"`, `'text'`, `"""multi-line"""` | Immutable sequences of Unicode characters |
| `NoneType` | `None` | "No value" (the only instance of its type) |

**Why.** Data arrives as text (CSV files, JSON, user input, APIs) and must be converted into numbers and booleans before analysis. Most data-cleaning bugs are type bugs: a number stored as a string, a missing value that is `None` in one place and `"N/A"` in another, or a float comparison that fails by 0.0000000000000001. Pandas and NumPy build on exactly these types.

**How.** Learn each type's literal syntax, its quirks compared with C#/JS/TS, how to inspect it with `type()`, and how to convert safely.

## Integers

`int` represents whole numbers with **arbitrary precision**: there is no `Int32`/`Int64` distinction and no overflow.

```python
population = 8_100_000_000     # underscores are ignored: readability only
print(population * population)
print(type(population))
print(0b1010, 0o17, 0xFF)       # binary, octal and hexadecimal literals
```

```output
65610000000000000000
<class 'int'>
10 15 255
```

Integer arithmetic:

```python
print(7 + 2, 7 - 2, 7 * 2)
print(7 / 2)       # true division: ALWAYS returns a float
print(7 // 2)      # floor division: rounds DOWN to an integer
print(7 % 2)       # remainder (modulo)
print(2 ** 10)     # exponent
print(-7 // 2)     # floor, not truncation toward zero
```

```output
9 5 14
3.5
3
1
1024
-4
```

> [!COMPARE]
> - **C#:** `7 / 2` is `3` (integer division) when both operands are `int`, and `-7 / 2` is `-3` (truncation toward zero).
> - **JavaScript:** `7 / 2` is `3.5`; there is no integer division operator (use `Math.floor` or `Math.trunc`).
> - **Python:** `/` always gives a float; `//` floors toward negative infinity, so `-7 // 2 == -4`.

## Floating-point numbers

`float` is a 64-bit IEEE-754 double — the same representation as C#'s `double` and every JavaScript number. You get about 15–17 significant decimal digits, and the same rounding surprises:

```python
print(0.1 + 0.2)
print(0.1 + 0.2 == 0.3)
print(1e308 * 10)
print(2.5e-3)
```

```output
0.30000000000000004
False
inf
0.0025
```

**Why `0.1 + 0.2 != 0.3`:** floats are stored in binary. Just as 1/3 has no finite decimal representation (0.333…), 0.1 has no finite binary one. The stored value is the nearest representable binary fraction, and the tiny errors become visible after arithmetic. This is a property of the hardware format, not a Python bug.

### Comparing floats correctly

Never compare floats computed in different ways with `==`. Compare with a tolerance:

```python
import math

a = 0.1 + 0.2
print(math.isclose(a, 0.3))
print(abs(a - 0.3) < 1e-9)
print(round(a, 2) == 0.3)
```

```output
True
True
True
```

`math.isclose` uses a relative tolerance of `1e-09` by default. NumPy's equivalent, `np.isclose`, works element by element on arrays (Phase 6). In tests, `pytest.approx` does the same job.

### Money: use integers or Decimal

For currency, store whole pence or cents as integers, or use the `decimal` module, which does exact decimal arithmetic:

```python
from decimal import Decimal

print(Decimal("0.10") + Decimal("0.20"))

total = 0.0
for _ in range(10):
    total += 0.1          # ten separate float additions
print(total)

exact = Decimal("0")
for _ in range(10):
    exact += Decimal("0.1")
print(exact)
```

```output
0.30
0.9999999999999999
1.0
```

(Since Python 3.12, the built-in `sum()` uses a compensated algorithm for floats, so `sum([0.1] * 10)` returns `1.0`. A plain `+=` loop still accumulates the error, as above.)

Pass strings to `Decimal`. `Decimal(0.1)` copies the float's binary error. Data Science analytics usually accept float error. Accounting systems do not.

### Special float values: inf and nan

```python
import math

inf = float("inf")
nan = float("nan")
print(inf > 10**100, -inf < 0)
print(nan == nan)            # NaN is not equal to anything, even itself
print(math.isnan(nan))
print(nan + 1, inf - inf)
```

```output
True True
False
True
nan nan
```

> [!DS]
> **NaN ("not a number") is how NumPy and Pandas represent missing numeric data.** Because `nan == nan` is `False`, you can never find missing values with `==`. Use `math.isnan(x)`, `np.isnan(arr)` or `df["col"].isna()`. Also: Python's `1 / 0` raises `ZeroDivisionError`, but NumPy's `np.float64(1) / 0` returns `inf` with a warning — library numbers follow IEEE rules more strictly than plain Python.

### Rounding

`round()` uses **banker's rounding** (round half to even) — the IEEE default, which avoids a statistical upward bias when rounding many values:

```python
print(round(0.5), round(1.5), round(2.5), round(3.5))
print(round(2.675, 2))     # 2.675 is really 2.67499999... in binary
print(round(1234.5678, -2))
```

```output
0 2 2 4
2.67
1200.0
```

JavaScript's `Math.round(2.5)` is `3`; C#'s `Math.Round(2.5)` is `2` (banker's rounding by default, like Python). For presentation, format the number instead of rounding it: `f"{x:.2f}"`.

## Boolean values

`bool` has exactly two values, `True` and `False`, **capitalised**. `true` and `false` are `NameError`s.

```python
is_active = True
has_churned = False
print(type(is_active))
print(is_active and not has_churned)
print(10 > 3, 10 == 3)
```

```output
<class 'bool'>
True
True False
```

`bool` is a subclass of `int`: `True == 1` and `False == 0`. This is constantly used in Data Science to **count** and to compute **proportions**:

```python
converted = [True, False, True, True, False]
print(sum(converted))                    # number of True values
print(sum(converted) / len(converted))   # proportion = conversion rate
print(True + True, isinstance(True, int))
```

```output
3
0.6
2 True
```

The same trick works in Pandas: `(df["amount"] > 100).mean()` is the fraction of rows over 100.

The logical operators are **words**: `and`, `or`, `not` (not `&&`, `||`, `!`). They and "truthiness" are covered in the next chapter.

## Strings

`str` holds **immutable** sequences of Unicode code points. Single and double quotes are equivalent — pick one style (most projects use double quotes, which the Black and Ruff formatters enforce):

```python
a = 'single'
b = "double"
c = "It's easy"            # use the other quote type to avoid escaping
d = """Triple quotes
span several lines."""
print(a, b, c)
print(d)
print(len("café"), type(a))
```

```output
single double It's easy
Triple quotes
span several lines.
4 <class 'str'>
```

Key facts (the next-but-one chapter covers strings in depth):

- There is **no separate `char` type**: `"a"[0]` is a string of length 1. (C# has `char`; JavaScript also has only strings.)
- Strings are **immutable**: `s[0] = "X"` raises `TypeError`. Methods like `.upper()` return a *new* string.
- `+` concatenates strings, `*` repeats them: `"ab" * 3 == "ababab"`.
- `len()` counts Unicode code points, not bytes. `"café"` has 4 characters but 5 bytes in UTF-8.

```python
s = "data"
t = s.upper()
print(s, t)
print("-" * 20)
print("ab" + "cd", "py" in "python")
```

```output
data DATA
--------------------
abcd True
```

## None and NoneType

`None` is Python's single "no value" object, similar to `null` in C#, JavaScript and TypeScript. JavaScript also has `undefined`; Python has only `None`. Accessing an undefined *name* raises `NameError` instead.

Typical sources of `None`:

- a function with no `return` statement (or a bare `return`)
- an optional argument that was not supplied
- a lookup that found nothing: `{"a": 1}.get("b")`
- a deliberately empty placeholder: `best_model = None`

```python
def log(message):
    print("LOG:", message)        # no return statement

result = log("started")
print(result)
print(type(None))
print({"a": 1}.get("b"))
```

```output
LOG: started
None
<class 'NoneType'>
None
```

**Test for `None` with `is`**, not `==`. There is exactly one `None` object, so an identity check is both correct and immune to classes that override `==`:

```python
value = None
if value is None:
    print("missing")
if value is not None:
    print("present")
```

```output
missing
```

> [!DS]
> In Pandas, `None` in a numeric column becomes `NaN`, and in a text column it stays `None` but is still detected by `.isna()`. Real datasets also encode "missing" as `""`, `"N/A"`, `"null"`, `-999` or `0`. Part of every data-cleaning job is converting all of them to one representation.

## The type() function

`type(x)` returns the class of an object. `isinstance(x, T)` tests whether `x` is an instance of `T` **or a subclass of it**, and accepts a tuple of types. Prefer `isinstance` for checks:

```python
values = [42, 3.14, True, "42", None]
for v in values:
    print(repr(v), type(v).__name__, isinstance(v, (int, float)))
```

```output
42 int True
3.14 float True
True bool True
'42' str False
None NoneType False
```

Note that `isinstance(True, int)` is `True`, because `bool` is a subclass of `int`. If you need to exclude booleans, check `type(v) is int` or test `bool` first.

> [!COMPARE]
> `type(x)` ≈ C#'s `x.GetType()`; `isinstance(x, int)` ≈ C#'s `x is int` ≈ TypeScript's `typeof x === "number"` / `x instanceof Class`. In Python, `int`, `str` and friends are ordinary classes, so the same syntax works for built-in and user-defined types.

## Type conversion

Python converts between types only when you ask. The type names double as **constructor functions**:

```python
print(int("42"), float("3.5"), str(7), bool(1))
print(int(3.99), int(-3.99))      # truncates toward zero
print(float("1e3"), int("  12  "))  # surrounding whitespace is allowed
print(int("ff", 16), int("101", 2)) # parse other bases
print(str(3.0), str(None), str(True))
```

```output
42 3.5 7 True
3 -3
1000.0 12
255 5
3.0 None True
```

Conversions that fail raise `ValueError`:

```python
print(int("3.5"))
```

```output
Traceback (most recent call last):
  File "main.py", line 1, in <module>
    print(int("3.5"))
ValueError: invalid literal for int() with base 10: '3.5'
```

To parse `"3.5"` as an integer, go through float: `int(float("3.5"))` → `3`. To parse numbers with thousands separators, remove them first: `float("1,234.50".replace(",", ""))`.

### Converting to bool

`bool(x)` follows Python's **truthiness** rules: zero numbers, empty collections, empty strings and `None` are `False`; almost everything else is `True`. The classic trap:

```python
print(bool(""), bool("0"), bool("False"), bool(" "))
print(bool(0), bool(0.0), bool(None), bool([]))
```

```output
False True True True
False False False False
```

`bool("False")` is `True`, because it is a non-empty string! To parse text flags, compare the text explicitly:

```python
def parse_flag(text):
    return text.strip().lower() in {"true", "yes", "1", "y"}

print(parse_flag("False"), parse_flag(" YES "), parse_flag("1"))
```

```output
False True True
```

### Safe conversion of messy input

Real data often contains values that will not convert. A small helper that returns `None` instead of crashing (using `try`/`except`, covered fully in Phase 4):

```python
def to_float(text):
    try:
        return float(text)
    except (TypeError, ValueError):
        return None

raw = ["12.5", "N/A", "", "7", None, " 3.25 "]
print([to_float(x) for x in raw])
```

```output
[12.5, None, None, 7.0, None, 3.25]
```

(The `[... for x in raw]` syntax is a list comprehension — Phase 2.) Pandas does the same with `pd.to_numeric(series, errors="coerce")`, turning unparseable values into `NaN`.

## Examples

### Basic: a unit converter

```python
miles_text = "26.2"              # input always arrives as text
miles = float(miles_text)
km = miles * 1.609344
print(f"{miles} miles = {km:.2f} km")
print(type(miles_text).__name__, "->", type(miles).__name__)
```

```output
26.2 miles = 42.16 km
str -> float
```

### Intermediate: auditing a column's types

Before analysing a column from a CSV, check which types it really contains:

```python
column = [10, 12.5, "13", None, True, "n/a", 9]
counts = {}
for value in column:
    name = type(value).__name__
    counts[name] = counts.get(name, 0) + 1
print(counts)
```

```output
{'int': 2, 'float': 1, 'str': 2, 'NoneType': 1, 'bool': 1}
```

A numeric column containing strings, `None` and a boolean will make `sum()` fail or silently miscount. In Pandas this shows up as the column dtype `object`.

### Real-world Data Science: a conversion rate without float surprises

```python
import math

visitors = 3_000
purchases = 87
rate = purchases / visitors
print(rate)
print(f"Conversion rate: {rate:.2%}")
target = 0.029
print("meets target:", math.isclose(rate, target) or rate > target)
```

```output
0.029
Conversion rate: 2.90%
meets target: True
```

Compute with full precision, format only for display, and compare floats with a tolerance.

## Comparisons with other languages

| Concept | Python | C# | JavaScript | TypeScript |
| --- | --- | --- | --- | --- |
| Integer | `int` (unbounded) | `int`, `long` (fixed, can overflow) | `number` (float), `bigint` | `number`, `bigint` |
| Float | `float` (64-bit) | `double`, `float`, `decimal` | `number` | `number` |
| Exact decimal | `decimal.Decimal` | `decimal` | — (libraries) | — |
| Boolean | `True` / `False` | `true` / `false` | `true` / `false` | `boolean` |
| Text | `str` (immutable) | `string`, `char` | `string` | `string` |
| No value | `None` | `null` | `null`, `undefined` | `null`, `undefined` |
| Integer division | `7 // 2` | `7 / 2` (ints) | `Math.floor(7 / 2)` | same as JS |
| Parse int | `int("42")` (raises) | `int.Parse("42")` / `TryParse` | `parseInt("42")` (lenient: `parseInt("42px") === 42`) | same as JS |
| Type of a value | `type(x)`, `isinstance` | `x.GetType()`, `is` | `typeof`, `instanceof` | same + compile-time types |

Python's `int("42px")` raises `ValueError`. It never silently returns a partial result the way JavaScript's `parseInt` does.

## Common mistakes

1. **Comparing floats with `==`** after arithmetic. Use `math.isclose` or a tolerance.
2. **Expecting `/` to do integer division** (C# habit). Use `//`.
3. **`bool("False")`** being `True`. Parse text flags explicitly.
4. **Writing `true`, `false`, `null`** (JS/C#). Python uses `True`, `False`, `None`.
5. **Testing for missing values with `== None`** or `== float("nan")`. Use `is None` and `math.isnan` / `.isna()`.
6. **`int("3.5")`** raising `ValueError`. Use `int(float(s))` or `round(float(s))`.
7. **Using floats for money** in financial calculations. Use integer pence/cents or `Decimal`.
8. **Assuming `round()` always rounds half up.** It rounds half to even.

## Under the hood

- **int**: CPython stores integers as arrays of 30-bit "digits", so they can grow arbitrarily large. Small ints (−5 to 256) are cached singletons.
- **float**: a C `double`. `sys.float_info` describes it: `max` ≈ 1.8e308, `epsilon` ≈ 2.2e-16 (the gap between 1.0 and the next float).
- **bool**: `True` and `False` are the only two instances of `bool`, which subclasses `int`.
- **str**: since Python 3.3 (PEP 393), CPython stores each string in the most compact fixed-width encoding that fits its widest character — 1, 2 or 4 bytes per character — so indexing stays O(1).
- **None**: a singleton, which is why `is None` is correct and fast.

```python
import sys

print(sys.float_info.epsilon)
print(sys.getsizeof("a"), sys.getsizeof("é"), sys.getsizeof("😀"))
print((0.1).as_integer_ratio())
```

```output
2.220446049250313e-16
42 61 64
(3602879701896397, 36028797018963968)
```

The first number is the machine epsilon. The three sizes show that a one-character string costs a different number of bytes depending on the widest character it must store (the exact numbers vary between Python versions; these are from 3.12). `as_integer_ratio` shows the exact fraction actually stored for `0.1`: a 55-bit integer over 2⁵⁵. It is very close to 0.1, but not equal to it.

## Interview questions

1. **Why is `0.1 + 0.2 != 0.3`, and how do you compare floats?** Binary floating point cannot represent 0.1 exactly; the rounding errors add up. Compare with a tolerance: `math.isclose`, `np.isclose`, `pytest.approx`.
2. **What is the difference between `/` and `//`?** `/` is true division and always returns a float. `//` is floor division, rounding toward negative infinity (`-7 // 2 == -4`).
3. **Can Python integers overflow?** Plain `int`s cannot; they have arbitrary precision. NumPy fixed-width integers (`int32`, `int64`) can.
4. **How do you check for `None`, and why?** `x is None`. `None` is a singleton, so identity is exact, and `==` can be overridden by classes.
5. **Why is `nan == nan` False, and how do you detect NaN?** IEEE-754 defines NaN as unequal to everything. Use `math.isnan`, `np.isnan` or `pd.isna`.
6. **What is `bool("0")`?** `True`, because the string is not empty.
7. **Why can you `sum()` a list of booleans?** `bool` is a subclass of `int`, with `True == 1` and `False == 0`. The sum counts the `True` values, and the mean is the proportion.

## Summary

- `int` is unbounded; `/` returns a float, `//` floors, `%` is the remainder, `**` the power.
- `float` is a 64-bit double: expect tiny rounding errors, compare with tolerances, and use `Decimal` or integer pence for money. `nan != nan`.
- `bool` is `True`/`False` and subclasses `int`, so `sum(flags)` counts and `mean` gives a proportion.
- `str` is immutable Unicode text with no separate `char` type.
- `None` is the single "no value" object; test with `is None`.
- Use `type()` to inspect and `isinstance()` to check. Convert explicitly with `int()`, `float()`, `str()`, `bool()`, and handle `ValueError` for messy data.

**Next:** operators, equality versus identity, and truthiness.
