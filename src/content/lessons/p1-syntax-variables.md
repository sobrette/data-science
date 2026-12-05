## What, why and how

**What.** This chapter covers the skeleton of every Python program:

- how statements are laid out
- how indentation defines blocks
- how to write comments and docstrings
- how to name things
- what a "variable" actually is in Python

**Why.** Two Python ideas differ deeply from C#, JavaScript and TypeScript. Getting them right now prevents a whole class of bugs later:

1. **Indentation is syntax.** Whitespace you would let a formatter fix in C# changes the meaning of a Python program.
2. **Variables are names, not boxes.** A Python variable is a label attached to an object, not a typed storage slot. This explains dynamic typing, aliasing, and why `b = a` followed by changing `a` sometimes changes `b`.

**How.** Read the rules below, run each example, and use the interactive diagram to watch names and objects.

## Python program structure

A Python source file (a **module**) is a sequence of **statements** executed from top to bottom. There is no required entry-point function and no class wrapper.

```python
"""Compute a simple order total.

This first string is the module docstring.
"""
import math                      # imports normally come first

TAX_RATE = 0.2                   # module-level constant (by convention)

def total_with_tax(net):         # function definitions
    return round(net * (1 + TAX_RATE), 2)

net_amount = 49.99               # top-level code runs when the file runs
print(total_with_tax(net_amount))
print(math.ceil(total_with_tax(net_amount)))
```

```output
59.99
60
```

Conventional order, from PEP 8 (the official style guide):

1. Module docstring
2. Imports: standard library, then third-party, then your own modules, with blank lines between the groups
3. Constants
4. Functions and classes
5. The code that runs, ideally inside `if __name__ == "__main__":`

### Statements and lines

- **One statement per line.** The newline ends the statement. No semicolons.
- **Long lines** continue automatically inside brackets `()`, `[]` and `{}`. This is the preferred way to wrap:

```python
total = (100
         + 250
         + 75)
colours = [
    "red",
    "green",   # a trailing comma is allowed and recommended
]
print(total, len(colours))
```

```output
425 2
```

- A backslash `\` at the end of a line also continues it, but PEP 8 prefers brackets.
- Semicolons can separate statements on one line (`a = 1; b = 2`), but this is considered poor style.

## Indentation and code blocks

A **block** is a group of statements that belong together: a function body, the body of an `if`, a loop body. In C#, JavaScript and TypeScript, braces define blocks and indentation is decoration. In Python, **a colon `:` followed by an indented block** defines it, and the indentation *is* the syntax.

```python
temperature = 31

if temperature > 30:
    print("Hot")
    print("Drink water")
print("Done")          # back at the left margin: outside the if block
```

```output
Hot
Drink water
Done
```

```text
// The same in C# / JavaScript:
if (temperature > 30) {
    Console.WriteLine("Hot");
    Console.WriteLine("Drink water");
}
Console.WriteLine("Done");
```

Rules:

- A line ending in `:` (`if`, `elif`, `else`, `for`, `while`, `def`, `class`, `with`, `try`, `except`, `finally`, `match`, `case`) **must** be followed by an indented block.
- Every statement in a block must have the **same** indentation.
- The block ends at the first line indented less.
- Use **4 spaces** per level (PEP 8). Never mix tabs and spaces. Python 3 refuses ambiguous mixes with `TabError`.
- An **empty** block is not allowed. Use `pass`, the do-nothing statement:

```python
def not_implemented_yet():
    pass

print(not_implemented_yet())
```

```output
None
```

(A function that ends without `return` returns `None`. More on that in Phase 3.)

### Indentation changes meaning

Moving one line by four spaces changes what the program does. There is no compiler warning, because both versions are valid:

```python
values = [3, 8, 12]
total = 0
for v in values:
    total += v
    print("running total:", total)    # inside the loop: runs 3 times

print("---")
total = 0
for v in values:
    total += v
