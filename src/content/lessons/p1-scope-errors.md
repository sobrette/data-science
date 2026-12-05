## What, why and how

**What.** This chapter covers three practical skills that save hours of debugging:

1. **Scope**: where a name is visible, and why Python's rules differ from the block scoping you know from C# and JavaScript's `let`/`const`.
2. **Syntax errors**: the mistakes newcomers make most often, what Python says about them, and how to fix them.
3. **Tracebacks**: how to read Python's error reports to find the real cause quickly.

**Why.** Engineers moving to Python lose most time on unfamiliar error messages and on bugs caused by scope assumptions (a variable that "should not exist" after a loop, or a function that cannot see an update). Error reports you can read quickly are the fastest path to fixing a bug.

**How.** Learn the scope rules with runnable examples, then go through a catalogue of real error messages, then practise reading multi-level tracebacks bottom-up.

## Variable scope

A **scope** is a region of code in which a name can be looked up. Python has four kinds, searched in this order (the **LEGB** rule):

| Scope | What it is |
| --- | --- |
| **L**ocal | Names assigned inside the current function |
| **E**nclosing | Names in any enclosing function (for nested functions) |
| **G**lobal | Names assigned at the top level of the module (file) |
| **B**uilt-in | Names Python provides: `print`, `len`, `int`, `ValueError`, … |

### No block scope

This is the biggest surprise for C# and modern JavaScript developers. **`if`, `for`, `while`, `with` and `try` blocks do not create scopes.** Only **functions** (and classes, modules and comprehensions) do. A name assigned inside a block is visible after it:

```python
if True:
    message = "created inside the if block"
print(message)

for i in range(3):
    square = i * i
print(i, square)          # both still exist after the loop
```

```output
created inside the if block
2 4
```

```text
// C#: compile error, 'message' does not exist in the current context
if (true) { var message = "x"; }
Console.WriteLine(message);

// JavaScript with let: ReferenceError. With var: works, like Python.
```

Python behaves like JavaScript's old `var`, but scoped to the *function* (or module). The trap: if the block does not run, the name is never created:

```python
values = []
for v in values:
    last = v
print(last)
```

```output
Traceback (most recent call last):
  File "main.py", line 4, in <module>
    print(last)
          ^^^^
NameError: name 'last' is not defined. Did you mean: 'list'?
```

(The "Did you mean" hint is Python guessing at a typo; here the real cause is that the loop body never ran.) Initialise names before a block if you use them afterwards: `last = None`.

### Functions create a local scope

Names assigned inside a function are **local** to it. They are created when the function is called and disappear when it returns:

```python
def compute():
    result = 42
    return result

compute()
print(result)
```

```output
Traceback (most recent call last):
  File "main.py", line 6, in <module>
    print(result)
          ^^^^^^
NameError: name 'result' is not defined
```

A function can **read** global names without doing anything special:

```python
TAX_RATE = 0.2

def with_tax(amount):
    return amount * (1 + TAX_RATE)     # reads the global

print(with_tax(100))
```

```output
120.0
```

### Assignment makes a name local — for the whole function

Python decides whether a name is local **at compile time**: if a function assigns to a name *anywhere* in its body, that name is local throughout the function, even on lines before the assignment. This produces one of Python's most confusing errors:

```python
counter = 0

def increment():
    counter = counter + 1     # assignment makes 'counter' local everywhere in increment()
    return counter

increment()
```

```output
Traceback (most recent call last):
  File "main.py", line 7, in <module>
    increment()
  File "main.py", line 4, in increment
    counter = counter + 1     # assignment makes 'counter' local everywhere in increment()
              ^^^^^^^
UnboundLocalError: cannot access local variable 'counter' where it is not associated with a value
```

The right-hand side reads the *local* `counter`, which has no value yet. Fixes, from best to worst:

```python
def increment(counter):        # 1. pass values in, return results out (best)
    return counter + 1

counter = 0
counter = increment(counter)
print(counter)
```

```output
1
```

```python
counter = 0

def increment():
    global counter             # 2. declare that you mean the module-level name
    counter += 1

increment()
increment()
print(counter)
```

```output
2
```

`global` works, but functions that change module-level state are hard to test and reason about, and should be rare. Phase 3 covers `nonlocal` (the same idea for enclosing functions) and closures.

