## What is Python?

Python is a general-purpose, high-level programming language created by Guido van Rossum and first released in 1991. "High-level" means you describe *what* you want in terms close to the problem (lists, dictionaries, strings) rather than *how* the machine should do it (pointers, registers, memory allocation).

As a software engineer you already know at least one of C#, JavaScript or TypeScript, so the most useful way to place Python is by comparison:

| Property | Python | C# | JavaScript | TypeScript |
| --- | --- | --- | --- | --- |
| Typing | Dynamic, **strong** | Static, strong | Dynamic, weak | Static (erased at runtime), weak at runtime |
| Type checks happen | At runtime | At compile time | At runtime | At compile time (then it is JS) |
| Blocks are marked by | Indentation | `{ }` | `{ }` | `{ }` |
| Typical runtime | CPython interpreter | .NET CLR with JIT | V8 / SpiderMonkey with JIT | Same as JS |
| Integers | Arbitrary precision | 32/64-bit, overflow | 64-bit floats (+ BigInt) | Same as JS |
| Main DS libraries | NumPy, Pandas, scikit-learn | ML.NET | TensorFlow.js | Same as JS |

Here is the classic first program in each language:

```python
print("Hello, Data Science!")
```

```output
Hello, Data Science!
```

```text
// C#            Console.WriteLine("Hello, Data Science!");
// JavaScript    console.log("Hello, Data Science!");
// TypeScript    console.log("Hello, Data Science!");
```

Notice what is **missing** from the Python version: no `class Program`, no `static void Main`, no semicolon, no import of a console module. A Python file is executed from top to bottom; any statement at the top level simply runs.

> [!COMPARE]
> In C#, the entry point is a `Main` method (or top-level statements since C# 9, which the compiler wraps in a hidden `Main`). In Python there is no compiler-generated wrapper: the interpreter literally executes the file line by line, starting at line 1.

### Python 2 versus Python 3

You will still find old tutorials written for Python 2 (`print "hello"` without parentheses). Python 2 reached end of life on 1 January 2020. Everything in this course is Python 3 (3.12 or newer is recommended). If you see `print` without parentheses, the material is out of date.

## Why Python is widely used in Data Science

Python is not the fastest language, nor the most type-safe. It became the default language of Data Science for a combination of reasons:

1. **Readable syntax for non-programmers.** Statisticians, scientists and analysts can read and write it after days, not months. Data Science teams mix backgrounds, so a shared readable language matters.
2. **A thin layer over fast compiled code.** NumPy, Pandas, scikit-learn, PyTorch and TensorFlow do their heavy lifting in C, C++, Fortran or CUDA. Python orchestrates; compiled code computes. You get the productivity of a scripting language with most of the speed of a systems language — *as long as you use the libraries correctly*.
3. **The ecosystem.** Data loading (Pandas, PyArrow), maths (NumPy, SciPy), statistics (statsmodels), machine learning (scikit-learn, XGBoost, LightGBM), deep learning (PyTorch), visualisation (Matplotlib, Seaborn, Plotly), notebooks (Jupyter) and deployment (FastAPI) are all mature and free.
4. **Interactive exploration.** Data work is exploratory: load, look, plot, adjust, repeat. Python's interactive shell and Jupyter notebooks fit that loop better than an edit–compile–run cycle.
5. **Network effects.** Research papers ship Python code, Stack Overflow answers are in Python, and job descriptions ask for Python. Once a community standardises, it stays.

> [!DS]
> In practice a data scientist's Python code is mostly *glue*: read a file, call a Pandas function that runs in C, call a scikit-learn model that runs in C/Cython, plot the result. Writing slow pure-Python loops over millions of rows is the most common performance mistake engineers make when they move to Data Science — you will learn the vectorised alternative in Phase 6.

### Where Python is a weaker choice

Knowing the limits is part of professional judgement:

- **CPU-bound pure-Python loops** are typically 10–100× slower than equivalent C#.
- **Mobile and browser front ends** are not Python's home (this app runs Python in your browser via WebAssembly, which is possible but heavier than JavaScript).
- **Large codebases without type hints** become hard to refactor. Phase 3 introduces type hints and tools like mypy that recover much of the safety you are used to from C# and TypeScript.