print("final total:", total)          # outside the loop: runs once
```

```output
running total: 3
running total: 11
running total: 23
---
final total: 23
```

### Indentation errors

```python
def greet():
    print("hello")
      print("world")
```

```output
  File "main.py", line 3
    print("world")
IndentationError: unexpected indent
```

> [!TIP]
> Let your editor handle indentation. VS Code with the Python extension inserts 4 spaces when you press Tab and indents automatically after a colon. Turn on *Render Whitespace* if you suspect tabs.

## Comments and docstrings

**Comments** start with `#` and run to the end of the line. Python has no block-comment syntax like `/* ... */`; use consecutive `#` lines.

```python
# Convert pounds to kilograms.
# 1 lb is defined as exactly 0.45359237 kg.
pounds = 150
kilograms = pounds * 0.45359237   # inline comment: two spaces before the #
print(round(kilograms, 1))
```

```output
68.0
```

`round(x, 1)` returns a float, and a float always prints with at least one decimal digit, so the result is `68.0`, not `68`. `round(x)` with no second argument returns an `int`. Small details like this matter when you compare outputs in tests.

**Docstrings** are string literals placed as the **first statement** of a module, function or class. Unlike comments, they are kept at runtime and shown by `help()`, editors and documentation generators. They use triple quotes `"""..."""`, which may span several lines:

```python
def bmi(weight_kg, height_m):
    """Return the body mass index.

    BMI is weight divided by height squared.
    """
    return weight_kg / height_m ** 2

print(bmi.__doc__.splitlines()[0])
print(round(bmi(70, 1.75), 1))
```

```output
Return the body mass index.
22.9
```

> [!COMPARE]
> Docstrings play the role of C#'s `/// <summary>` XML comments and JavaScript/TypeScript's `/** JSDoc */` blocks. The difference: they are a real string attribute (`__doc__`) of the object at runtime.

A triple-quoted string that is *not* the first statement is just an unused expression. People sometimes use one as a multi-line comment, but `#` lines are the correct tool.

## Python naming conventions

Names (**identifiers**) may contain letters, digits and underscores, cannot start with a digit, and are **case-sensitive** (`total`, `Total` and `TOTAL` are three different names). Unicode letters are allowed (`café = 1` works), but stick to ASCII in shared code.

PEP 8 conventions — follow them, because every Python library and reviewer does:

| Kind | Convention | Example | C# / TS habit to unlearn |
| --- | --- | --- | --- |
| Variables, functions, methods | `snake_case` | `customer_count`, `load_data()` | `customerCount`, `LoadData()` |
| Constants | `UPPER_SNAKE_CASE` | `MAX_RETRIES = 3` | `const MaxRetries` |
| Classes | `PascalCase` | `class LinearModel:` | same |
| Modules / files | short `snake_case` | `data_cleaning.py` | `DataCleaning.cs` |
| "Internal" names | leading underscore | `_cache`, `_helper()` | `private` |
| Avoid clashing with a keyword | trailing underscore | `class_`, `type_` | `@class` |
| Special ("dunder") names | double underscores both sides | `__init__`, `__name__` | — |

Python has **no `private` keyword**. A leading underscore is a polite "internal, do not touch" signal that tools respect but the language does not enforce.

### Keywords you cannot use as names

```python
import keyword
print(len(keyword.kwlist))
print(keyword.kwlist[:10])
```

```output
35
['False', 'None', 'True', 'and', 'as', 'assert', 'async', 'await', 'break', 'class']
```

### Do not shadow built-ins

Built-in function names (`list`, `dict`, `str`, `sum`, `max`, `min`, `id`, `type`, `input`, `len`) are **not** keywords, so Python lets you reuse them — and then the built-in is hidden:

```python
sum = 10 + 5          # shadows the built-in sum()
print(sum)
print(sum([1, 2, 3]))
```

```output
15
Traceback (most recent call last):
  File "main.py", line 3, in <module>
    print(sum([1, 2, 3]))
TypeError: 'int' object is not callable
```