> [!COMPARE]
> In C#, a method can assign to a class field without any keyword. In JavaScript, a function can assign to an outer `let` variable without any keyword. Python requires `global` or `nonlocal` because assignment *creates* names. Without a declaration, Python cannot know whether you want a new local or the outer variable, so it defaults to local.

### Mutating is not assigning

The rule is about **assignment** to the name. Calling a method that **mutates** a global object needs no declaration, because the name itself is not rebound:

```python
seen_ids = set()

def record(customer_id):
    seen_ids.add(customer_id)     # mutation: no 'global' needed

record("C1")
record("C2")
print(sorted(seen_ids))
```

```output
['C1', 'C2']
```

### Comprehensions have their own scope

List comprehensions (Phase 2) are the exception to "no block scope": their loop variable does not leak.

```python
x = "outer"
squares = [x * x for x in range(4)]
print(squares, x)
```

```output
[0, 1, 4, 9] outer
```

### Shadowing built-ins is a scope problem

Assigning a global named `list`, `sum` or `input` hides the built-in, because Global is searched before Built-in in LEGB. You met this in the variables chapter. Here is the scope explanation:

```python
import builtins

len = 5                           # global 'len' shadows the built-in
print(len)
del len                           # remove the global; the built-in is visible again
print(len("abc"), builtins.len is len)
```

```output
5
3 True
```

## Common Python syntax errors

A **syntax error** is detected by the parser *before any code runs* (recall Phase 0). The message points at the line, and often at the exact token, where parsing failed. Sometimes the real mistake is on the **previous** line, for example an unclosed bracket. Recent Python versions (3.10+) give much better messages than older ones, which is another reason to use a current version.

Here are the errors you will see most often, each produced by a real run.

### 1. Missing colon

```python
if 3 > 2
    print("yes")
```

```output
  File "main.py", line 1
    if 3 > 2
            ^
SyntaxError: expected ':'
```

### 2. Unclosed bracket or quote

```python
total = (1 + 2
print(total)
```

```output
  File "main.py", line 1
    total = (1 + 2
            ^
SyntaxError: '(' was never closed
```

```python
name = "Ada
```

```output
  File "main.py", line 1
    name = "Ada
           ^
SyntaxError: unterminated string literal (detected at line 1)
```

### 3. `=` instead of `==` in a condition

```python
x = 5
if x = 5:
    print("five")
```

```output
  File "main.py", line 2
    if x = 5:
       ^^^^^
SyntaxError: invalid syntax. Maybe you meant '==' or ':=' instead of '='?
```

### 4. Unexpected or missing indentation

```python
def f():
return 1
```

```output
  File "main.py", line 2
    return 1
    ^^^^^^
IndentationError: expected an indented block after function definition on line 1
```

```python
x = 1
    y = 2
```

```output
  File "main.py", line 2
    y = 2
IndentationError: unexpected indent
```

### 5. Unindent does not match

```python
for i in range(2):
        print(i)
    print("done")
```

```output
  File "main.py", line 3
    print("done")
                 ^
IndentationError: unindent does not match any outer indentation level
```

### 6. C#/JavaScript habits

```python
count = 0
count++
```

```output
  File "main.py", line 2
    count++
           ^
SyntaxError: invalid syntax
```

Other habits that cause syntax errors: `&&` and `||` instead of `and`/`or`; `else if` instead of `elif`; `//` comments (`//` is floor division in Python); braces for blocks; `let x = 1`; and `function f() {}`.

```python
if True && False:
    pass
```

```output
  File "main.py", line 1
    if True && False:
             ^
SyntaxError: invalid syntax
```

### 7. Using a keyword as a name

```python
class = "premium"
```

```output
  File "main.py", line 1
    class = "premium"
          ^
SyntaxError: invalid syntax
```

Use `class_` or a more descriptive name such as `customer_class`.

### 8. Missing comma between items

```python
cities = ["Leeds" "Hull", "York"]
print(cities)
```

```output
['LeedsHull', 'York']
```

This is **not** an error, which makes it worse: adjacent string literals are concatenated automatically. A missing comma silently merges two values. Formatters such as Black and Ruff, and linters, catch this. A missing comma between non-strings *is* an error:

```python
values = [1 2, 3]
```

```output
  File "main.py", line 1
    values = [1 2, 3]
              ^^^
SyntaxError: invalid syntax. Perhaps you forgot a comma?
```

### 9. Python 2 syntax

```python
print "hello"
```

```output
  File "main.py", line 1
    print "hello"
    ^^^^^^^^^^^^^
SyntaxError: Missing parentheses in call to 'print'. Did you mean print(...)?
```

### 10. Smart quotes pasted from documents

Copying code from Word, Slack or a web page can bring "curly" quotes or invisible non-breaking spaces:

```python
title = “Report”
```

```output
  File "main.py", line 1
    title = “Report”
            ^
SyntaxError: invalid character '“' (U+201C)
```

Retype the quotes, or use your editor's find-and-replace.

## Runtime errors you will meet constantly

Syntax errors stop the file before it starts. **Exceptions** happen while it runs. The most common ones in Data Science scripts:

| Exception | Typical cause | Example |
| --- | --- | --- |
| `NameError` | Typo, or a name used before assignment | `pritn(x)`, `totl` |
| `TypeError` | Wrong type for an operation, or wrong number of arguments | `"3" + 4`, `len(5)`, `f(1, 2)` for `def f(x)` |
| `ValueError` | Right type, unacceptable value | `int("abc")`, `math.sqrt(-1)` |
| `IndexError` | Sequence index out of range | `[1, 2][5]` |
| `KeyError` | Missing dictionary key (or DataFrame column!) | `row["amout"]` |
| `AttributeError` | Object has no such attribute or method | `[1, 2].push(3)`, `None.strip()` |
| `ZeroDivisionError` | Division by zero | `total / count` with `count == 0` |
| `ModuleNotFoundError` | Package not installed in this environment | `import seaborn` |
| `FileNotFoundError` | Wrong path, or wrong working directory | `open("data.csv")` |
| `UnboundLocalError` | Local name read before assignment | see the scope section above |

```python
row = {"amount": 12.5, "category": "Books"}
print(row["amout"])
```

```output
Traceback (most recent call last):
  File "main.py", line 2, in <module>
    print(row["amout"])
          ~~~^^^^^^^^^
KeyError: 'amout'
```

```python
result = None
print(result.strip())
```

```output
Traceback (most recent call last):
  File "main.py", line 2, in <module>
    print(result.strip())
          ^^^^^^^^^^^^
AttributeError: 'NoneType' object has no attribute 'strip'
```

> [!TIP]
> `'NoneType' object has no attribute ...` almost always means a function returned `None` when you expected a value. Common culprits: a function that is missing `return`, a `dict.get` that found nothing, or calling an in-place method such as `list.sort()` (which returns `None`) and using its "result".

## Reading Python tracebacks

A **traceback** is the report Python prints when an exception is not handled. It lists the chain of function calls that led to the error — "most recent call last".

### Anatomy

```python
def load_prices(raw):
    return [parse_price(p) for p in raw]

def parse_price(text):
    return float(text.replace("£", ""))

prices = load_prices(["£12.50", "£7.99", "N/A"])
```

```output
Traceback (most recent call last):
  File "main.py", line 7, in <module>
    prices = load_prices(["£12.50", "£7.99", "N/A"])
  File "main.py", line 2, in load_prices
    return [parse_price(p) for p in raw]
            ^^^^^^^^^^^^^^
  File "main.py", line 5, in parse_price
    return float(text.replace("£", ""))
           ^^^^^^^^^^^^^^^^^^^^^^^^^^^^
ValueError: could not convert string to float: 'N/A'
```

Reading it **from the bottom up**:

1. **Last line: exception type and message.** `ValueError: could not convert string to float: 'N/A'`. This alone often tells you the fix: the data contains `"N/A"`.
2. **The frame just above: where it happened.** `parse_price`, line 5, the `float(...)` call. The `^^^^` markers (3.11+) highlight the exact expression.
3. **Higher frames: how execution got there.** `<module>` (top-level code, line 7) called `load_prices`, which called `parse_price`. Walk up until you reach **your** code that passed the bad value. The fix often belongs there, not in the deepest frame.