## Python versus C#, JavaScript and TypeScript

The differences that will trip you up most often in your first weeks are behavioural, not syntactic.

### Typing: dynamic and strong

Python is **dynamically typed**: variables do not have types, *objects* do. A name can refer to an integer now and a string later.

```python
x = 42
print(type(x))
x = "forty-two"
print(type(x))
```

```output
<class 'int'>
<class 'str'>
```

Python is also **strongly typed**: it refuses to silently convert between unrelated types. JavaScript is dynamically *and weakly* typed, which is why `"3" + 4` is `"34"` in JavaScript. Python raises an error instead:

```python
print("3" + 4)
```

```output
Traceback (most recent call last):
  File "main.py", line 1, in <module>
    print("3" + 4)
TypeError: can only concatenate str (not "int") to str
```

> [!COMPARE]
> - **JavaScript:** `"3" + 4 === "34"` and `"3" * 4 === 12` (coercion).
> - **TypeScript:** `"3" + 4` compiles (the result type is `string`) — TS does not stop this either.
> - **C#:** `"3" + 4` is `"34"` because `+` with a string calls `ToString()` on the other operand.
> - **Python:** `TypeError`. You must convert explicitly: `"3" + str(4)` or `int("3") + 4`.

### Integers never overflow

```python
print(2 ** 100)
```

```output
1267650600228229401496703205376
```

In C# `int` would overflow (or throw in a `checked` context) and in JavaScript you would get `1.2676506002282294e+30` because all numbers are 64-bit floats. Python integers grow as large as memory allows.

### Indentation is syntax

Python uses indentation, not braces, to define blocks. This is covered in depth in Phase 1, but you should know now that the following is a syntax error, not a style issue:

```python
if True:
print("indented?")
```

```output
  File "main.py", line 2
    print("indented?")
    ^
IndentationError: expected an indented block after 'if' statement on line 1
```

### Everything is an object

In C#, `int` is a value type and `string` is a reference type. In Python *every* value — integers, functions, classes, modules — is an object on the heap with a type and an identity. Variables are names that refer to objects. This model explains many surprises later (Phase 2, "Mutability and references").

## Compiled versus interpreted languages

"Compiled" and "interpreted" describe *implementations*, not languages, and most modern runtimes are a mix. It is more useful to ask: **when** is code translated, **into what**, and **who** executes it?

| Runtime | Translation step | Executed by |
| --- | --- | --- |
| C / C++ / Rust | Ahead-of-time to native machine code | The CPU directly |
| C# (.NET) | `csc`/Roslyn compiles to IL at build time; JIT compiles IL to machine code at runtime | CPU, after JIT |
| JavaScript (V8) | Parsed to bytecode at load time; hot functions JIT-compiled to machine code | Ignition interpreter, then TurboFan machine code |
| TypeScript | `tsc` *transpiles* to JavaScript, types are erased | Whatever runs the JS |
| Python (CPython) | Compiled to **bytecode** when the file is run/imported | CPython's bytecode **interpreter** loop |

So CPython *is* a compiler — it compiles your source to bytecode — and it is also an interpreter, because a loop written in C reads the bytecode instructions one at a time and executes them. Standard CPython has traditionally had **no JIT**, which is the main reason pure-Python loops are slower than C# or JavaScript loops. (CPython 3.13 added an experimental JIT that is off by default; do not rely on it for performance.)

> [!NOTE]
> There is no separate build step in Python. You never run "the compiler" yourself; `python script.py` compiles and runs in one go. Errors that a C# compiler would catch at build time — a misspelled variable, calling a method that does not exist — appear in Python only when that line actually executes.

### Consequences for you

- **Fast feedback**: change a line and rerun immediately; ideal for exploration.
- **Late errors**: a typo inside an `if` branch that rarely executes can survive for months. Tests (Phase 4) and type checkers (Phase 3) compensate.
- **Slow loops**: an interpreter dispatching each bytecode costs tens of nanoseconds per operation. This is why Data Science code pushes loops down into NumPy.