Data Science code is full of tempting names like `list`, `max`, `min`, `sum`, `type` and `id`. Use `values`, `max_price`, `total`, `kind` or `customer_id` instead.

## Variables and assignments

In C#, `int x = 5;` reserves a 4-byte box named `x` and puts 5 in it. **Python works differently.** `x = 5`:

1. Creates (or reuses) an **object** representing the integer 5, somewhere in memory. The object knows its own type.
2. Binds the **name** `x` to that object, in the current namespace (a dictionary of names → objects).

A variable is a **name tag**, and the object is the thing. Assignment never copies an object; it only attaches a name to it.

```python
a = [1, 2, 3]
b = a            # b is a second name for the SAME list object
b.append(4)
print(a)
print(a is b)    # 'is' tests whether two names refer to the same object
```

```output
[1, 2, 3, 4]
True
```

If you expected `a` to stay `[1, 2, 3]`, you were thinking of variables as boxes. Python has only one kind of variable: a reference. This is closest to how JavaScript and C# treat *objects* (reference types). The difference is that in Python **everything** is an object, including integers and strings.

Use the diagram to step through operations and watch names (left) point at objects (right):

```widget
object-references
```

### Rebinding is not mutation

Assigning to a name **rebinds** it to a different object; it never changes the object it used to refer to:

```python
x = 1000
y = x        # y and x name the same int object
x = x + 1    # creates a NEW int object 1001 and rebinds x
print(x, y)
```

```output
1001 1000
```

Integers are **immutable** (they cannot change), so this always behaves the way you expect. Lists are **mutable**, so `b.append(4)` above changed the single shared list. Phase 2 has a full chapter on this distinction.

### Assignment forms

```python
count = 0                       # simple assignment
count += 1                      # augmented assignment: count = count + 1
x = y = 0                       # chained: both names -> the same object
width, height = 1920, 1080      # multiple assignment (tuple unpacking)
width, height = height, width   # swap without a temporary variable
print(count, x, y, width, height)
```

```output
1 0 0 1080 1920
```

Python has no `++` or `--` operators (`count++` is a `SyntaxError`). Use `count += 1`.

### Declaring and deleting

- There is **no declaration statement**. A name exists from the moment it is first assigned. Using it before then raises `NameError`.
- `del name` removes a name from the namespace. If that was the last reference, the object can be freed.

```python
temp = "scratch"
del temp
print("temp" in dir())
```

```output
False
```

### Constants are a convention

`MAX_ROWS = 1000` is an ordinary variable. Nothing prevents reassigning it, but uppercase tells readers (and linters) not to. Python 3.8+ offers `typing.Final` for type checkers, which, like all type hints, is not enforced at runtime.

## Dynamic typing

**Dynamic typing** means types belong to **objects**, not names, and are checked when operations run. A name can be rebound to an object of any type:

```python
value = 42
print(type(value).__name__)
value = 4.2
print(type(value).__name__)
value = "forty-two"
print(type(value).__name__)
value = [4, 2]
print(type(value).__name__)
```

```output
int
float
str
list
```

> [!COMPARE]
> - **C#:** `var value = 42; value = "x";` does not compile. `var` infers a *fixed* static type. Only `dynamic` behaves like Python.
> - **TypeScript:** `let value = 42; value = "x";` is a compile error, but the emitted JavaScript would run.
> - **JavaScript:** behaves like Python here.
> - **Python:** allowed. Type *hints* (Phase 3) let you write `value: int = 42`, and a checker such as mypy or Pylance would flag a later string assignment, but the interpreter ignores hints.

Being *allowed* to rebind a name to a different type does not make it a good idea. In data code, a variable that is sometimes a number and sometimes a string is a bug waiting to happen. Keep each name's type consistent.

### Duck typing

Because types are checked at runtime, Python code usually cares about what an object **can do**, not what it **is**: "if it walks like a duck and quacks like a duck, it is a duck".