> [!COMPARE]
> .NET stack traces list the **most recent call first** (`at Parser.ParsePrice() ... at Program.Main()`), and JavaScript stack traces do the same. Python prints the **most recent call last**, so the useful information is at the bottom. Train yourself to read Python tracebacks bottom-up.

### Tracebacks from libraries

When an error happens inside Pandas or NumPy, the traceback can be 30 frames long, most of them inside library files (`.../site-packages/pandas/...`). Do not read the library internals. Instead:

1. Read the **last line**: the exception and message.
2. Scroll **up** to the **last frame in your own file**: the line of your code that called the library.
3. Check what you passed in at that line (the column name? the dtype? the shape?).

```text
Traceback (most recent call last):
  File "/home/you/analysis.py", line 14, in <module>          <- YOUR code: start here
    monthly = df.groupby("month")["revnue"].sum()
  File ".../site-packages/pandas/core/groupby/generic.py", line 1951, in __getitem__
    return super().__getitem__(key)
  ...
  File ".../site-packages/pandas/core/base.py", line 244, in __getitem__
    raise KeyError(f"Column not found: {key}")
KeyError: 'Column not found: revnue'                          <- the message: a typo
```

### Chained exceptions

Sometimes you will see **two** tracebacks joined by a sentence:

- *"During handling of the above exception, another exception occurred"* — an error happened inside an `except` block.
- *"The above exception was the direct cause of the following exception"* — code deliberately wrapped one error in another (`raise NewError(...) from err`).

Read the **last** traceback first (it is what stopped your program), then the earlier one for the root cause. Phase 4 covers raising and chaining exceptions.

### A debugging routine

1. Read the last line. What type of error is it, and which value or name does the message mention?
2. Find the deepest frame in **your** code. Which line and which expression?
3. Reproduce the error with the smallest possible input (one row, one value).
4. Inspect the values just before the failing line: `print(repr(x), type(x))`, or a debugger breakpoint (Phase 4).
5. Fix the cause (bad data, wrong assumption), not just the symptom.
6. Search the exact error message, minus your variable names, if you are stuck.

## Examples

### Basic: initialise before conditional assignment

```python
def describe(n):
    label = "unknown"          # default, so the name always exists
    if n > 0:
        label = "positive"
    elif n < 0:
        label = "negative"
    return label

print(describe(3), describe(-1), describe(0))
```

```output
positive negative unknown
```

Without the default line, `describe(0)` would raise `UnboundLocalError`.

### Intermediate: accumulating state without globals

Instead of functions that update global counters, return new values:

```python
def update_stats(stats, amount):
    count, total = stats
    return count + 1, total + amount

stats = (0, 0.0)
for amount in [12.5, 7.25, 30.0]:
    stats = update_stats(stats, amount)
count, total = stats
print(count, total, round(total / count, 2))
```

```output
3 49.75 16.58
```

Functions that only depend on their inputs are easy to test, and safe to reuse in notebooks and pipelines.

### Real-world Data Science: diagnosing a parsing failure

A pipeline crashes with a `ValueError` deep inside a list of prices. Reproduce it with the smallest input, then make the function report *which* value failed:

```python
def parse_price(text):
    cleaned = text.replace("£", "").replace(",", "").strip()
    try:
        return float(cleaned)
    except ValueError:
        raise ValueError(f"cannot parse price {text!r}") from None

raw = ["£12.50", "£1,299.00", " £7.99 ", "N/A"]
parsed = []
for i, text in enumerate(raw):
    try:
        parsed.append(parse_price(text))
    except ValueError as err:
        print(f"row {i}: {err}")
print(parsed)
```

```output
row 3: cannot parse price 'N/A'
[12.5, 1299.0, 7.99]
```

The error message now names the bad value and the row number, so the next person to see it can act on it immediately.

## Comparisons with other languages

| Concept | Python | C# | JavaScript / TypeScript |
| --- | --- | --- | --- |
| Block scope | **none** (`if`/`for` do not create scopes) | yes | `let`/`const`: yes; `var`: function scope |
| Scope-creating constructs | function, class, module, comprehension | any `{ }` block | `{ }` blocks (`let`/`const`), functions |
| Assign to an outer variable | `global` / `nonlocal` required | just assign (fields) | just assign |
| Name used before assignment | `NameError` / `UnboundLocalError` at runtime | compile error | `ReferenceError` (TDZ) / `undefined` (`var`) |
| Syntax errors detected | when the file is parsed (before running) | at compile time | when the script is parsed |
| Stack-trace order | most recent call **last** | most recent call first | most recent call first |
| Missing key | `KeyError` | `KeyNotFoundException` | `undefined` (no error) |
| Missing attribute | `AttributeError` | compile error | `undefined` / `TypeError` when called |

