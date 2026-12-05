## What, why and how

**What.** A **function** is a named, reusable block of code that takes inputs (**parameters**), does work, and optionally **returns** a result. Python functions are defined with `def`.

**Why.** Functions are the main unit of organisation in Data Science code:

- `load_data()`
- `clean_prices()`
- `build_features()`
- `train_model()`
- `evaluate()`

Well-designed functions make notebooks short, pipelines testable and logic reusable. Python's argument system is also the key to reading library APIs. A call such as `pd.read_csv("f.csv", sep=";", usecols=["a"], parse_dates=["d"])` relies on keyword and default arguments, which C#-style positional thinking does not prepare you for.

**How.** Learn the syntax of `def` and `return`, then the ways arguments can be passed (positional, keyword, default, keyword-only, positional-only). Then study the single most famous Python pitfall: mutable default arguments.

## Defining functions with def

```python
def greet(name):
    """Return a greeting for name."""
    return f"Hello, {name}!"

message = greet("Ada")
print(message)
print(greet)                 # a function is an object too
```

```output
Hello, Ada!
<function greet at 0x...>
```

Anatomy:

| Part | Meaning |
| --- | --- |
| `def` | keyword that starts a function definition |
| `greet` | the function's name (`snake_case`) |
| `(name)` | the parameter list |
| `:` + indented block | the function body |
| `"""..."""` | optional docstring (first statement) |
| `return ...` | sends a value back to the caller |

There are no type declarations, no access modifiers (`public`, `static`) and no explicit return type. Type hints are optional (Phase 3, later chapter): `def greet(name: str) -> str:`.

> [!NOTE]
> The `<function greet at 0x...>` line contains a memory address that differs on every run, which is why it is abbreviated with `...` here.

### `def` is an executable statement

In C#, methods exist before the program runs. In Python, `def` is a statement that **runs** and creates a function object, binding it to the name. Two consequences:

1. A function must be defined (its `def` must have executed) **before** it is called.
2. You can define functions conditionally, inside other functions, or in loops. Usually you should not, but closures (later in this phase) rely on it.

```python
print(square(3))

def square(x):
    return x * x
```

```output
Traceback (most recent call last):
  File "main.py", line 1, in <module>
    print(square(3))
          ^^^^^^
NameError: name 'square' is not defined
```

Inside a function body, calling another function that is defined further down the file is fine. The lookup happens when the call *runs*, and by then the whole module has executed:

```python
def main():
    return helper() * 2      # helper is looked up when main() runs

def helper():
    return 21

print(main())
```

```output
42
```

## Function parameters and arguments

- A **parameter** is the name in the definition: `def area(width, height):`.
- An **argument** is the value supplied in the call: `area(3, 4)`.

When called, Python binds each parameter to its argument, exactly like assignments (`width = 3`, `height = 4`) in the function's new local scope. Arguments are passed by object reference ("call by sharing", Phase 2): the function gets references to the caller's objects, not copies.

```python
def area(width, height):
    return width * height

print(area(3, 4))
print(area(2.5, 2))
print(area("ab", 3))     # duck typing: works for anything supporting *
```

```output
12
5.0
ababab
```

Calling with the wrong number of arguments is a `TypeError`, raised at the call:

```python
def area(width, height):
    return width * height

area(3)
```

```output
Traceback (most recent call last):
  File "main.py", line 4, in <module>
    area(3)
TypeError: area() missing 1 required positional argument: 'height'
```

## Return values

`return` ends the function immediately and sends a value back. A function can have several `return` statements; the first one that executes wins:

```python
def sign(x):
    if x > 0:
        return "positive"
    if x < 0:
        return "negative"
    return "zero"

print([sign(v) for v in (5, -2, 0)])
```

```output
['positive', 'negative', 'zero']
```

### Returning several values

Return a tuple (with or without parentheses) and unpack it at the call site:

```python
def summarise(values):
    n = len(values)
    mean = sum(values) / n
    variance = sum((v - mean) ** 2 for v in values) / (n - 1)
    return n, mean, variance ** 0.5

count, avg, sd = summarise([4, 8, 15, 16, 23, 42])
print(count, round(avg, 2), round(sd, 2))
result = summarise([1, 2, 3])
print(result, type(result).__name__)
```

```output
6 18.0 13.49
(3, 2.0, 1.0) tuple
```

When a function returns more than three or four values, or the meaning of each position is unclear, return a dict, a `namedtuple` or a dataclass (Phase 5) instead, so the caller can access the values by name.

> [!COMPARE]
> C# returns multiple values with tuples (`(int, double) Summarise(...)`) or `out` parameters; JavaScript returns an object or array and destructures it. Python's tuple-return-and-unpack is the same idea with less ceremony. There are no `out` parameters.

## Functions returning None

A function that finishes without executing `return`, or executes a bare `return`, returns `None`:

```python
def log(message):
    print(f"[log] {message}")

def nothing():
    return

result = log("loading data")
print(result, nothing())
```

```output
[log] loading data
None None
```

This is why the in-place list methods (`sort`, `append`, `reverse`) "return" `None`: they do their work by mutating the object, and have nothing to return. Python's convention is:

- **Functions that mutate their argument return `None`**, signalling "I changed what you gave me".
- **Functions that return a new value do not mutate their inputs.**

```python
values = [3, 1, 2]
print(sorted(values), values)     # returns a new list; input unchanged
print(values.sort(), values)      # mutates; returns None
```

```output
[1, 2, 3] [3, 1, 2]
None [1, 2, 3]
```

A forgotten `return` is a common beginner bug: the function computes the right value and then throws it away.

```python
def add_tax(amount):
    total = amount * 1.2        # oops: no return

print(add_tax(100))
```

```output
None
```

## Positional arguments

**Positional arguments** are matched to parameters by **order**:

```python
def describe(name, age, city):
    return f"{name}, {age}, from {city}"

print(describe("Ada", 36, "London"))
print(describe("London", 36, "Ada"))       # valid, but wrong!
```

```output
Ada, 36, from London
London, 36, from Ada
```

Positional calls are concise but fragile: swapping two arguments of compatible types is not an error. That is why Python makes heavy use of keyword arguments.

## Keyword arguments

**Keyword arguments** name the parameter explicitly, so order does not matter:

```python
def describe(name, age, city):
    return f"{name}, {age}, from {city}"

print(describe(city="London", name="Ada", age=36))
print(describe("Ada", city="London", age=36))     # positional first, then keywords
```

```output
Ada, 36, from London
Ada, 36, from London
```

Rules:

- Positional arguments must come **before** keyword arguments in a call.
- Each parameter can be given only once.
- Misspelled keywords are errors, not silently ignored:

```python
def describe(name, age, city):
    return f"{name}, {age}, from {city}"

describe("Ada", 36, citi="London")
```

```output
Traceback (most recent call last):
  File "main.py", line 4, in <module>
    describe("Ada", 36, citi="London")
TypeError: describe() got an unexpected keyword argument 'citi'
```

> [!DS]
> Data libraries are designed around keyword arguments. You will rarely see `train_test_split(X, y, 0.2, 42)`; you will always see `train_test_split(X, y, test_size=0.2, random_state=42)`. Keywords document intent and survive library changes in parameter order. Use them for any argument whose meaning is not obvious from its position.

> [!COMPARE]
> C# has named arguments (`Describe(city: "London", name: "Ada", age: 36)`) with nearly identical rules. JavaScript has no named arguments; the convention is to pass a single options object and destructure it.

## Default arguments

A parameter can have a **default value**, used when the caller does not supply that argument. Parameters with defaults must come after those without:

```python
def price_with_tax(amount, rate=0.2, round_to=2):
    return round(amount * (1 + rate), round_to)

print(price_with_tax(100))                  # both defaults
print(price_with_tax(100, 0.05))            # override rate positionally
print(price_with_tax(100, round_to=0))      # skip rate, override round_to by keyword
```

```output
120.0
105.0
120.0
```

Defaults let a function grow new options without breaking existing callers, which is exactly how library APIs evolve. `pd.read_csv` has around 50 parameters, all with defaults, and you only name the few you need.

```python
def parse_date(text, fmt="%Y-%m-%d", errors="raise"):
    import datetime as dt
    try:
        return dt.datetime.strptime(text, fmt).date()
    except ValueError:
        if errors == "coerce":
            return None
        raise

print(parse_date("2024-03-15"))
print(parse_date("15/03/2024", fmt="%d/%m/%Y"))
print(parse_date("not a date", errors="coerce"))
```

```output
2024-03-15
2024-03-15
None
```

(This mimics the `errors="coerce"` option of `pd.to_datetime`. The bare `raise` re-raises the current exception; Phase 4 covers it.)

### Keyword-only arguments

Parameters after a bare `*` **must** be passed by keyword. Use this for options and flags, so that calls stay readable and the parameter order can change safely later:

```python
def export(df_name, *, fmt="csv", overwrite=False):
    return f"export {df_name} as {fmt} (overwrite={overwrite})"

print(export("sales", fmt="parquet", overwrite=True))
print(export("sales", "parquet"))
```

```output
export sales as parquet (overwrite=True)
Traceback (most recent call last):
  File "main.py", line 5, in <module>
    print(export("sales", "parquet"))
          ^^^^^^^^^^^^^^^^^^^^^^^^^^
TypeError: export() takes 1 positional argument but 2 were given
```

`export("sales", True)` would be unreadable ("true what?"); the `*` forces `overwrite=True`. scikit-learn uses this throughout: most estimator parameters are keyword-only.

### Positional-only arguments

Parameters before a `/` (Python 3.8+) **cannot** be passed by keyword. Library authors use this when parameter names are not meaningful, or to stay free to rename them. You will see it in signatures shown by `help()`:

```python
def clamp(value, low, high, /):
    return max(low, min(value, high))

print(clamp(15, 0, 10))
help(len)
```

```output
10
Help on built-in function len in module builtins:

len(obj, /)
    Return the number of items in a container.

```

The full parameter order is: positional-only, `/`, normal, `*` (or `*args`), keyword-only, `**kwargs`. The next chapter covers `*args` and `**kwargs`.

```text
def f(pos_only, /, standard, *, kw_only):
      └ only by position │      └ only by keyword
                         └ either way
```

## Mutable default argument pitfalls

This is the most famous Python gotcha, and it follows directly from two facts you already know:

1. **Default values are evaluated once**, when the `def` statement executes, not on every call.
2. Lists, dicts and sets are **mutable**.

So a mutable default is **one object shared by every call** that uses the default:

```python
def add_order(item, orders=[]):
    orders.append(item)
    return orders

print(add_order("pen"))
print(add_order("ink"))                 # surprise: still holding "pen"
print(add_order("pad", ["existing"]))   # a fresh list passed in: fine
print(add_order("cap"))                 # the shared default again
```

```output
['pen']
['pen', 'ink']
['existing', 'pad']
['pen', 'ink', 'cap']
```

You can see the shared object on the function itself:

```python
def add_order(item, orders=[]):
    orders.append(item)
    return orders

add_order("pen")
print(add_order.__defaults__)
```

```output
(['pen'],)
```

### The fix: use `None` as a sentinel

```python
def add_order(item, orders=None):
    if orders is None:
        orders = []            # a new list on every call
    orders.append(item)
    return orders

print(add_order("pen"))
print(add_order("ink"))
```

```output
['pen']
['ink']
```