## How Python executes code

When you run `python hello.py`, CPython goes through these stages:

1. **Read** the source file as text (UTF-8 by default).
2. **Tokenise** it into tokens: names, numbers, operators, `INDENT`/`DEDENT` markers.
3. **Parse** the tokens into an **abstract syntax tree (AST)**. Syntax and indentation errors are raised here — before *any* of your code runs.
4. **Compile** the AST into a **code object** containing **bytecode**: compact instructions for CPython's virtual machine.
5. **Execute** the bytecode in the **evaluation loop** (`ceval.c`), a large C `switch`/dispatch over instruction opcodes, operating on a stack of values.

You can see step 3 fail before step 5 begins. In this file the first line never prints, because the file cannot be parsed:

```python
print("this line is valid")
print("this one is not"
```

```output
  File "main.py", line 2
    print("this one is not"
         ^
SyntaxError: '(' was never closed
```

Contrast with a *runtime* error, where earlier lines do run:

```python
print("step 1 runs")
print(undefined_name)
print("step 3 never runs")
```

```output
step 1 runs
Traceback (most recent call last):
  File "main.py", line 2, in <module>
    print(undefined_name)
NameError: name 'undefined_name' is not defined
```

> [!TIP]
> Read Python tracebacks **from the bottom up**. The last line is the exception type and message; the lines above show where it happened, with the most recent call last (the opposite of a .NET stack trace, which lists the most recent call first).

### Seeing the bytecode

The standard-library module `dis` (disassembler) shows the bytecode for a function. You do not need to understand every instruction; the point is to see that your code becomes a sequence of simple stack operations.

```python
import dis

def add(a, b):
    return a + b

dis.dis(add)
```

```output
  3           0 RESUME                   0

  4           2 LOAD_FAST                0 (a)
              4 LOAD_FAST                1 (b)
              6 BINARY_OP                0 (+)
             10 RETURN_VALUE
```

The exact output differs between Python versions (this is Python 3.12; 3.13 prints a slightly different layout). Read it as: push `a`, push `b`, apply `+` to the top two stack items, return the result.

`BINARY_OP (+)` does not know the types of `a` and `b` in advance. At runtime it looks at the type of `a`, finds its addition implementation (`int.__add__`, `str.__add__`, …) and calls it. This *dynamic dispatch on every operation* is the price of dynamic typing — and the reason `add(2, 3)` and `add("a", "b")` both work.

```python
def add(a, b):
    return a + b

print(add(2, 3))
print(add("data", "science"))
print(add([1, 2], [3]))
```

```output
5
datascience
[1, 2, 3]
```

> [!COMPARE]
> A TypeScript `function add(a: number, b: number)` would refuse the string call at compile time. Python's equivalent of that safety is a *type hint* plus a checker (`def add(a: int, b: int) -> int`) — optional, and not enforced when the code runs.

### `__pycache__` and .pyc files

When you **import** a module, CPython saves its bytecode to a `__pycache__/module.cpython-312.pyc` file so the next import can skip tokenising, parsing and compiling. The script you run directly is not cached. You can delete `__pycache__` folders at any time; they are regenerated. Add `__pycache__/` to `.gitignore`.

## Introduction to CPython

"Python" is a language specification. **CPython** is its reference implementation, written in C and maintained by the Python core developers at python.org. When people say "Python" they nearly always mean CPython; `python.org` downloads, Homebrew's `python`, and the Microsoft Store version are all CPython.

Other implementations exist:

| Implementation | What it is | When you would meet it |
| --- | --- | --- |
| **CPython** | Reference interpreter in C | Almost always |
| **PyPy** | Python with a tracing JIT | Pure-Python CPU-bound code; patchy support for C-extension libraries |
| **Pyodide** | CPython compiled to WebAssembly | Python in the browser — this app's playground |
| **Jython / IronPython** | Python on the JVM / .NET | Rare today; IronPython lags behind Python 3 |
| **MicroPython** | Small Python for microcontrollers | Hardware projects |