## Common mistakes

1. **Assuming block scope**: expecting a loop variable not to exist after the loop, or reusing a name that "should" have been fresh.
2. **Using a name that is only assigned in a branch that did not run** → `NameError` / `UnboundLocalError`.
3. **Reading and assigning a global in a function** → `UnboundLocalError`. Pass values in and return them.
4. **Overusing `global`** to share state between functions.
5. **Reading tracebacks top-down** and getting lost in the first frames.
6. **Debugging the library frame** instead of your own line that called the library.
7. **Missing commas between strings** in a list (silent concatenation).
8. **Smart quotes and invisible characters** pasted from documents.
9. **Catching errors and hiding them** (`except: pass`) instead of reading the traceback.

## Under the hood

- **Compile-time scope analysis.** When CPython compiles a function, it builds a **symbol table** classifying each name as local, global, free (enclosing) or built-in. Locals are stored in a fixed-size array and accessed by index (`LOAD_FAST`); globals are looked up in the module's dict (`LOAD_GLOBAL`). That is why local variable access is faster, and why assigning anywhere in a function makes a name local everywhere in it.

```python
import dis

g = 1

def f():
    x = g
    return x

ops = [ins.opname for ins in dis.get_instructions(f)]
print([op for op in ops if op.startswith(("LOAD", "STORE"))])
```

```output
['LOAD_GLOBAL', 'STORE_FAST', 'LOAD_FAST']
```

- **Tracebacks are built from frame objects.** Each frame records the code object, the current line and the local variables. The `traceback` module can format them, and debuggers inspect them. `sys.exc_info()` and `err.__traceback__` give access inside an `except` block.
- **Enhanced error locations** (the `^^^^` markers) use column information stored in code objects since Python 3.11.
- **"Did you mean...?" suggestions** (3.10+) come from comparing the unknown name against names in scope:

```python
customer_count = 10
print(customer_cont)
```

```output
Traceback (most recent call last):
  File "main.py", line 2, in <module>
    print(customer_cont)
          ^^^^^^^^^^^^^
NameError: name 'customer_cont' is not defined. Did you mean: 'customer_count'?
```

## Interview questions

1. **Does Python have block scope?** No. `if`, `for`, `while`, `with` and `try` do not create scopes; functions, classes, modules and comprehensions do. Names assigned in a loop remain visible after it.
2. **What is the LEGB rule?** The name lookup order: Local, Enclosing, Global, Built-in.
3. **What causes `UnboundLocalError`?** Reading a name inside a function that also assigns to it (making it local) before the assignment has executed. Fix it by passing the value in, or with `global`/`nonlocal`.
4. **Why can a function call `my_list.append(x)` on a global list without `global`?** Mutation does not rebind the name; only assignment to the name requires a declaration.
5. **How do you read a Python traceback?** Bottom-up: the exception type and message, then the failing line, then upward through the call chain to the first frame in your own code.
6. **What does "'NoneType' object has no attribute" usually indicate?** A value you expected is `None`: a missing `return`, a failed lookup, or using the return value of an in-place method such as `list.sort()`.

## Summary

- Python scopes follow **LEGB**. Only functions, classes, modules and comprehensions create scopes; blocks do not.
- Assignment anywhere in a function makes the name local to the whole function. Use parameters and return values; `global`/`nonlocal` are rarely needed.
- Mutating a global object does not need `global`; rebinding the name does.
- Syntax errors are found when the file is parsed: missing colons, unclosed brackets, `=` vs `==`, indentation, and C#/JS habits.
- Read tracebacks **bottom-up**: the message, the failing line, then up to the first frame in your code.
- Make error messages name the bad value, so the cause is obvious from the last line.

**Phase 1 complete.** Next, Phase 2 introduces Python's collection types, starting with lists and tuples.