The same applies to `{}`, `set()`, and any mutable object (including a DataFrame) used as a default. It also applies to **computed** defaults such as timestamps:

```python
import datetime as dt
import time

def stamp(event, at=dt.datetime.now()):      # evaluated ONCE, at definition time
    return at

first = stamp("a")
time.sleep(0.01)
print(first == stamp("b"))                   # always the same moment

def stamp_fixed(event, at=None):
    return at if at is not None else dt.datetime.now()

first = stamp_fixed("a")
time.sleep(0.01)
print(first == stamp_fixed("b"))
```

```output
True
False
```

> [!TIP]
> Linters catch this: Ruff rule **B006** (from flake8-bugbear) flags mutable defaults, and **B008** flags function calls in defaults. Enable them in your project.

Immutable defaults (`0`, `""`, `None`, `True`, tuples, `frozenset()`) are always safe.

## Examples

### Basic: a reusable unit converter

```python
def convert(value, factor, offset=0.0, *, decimals=1):
    """Convert value using a linear formula: value * factor + offset."""
    return round(value * factor + offset, decimals)

print(convert(100, 9 / 5, 32))                 # Celsius -> Fahrenheit
print(convert(26.2, 1.609344, decimals=2))     # miles -> km
```

```output
212.0
42.16
```

### Intermediate: validating arguments early

Raise a clear error when the inputs are wrong, instead of letting a confusing error happen deep inside:

```python
def percent_change(old, new, *, as_percent=True):
    if old == 0:
        raise ValueError("percent_change is undefined when old == 0")
    change = (new - old) / old
    return round(change * 100, 2) if as_percent else change

print(percent_change(80, 100))
print(percent_change(80, 100, as_percent=False))
print(percent_change(0, 5))
```

```output
25.0
0.25
Traceback (most recent call last):
  File "main.py", line 9, in <module>
    print(percent_change(0, 5))
          ^^^^^^^^^^^^^^^^^^^^
  File "main.py", line 3, in percent_change
    raise ValueError("percent_change is undefined when old == 0")
ValueError: percent_change is undefined when old == 0
```

### Real-world Data Science: a reusable cleaning function

A function with sensible defaults and keyword-only options that you can apply to many columns:

```python
def clean_numeric(values, *, missing_tokens=("", "n/a", "na", "null", "-"), strip_chars="£$,%", default=None):
    """Convert messy text values to floats.

    Values found in missing_tokens (case-insensitive) become `default`.
    Raises ValueError for any other unparseable value, naming it.
    """
    tokens = {t.lower() for t in missing_tokens}
    out = []
    for v in values:
        text = str(v).strip()
        if text.lower() in tokens:
            out.append(default)
            continue
        for ch in strip_chars:
            text = text.replace(ch, "")
        try:
            out.append(float(text))
        except ValueError:
            raise ValueError(f"unparseable value: {v!r}") from None
    return out

print(clean_numeric(["£1,200", " 35% ", "N/A", "", "7"]))
print(clean_numeric(["12", "-"], default=0.0))
```

```output
[1200.0, 35.0, None, None, 7.0]
[12.0, 0.0]
```

The tokens default is a **tuple**, not a list, so the default is immutable and safe. Each option has a descriptive keyword-only name, and the docstring states the behaviour, including when it raises.

## Comparisons with other languages

| Feature | Python | C# | JavaScript / TypeScript |
| --- | --- | --- | --- |
| Define | `def f(x):` | `int F(int x) { }` | `function f(x) {}` / `const f = (x) => ...` |
| Return type | optional hint `-> int` | required | TS: optional annotation |
| Default values | `def f(x, y=1)` (evaluated **once**) | `int y = 1` (compile-time constant) | `y = 1` (evaluated **each call**) |
| Named arguments | `f(y=2, x=1)` | `F(y: 2, x: 1)` | options-object convention |
| Keyword-only | `def f(*, flag)` | — | — |
| Positional-only | `def f(x, /)` | — (all positional unless named) | — |
| Multiple returns | `return a, b` | tuples / `out` | return an array/object |
| No return value | returns `None` | `void` | returns `undefined` |
| Overloading | **not supported** (last `def` wins); use defaults or `functools.singledispatch` | yes | TS: overload signatures |