```python
def describe(collection):
    return f"{len(collection)} items"

print(describe([1, 2, 3]))        # list
print(describe("hello"))          # str
print(describe({"a": 1, "b": 2})) # dict
```

```output
3 items
5 items
2 items
```

`describe` works with anything that supports `len()`. In C# you would need an interface such as `ICollection`; in Python the requirement is implicit. TypeScript's structural typing is the closest familiar idea.

## Strong typing

Dynamic does **not** mean weak. Python performs **no implicit conversions between unrelated types**:

```python
age = 30
message = "Age: " + age
```

```output
Traceback (most recent call last):
  File "main.py", line 2, in <module>
    message = "Age: " + age
TypeError: can only concatenate str (not "int") to str
```

Fix by converting explicitly, or better, using an f-string:

```python
age = 30
print("Age: " + str(age))
print(f"Age: {age}")
print(int("42") + 8)
```

```output
Age: 30
Age: 30
50
```

The conversions Python *does* perform are between closely related numeric types: `int` + `float` gives a `float`, and `bool` behaves as the integers 0 and 1. That is numeric widening, not coercion between unrelated types.

```python
print(3 + 0.5)
print(True + True)
print(10 / 4)
```

```output
3.5
2
2.5
```

| | Static (checked before running) | Dynamic (checked while running) |
| --- | --- | --- |
| **Strong** (no silent conversion) | C#, Java, Rust | **Python**, Ruby |
| **Weak** (silent conversion) | C (partly) | JavaScript, PHP |

## Examples

### Basic: a tidy script

```python
"""Convert a temperature from Celsius to Fahrenheit."""

FREEZING_F = 32

def c_to_f(celsius):
    """Return the Fahrenheit equivalent of a Celsius temperature."""
    return celsius * 9 / 5 + FREEZING_F

for c in [-40, 0, 37, 100]:
    print(f"{c:>4} C = {c_to_f(c):>5.1f} F")
```

```output
 -40 C = -40.0 F
   0 C =  32.0 F
  37 C =  98.6 F
 100 C = 212.0 F
```

### Intermediate: the aliasing trap in a data pipeline

A common bug: you "save" the original data before cleaning it, but the save is just a second name for the same list.

```python
raw_prices = [10.0, -1.0, 12.5, 9.99]
original = raw_prices            # NOT a copy
for i in range(len(raw_prices)):
    if raw_prices[i] < 0:
        raw_prices[i] = 0.0      # mutates the one shared list
print(original)

raw_prices = [10.0, -1.0, 12.5, 9.99]
original = raw_prices.copy()     # a real (shallow) copy
raw_prices[1] = 0.0
print(original)
```

```output
[10.0, 0.0, 12.5, 9.99]
[10.0, -1.0, 12.5, 9.99]
```

The same trap exists in Pandas: `df2 = df` does not copy a DataFrame. You will meet `df.copy()` in Phase 7.

### Real-world Data Science: naming that communicates

Good variable names carry units and meaning, which matters when an analysis is reviewed months later:

```python
revenue_gbp = 125_000          # underscores make big numbers readable
customers_active = 2_500
arpu_gbp = revenue_gbp / customers_active   # average revenue per user
churn_rate_pct = 4.2

print(f"ARPU: £{arpu_gbp:.2f}")
print(f"Monthly churn: {churn_rate_pct}%")
```

```output
ARPU: £50.00
Monthly churn: 4.2%
```