Why CPython matters for Data Science: NumPy, Pandas, SciPy and scikit-learn are **C extensions** compiled against CPython's C API. That is why they "just work" on CPython and why alternatives struggle to run them.

### Memory management in one paragraph

CPython manages memory with **reference counting**: every object stores how many references point at it, and when the count drops to zero the object is freed immediately. A supplementary **cycle collector** (the `gc` module) periodically finds groups of objects that reference each other but are unreachable. Compare .NET and V8, which use tracing generational garbage collectors and no reference counts. You almost never manage memory manually in Python; the practical consequence is that large objects are freed as soon as the last name referring to them is deleted or rebound.

```python
import sys

data = [1, 2, 3]
alias = data
# getrefcount reports one extra reference: its own argument
print(sys.getrefcount(data))
```

```output
3
```

### The GIL

The **Global Interpreter Lock** means that, in a standard CPython build, only one thread executes Python bytecode at a time. Two consequences for Data Science:

- Threads do not speed up CPU-bound *pure Python* code. Use processes (`multiprocessing`, `concurrent.futures.ProcessPoolExecutor`) or vectorised libraries instead.
- NumPy, Pandas and most numerical libraries **release the GIL** inside their C loops, so heavy array work can use multiple cores, and I/O-bound threads (downloading files, querying APIs) work fine.

Python 3.13 introduced an optional "free-threaded" build without the GIL. It is experimental; assume the GIL exists in anything you deploy today.

## Examples

### Basic: Python as a calculator

```python
price = 19.99
quantity = 3
total = price * quantity
print("Total:", round(total, 2))
```

```output
Total: 59.97
```

No declarations, no types, no semicolons. `print` accepts several arguments and separates them with a space.

### Intermediate: why loops are slow and libraries are fast

The following computes the sum of squares of the numbers 0 to 999,999 in two ways. Both produce the same number:

```python
import numpy as np

n = 1_000_000
loop_total = 0
for i in range(n):
    loop_total += i * i

numpy_total = int((np.arange(n, dtype=np.int64) ** 2).sum())
print(loop_total)
print(loop_total == numpy_total)
```

```output
333332833333500000
True
```

Timing them (with the `time` module) on a typical laptop gives numbers like:

```text
pure Python loop: 0.071 s
NumPy:            0.004 s   (~18x faster)
```

The loop executes about a million rounds of bytecode dispatch, each with dynamic type checks and integer object allocation. NumPy runs one C loop over a contiguous block of 64-bit integers. You will measure this yourself in Phase 6.

### Real-world Data Science: one line of orchestration

A data scientist's typical first command on a new dataset. Each line is Python "glue" calling compiled code:

```python
import pandas as pd

df = pd.read_csv("transactions.csv")
print(df.shape)
print(df["amount"].mean().round(2))
```

```output
(201, 6)
92.19
```

`transactions.csv` is one of the synthetic datasets built into this app's playground. `read_csv` parses the file in C; `.mean()` computes in C (skipping missing values). Python just names the steps.

> [!NOTE]
> Click **Try in playground** on any code block in this course to run it in your browser. The playground runs real CPython (via Pyodide, CPython compiled to WebAssembly), so the output you see is genuine — the first run downloads the runtime, which takes a few seconds.

## Comparisons with other languages