Note the difference between JavaScript and Python defaults: JavaScript re-evaluates `function f(xs = [])` on every call, so the mutable default bug does not exist there. Do not carry that assumption into Python.

## Common mistakes

1. **Mutable default arguments** (`def f(x=[])`, `def f(d={})`). Use `None` and create the object inside.
2. **Computed defaults** such as `dt.datetime.now()` evaluated once at definition time.
3. **Forgetting `return`**, which makes the function return `None`.
4. **Using the result of an in-place method** (`x = xs.sort()`).
5. **Calling a function before its `def` has executed** at module level.
6. **Swapping positional arguments** of similar types. Use keywords.
7. **Positional arguments after keyword arguments** in a call → `SyntaxError`.
8. **Defining two functions with the same name**, expecting overloading. The second silently replaces the first.
9. **Functions that do too much.** Aim for one job per function, named with a verb (`load_`, `clean_`, `compute_`).

## Under the hood

- `def` compiles the body into a **code object** at compile time and creates a **function object** at runtime, combining the code object, the global namespace, the defaults tuple (`__defaults__`), keyword-only defaults (`__kwdefaults__`) and any closure cells.
- Calling a function creates a **frame** with an array of local variables. Arguments are bound into those slots according to the signature rules, which is where "missing argument" and "unexpected keyword" `TypeError`s come from.
- Defaults are stored on the function object, which is why mutating one persists between calls.
- `inspect.signature` exposes the full parameter structure. It is how IDEs, Jupyter's Shift+Tab and FastAPI read your functions:

```python
import inspect

def export(df_name, /, path, *, fmt="csv", overwrite=False):
    pass

sig = inspect.signature(export)
print(sig)
for name, p in sig.parameters.items():
    print(f"{name:<10}{p.kind.name:<22}{p.default!r}")
```

```output
(df_name, /, path, *, fmt='csv', overwrite=False)
df_name   POSITIONAL_ONLY       <class 'inspect._empty'>
path      POSITIONAL_OR_KEYWORD <class 'inspect._empty'>
fmt       KEYWORD_ONLY          'csv'
overwrite KEYWORD_ONLY          False
```

## Interview questions

1. **What is the difference between a parameter and an argument?** A parameter is the name in the function definition; an argument is the value passed in the call.
2. **What does a function return if it has no `return` statement?** `None`.
3. **Explain the mutable default argument problem and its fix.** Defaults are evaluated once, at definition time, so a mutable default is shared across calls and accumulates changes. Use `None` as the default and create the object inside the function.
4. **What do `*` and `/` mean in a function signature?** Parameters after a bare `*` are keyword-only; parameters before `/` are positional-only.
5. **Why do data libraries use keyword arguments so much?** Calls become self-documenting, parameters can be added or reordered without breaking callers, and long option lists stay manageable with defaults.
6. **Does Python support function overloading?** Not by signature; a later `def` with the same name replaces the earlier one. Use default and keyword arguments, `*args`, or `functools.singledispatch` for type-based dispatch.

## Summary

- `def name(params):` creates a function object at runtime. Define it before you call it at module level.
- `return` sends back a value (or a tuple of values to unpack); with no `return`, the result is `None`. Mutating functions conventionally return `None`.
- Arguments can be positional (by order) or keyword (by name); positional ones come first in a call.
- Defaults make parameters optional. Use `*` for keyword-only options and `/` for positional-only parameters.
- Default values are evaluated **once**. Never use a mutable (or time-dependent) default; use `None` and create the value inside.

**Next:** `*args`, `**kwargs`, lambdas and higher-order functions.