`125_000` is the integer 125000. Underscores in numeric literals are ignored by Python and exist only for readability (C# and JavaScript allow the same).

## Comparisons with other languages

| Concept | Python | C# | JavaScript / TypeScript |
| --- | --- | --- | --- |
| Block delimiters | `:` + indentation | `{ }` | `{ }` |
| Statement terminator | newline | `;` | `;` (optional with ASI) |
| Declare a variable | just assign: `x = 1` | `int x = 1;` / `var x = 1;` | `let x = 1;` / `const x = 1;` |
| Constant | `MAX = 1` (convention) | `const int Max = 1;` | `const MAX = 1;` |
| Line comment | `# ...` | `// ...` | `// ...` |
| Block comment | consecutive `#` lines | `/* ... */` | `/* ... */` |
| Doc comment | `"""docstring"""` (runtime) | `/// <summary>` | `/** JSDoc */` |
| Naming | `snake_case` | `PascalCase` methods, `camelCase` locals | `camelCase` |
| Increment | `x += 1` | `x++` | `x++` |
| Private | `_name` (convention) | `private` | `#name` (JS) / `private` (TS) |
| Empty block | `pass` | `{ }` | `{ }` |
| Typing | dynamic + strong | static + strong | dynamic + weak (JS) / static, erased (TS) |

## Common mistakes

1. **Inconsistent indentation** after copy-pasting code from the web or mixing tabs and spaces → `IndentationError` or `TabError`.
2. **Forgetting the colon** after `if`, `for`, `def`… → `SyntaxError: expected ':'`.
3. **Using `x++`** or `let`/`var`/`const`. They do not exist in Python.
4. **Shadowing built-ins**: `list = [...]`, `sum = ...`, `max = ...`, `id = ...`.
5. **Assuming assignment copies**: `b = a` for lists, dicts and DataFrames creates an alias.
6. **Expecting automatic string conversion**: `"Total: " + 5` → `TypeError`.
7. **camelCase everywhere**. It works, but it marks code as non-idiomatic in reviews.
8. **Using a name before assigning it**, for example inside a branch that did not run → `NameError`.

## Under the hood

- **Namespaces are dictionaries.** Module-level names live in a dict you can inspect with `globals()`. Assignment is essentially `globals()["x"] = obj`.
- **Every object has an identity, a type and a value.** `id(obj)` returns the identity (in CPython, the memory address); `type(obj)` the type. Identity never changes during an object's lifetime.
- **Small integer cache.** CPython pre-creates the integers −5 to 256, so every `x = 7` refers to the same object. This is an optimisation detail; never rely on it. Compare numbers with `==`, not `is`.
- **Reference counts.** Each binding increases the object's reference count; rebinding or `del` decreases it. At zero, the object is freed.

```python
counter = 1
namespace = globals()
print(namespace["counter"])
namespace["counter"] = 99     # writing to the dict rebinds the name
print(counter)
```

```output
1
99
```

(Do not write code like this. It is here to show that a namespace really is a dictionary.)

## Interview questions

1. **Is Python statically or dynamically typed? Strongly or weakly?** Dynamically (types checked at runtime, belonging to objects) and strongly (no implicit conversion between unrelated types).
2. **What happens in memory when you write `b = a` where `a` is a list?** No copy is made: `b` becomes a second reference to the same list object, so mutations through either name are visible through both.
3. **How does Python define code blocks?** With a colon and consistent indentation. Indentation is part of the grammar.
4. **What is the difference between a comment and a docstring?** Comments are discarded by the parser. A docstring is a string literal stored as the `__doc__` attribute and used by `help()` and documentation tools.
5. **What is duck typing?** Using an object according to the operations it supports rather than its declared type.
6. **Why should you not name a variable `list`?** It shadows the built-in `list` type in that scope, causing confusing errors such as `'list' object is not callable`.

## Summary

- A file runs top to bottom. Statements end at newlines; long lines wrap inside brackets.
- A colon plus a consistently indented block (4 spaces) defines a block. Use `pass` for an empty one.
- `#` for comments; triple-quoted docstrings as the first statement document modules, functions and classes.
- `snake_case` for variables and functions, `PascalCase` for classes, `UPPER_CASE` for constants. Do not shadow built-ins.
- Variables are **names bound to objects**. Assignment never copies; it creates another reference.
- Python is **dynamically** typed (types live on objects, checked at runtime) and **strongly** typed (no implicit cross-type conversion).

**Next:** the core built-in types — `int`, `float`, `bool`, `str` and `None`.