| Concept | Python | C# | JavaScript / TypeScript |
| --- | --- | --- | --- |
| Run a program | `python app.py` | `dotnet run` (build + run) | `node app.js` / `tsc && node` or `tsx app.ts` |
| Interactive shell | `python` (REPL), Jupyter | `dotnet fsi` (F#), C# Interactive | `node` REPL, browser console |
| Package manager | `pip` (PyPI) | NuGet | npm |
| Isolated dependencies | virtual environment (`venv`) | per-project `.csproj` | per-project `node_modules` |
| Entry point | Top of the file | `Main` / top-level statements | Top of the file |
| Errors found before running | Syntax/indentation only | Syntax, types, names | JS: syntax only. TS: types too |
| Concurrency model | GIL; processes or async for parallelism | Threads, `async`/`await` | Single-threaded event loop, workers |

## Common mistakes

1. **Assuming Python behaves like JavaScript with coercion.** `"5" + 1` is a `TypeError`. Input from files and users arrives as strings; convert explicitly.
2. **Expecting the compiler to catch typos.** It will not. Run your code, write tests, and use an editor with a linter (Pylance in VS Code, Ruff).
3. **Writing Java/C#-style Python.** Wrapping everything in classes, writing getters and setters, and using index-based `for` loops. Idiomatic Python is flatter and uses built-in iteration — you will learn the idioms phase by phase.
4. **Looping over rows of data in pure Python.** Fine for 1,000 rows; painful for 10 million. Prefer vectorised NumPy/Pandas operations.
5. **Following Python 2 tutorials.** If `print` has no parentheses or you see `xrange`, `raw_input` or `unicode`, the material is outdated.
6. **Treating threads as a speed-up for CPU-bound Python.** The GIL prevents it; use processes or vectorised libraries.

## Under the hood

- **Code objects** hold bytecode (`co_code`), constants (`co_consts`), variable names (`co_varnames`) and line tables. Every function has one at `func.__code__`.
- **Frames** represent running calls: local variables, the value stack and the instruction pointer. Tracebacks are a printout of the frame chain.
- **Specialising adaptive interpreter (3.11+)**: CPython rewrites hot generic instructions into type-specialised versions (for example `BINARY_OP` becomes an int-specific add when it keeps seeing ints). This made Python 3.11 about 25% faster than 3.10 on average without changing semantics.
- **Objects in C**: every object starts with a reference count and a pointer to its type. An `int` object is about 28 bytes, compared with 4 or 8 bytes for a C# `int` — another reason NumPy stores raw numbers in contiguous arrays instead of Python objects.

```python
import sys

print(sys.getsizeof(1))
print(sys.getsizeof(2 ** 100))
print(sys.version_info >= (3, 8))
```

```output
28
40
True
```

## Interview questions

1. **Is Python compiled or interpreted?**
   Both. CPython compiles source code to bytecode, then interprets the bytecode in a virtual machine loop. There is no ahead-of-time native compilation and, in standard builds, no JIT.
2. **What is the difference between dynamic and strong typing? Give an example.**
   Dynamic: types are checked at runtime and belong to objects, not variables. Strong: no implicit conversion between unrelated types. `"3" + 4` raises `TypeError` in Python but evaluates to `"34"` in JavaScript.
3. **Why is Python popular for Data Science even though it is slow?**
   Heavy computation runs in compiled libraries (NumPy, Pandas, scikit-learn, PyTorch); Python orchestrates. Its readability, interactive workflow and ecosystem outweigh raw loop speed.
4. **What is the GIL and when does it matter?**
   A lock that lets only one thread execute Python bytecode at a time in standard CPython. It limits CPU-bound multi-threading in pure Python; it does not affect I/O-bound threads or libraries that release it.
5. **What is CPython, and what is Pyodide?**
   CPython is the reference implementation in C. Pyodide is CPython compiled to WebAssembly so it can run in a browser.
6. **What is in a `.pyc` file?**
   Cached bytecode for an imported module, stored in `__pycache__`, so later imports can skip parsing and compilation.

## Summary

- Python is a high-level, dynamically and strongly typed language. CPython, written in C, is the implementation you will use.
- CPython parses your file to an AST, compiles it to bytecode, then executes the bytecode in an interpreter loop. Syntax errors stop the whole file; runtime errors stop at the failing line.
- Compared with C#/TypeScript you lose compile-time type checking and raw loop speed. You gain a fast feedback loop, concise code and the strongest Data Science ecosystem.
- Data Science performance comes from pushing work into compiled libraries (NumPy, Pandas). Avoid pure-Python loops over large data.
- Read tracebacks bottom-up; the last line names the exception.

**Next:** install Python on your machine and run your first script.
