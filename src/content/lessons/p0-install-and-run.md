## What you will set up

By the end of this chapter you will have:

1. Python 3.12 or newer installed and on your `PATH`.
2. Used the interactive shell (the REPL) to evaluate expressions.
3. Written `hello.py`, run it from a terminal, and understood every character of it.
4. Configured Visual Studio Code to edit, run and debug Python.

You can follow the code in this chapter in the browser playground, but **install Python locally as well**. Every real Data Science job uses a local or server-side Python installation, virtual environments and an editor, and the next chapter depends on it.

> [!NOTE]
> Which version? Use the newest Python 3 release that the major data libraries support — at the time of writing, 3.12 or 3.13. Avoid the very latest release in its first month or two, because some libraries (especially deep-learning ones) publish compatible packages a little later.

## Installing Python

### Windows

1. Go to **python.org → Downloads → Windows** and download the 64-bit "Windows installer".
2. Run it. On the first screen, **tick "Add python.exe to PATH"** before clicking *Install Now*. Forgetting this is the single most common Windows problem.
3. Optionally click *Disable path length limit* at the end of the installer.

The installer also installs the **Python launcher**, `py`, which can choose between several installed versions:

```powershell
py --version
py -3.12 --version
py -0          # list installed versions
```

> [!WARNING]
> Windows ships an "App execution alias" called `python.exe` that opens the Microsoft Store instead of running Python. If typing `python` opens the Store or prints nothing, open **Settings → Apps → Advanced app settings → App execution aliases** and switch off the two *python* aliases, then open a new terminal.

Alternatives: `winget install Python.Python.3.12` from a terminal, or the Microsoft Store package. Both are CPython and work for this course.

### macOS

macOS may include an old `python3` from the Xcode Command Line Tools; do not rely on it for Data Science work. Choose one of:

- **python.org installer**: download the macOS universal installer and run it. Afterwards, run the *Install Certificates.command* script in `/Applications/Python 3.12/` so HTTPS downloads work.
- **Homebrew**: `brew install python@3.12`

```bash
python3 --version
which python3
```

On macOS and Linux, the command is usually `python3`, not `python`. In this course, when you see `python`, use `python3` on those systems unless you are inside an activated virtual environment (next chapter), where `python` always works.

### Linux

Most distributions include Python 3. Check the version; if it is older than 3.10, install a newer one:

```bash
python3 --version
# Debian/Ubuntu
sudo apt update && sudo apt install python3 python3-venv python3-pip
# Fedora
sudo dnf install python3 python3-pip
```

> [!WARNING]
> Never remove or replace the system Python on Linux, and do not `sudo pip install` packages into it. The operating system's own tools depend on it. You will install packages into isolated virtual environments instead.

### A note on Anaconda

Anaconda / Miniconda is a separate distribution with its own package manager (`conda`) that is popular in Data Science. It is a valid choice, especially when you need non-Python dependencies such as CUDA. This course uses the standard python.org CPython with `pip` and `venv`, because that is what you will meet in production containers and CI pipelines. The concepts transfer directly.

## Checking the installed Python version

Open a **new** terminal (PowerShell or Windows Terminal on Windows, Terminal on macOS/Linux) and run:

```bash
python --version      # Windows (or: py --version)
python3 --version     # macOS / Linux
```

```text
Python 3.12.4
```

From inside Python, the same information is in the `sys` module:

```python
import sys

print(sys.version_info.major)
print(sys.version_info >= (3, 10))
```

```output
3
True
```

`sys.version_info` is a tuple-like value, and Python compares tuples element by element, so `>= (3, 10)` is a clean way to check a minimum version.

You can also ask **which** Python executable is running — vital when several are installed:

```python
import sys
print(sys.executable)
```

```text
C:\Users\you\AppData\Local\Programs\Python\Python312\python.exe     (Windows)
/opt/homebrew/bin/python3                                           (macOS, Homebrew)
```

## Configuring environment variables and PATH

When you type a command such as `python`, your shell searches the directories listed in the `PATH` environment variable, **in order**, and runs the first match. This is identical to how `dotnet`, `node` and `git` are found.

"Python is installed but `python` is not recognised" almost always means the installation directory is not on `PATH`, or a different directory with another `python` comes first.

```powershell
# Windows PowerShell: show PATH one entry per line, and find python
$env:Path -split ';'
where.exe python
```

```bash
# macOS / Linux
echo "$PATH" | tr ':' '\n'
which -a python3
```

To fix `PATH` on Windows, rerun the installer and choose *Modify → Add Python to environment variables*, or add both `...\Python312\` and `...\Python312\Scripts\` in **System Properties → Environment Variables**. The `Scripts` folder holds `pip.exe` and other tools installed by packages.

On macOS/Linux, add an export line to `~/.zshrc` (macOS default shell) or `~/.bashrc`:

```bash
export PATH="/opt/homebrew/bin:$PATH"
```

> [!TIP]
> After changing `PATH`, **open a new terminal**. Running terminals keep the environment they started with. In VS Code, restart the whole editor so its integrated terminal picks up the change.

Python itself reads a few environment variables you may meet later: `PYTHONPATH` (extra import directories — usually a sign of a project-structure problem), `PYTHONUTF8=1` (force UTF-8 on Windows) and `VIRTUAL_ENV` (set by activated virtual environments).

## Using the Python interactive shell

Run `python` (or `python3`, or `py`) with no arguments to start the **REPL** — Read, Evaluate, Print, Loop:

```pycon
Python 3.12.4 (main, Jun  6 2024, 18:26:44) [Clang 15.0.0] on darwin
Type "help", "copyright", "credits" or "license" for more information.
>>> 2 + 3
5
>>> name = "Ada"
>>> name.upper()
'ADA'
>>> len(name)
3
>>> for i in range(3):
...     print(i)
...
0
1
2
>>> exit()
```

Things to notice:

- `>>>` is the primary prompt; `...` means Python is waiting for you to finish a block (press Enter on an empty line to end it).
- The REPL **echoes the value of an expression** automatically, using its *representation* (`repr`), which is why the string is shown with quotes: `'ADA'`. A script does **not** echo values — you must call `print()`.
- `_` holds the last echoed value: after `2 + 3`, typing `_ * 10` gives `50`.
- Exit with `exit()`, `quit()`, **Ctrl+D** (macOS/Linux) or **Ctrl+Z then Enter** (Windows). Python 3.13's REPL also accepts plain `exit`.
- Use `help(len)` or `help(str.upper)` for built-in documentation, and `dir(name)` to list an object's attributes.

> [!COMPARE]
> The REPL is equivalent to the browser developer console or `node` with no arguments. C# has `dotnet fsi` for F# and the C# Interactive window in Visual Studio, but most C# developers rarely use them. In Data Science, an interactive session is the *primary* way of working, so get comfortable with it.

## Running Python from a terminal

There are three common ways to run code from a terminal:

```bash
python hello.py                 # run a script file
python -c "print(6 * 7)"        # run a one-line program
python -m http.server 8000      # run a library module as a program
```

The `-m` switch runs a module found on Python's import path. You will use it constantly: `python -m pip`, `python -m venv`, `python -m pytest`. It guarantees the tool belongs to the *same* Python you named, avoiding the "wrong pip" problem covered in the next chapter.

`python -i script.py` runs a script and then leaves you in the REPL with all its variables still defined — handy for inspecting results.

## Creating a Python file

A Python program is a plain-text file. Create a folder for this course and a file inside it:

```bash
mkdir ds-course
cd ds-course
code hello.py        # opens VS Code; or use any text editor
```

Rules for the file:

- Save as **UTF-8** (the default in VS Code). Python 3 reads source files as UTF-8, so `print("café")` just works.
- Use **spaces**, not tabs — four per indentation level (configured automatically by the VS Code Python extension).
- **Do not name your file after a module you will import.** A file called `random.py`, `pandas.py` or `numpy.py` in your folder *shadows* the real library, causing baffling errors such as `AttributeError: module 'random' has no attribute 'randint'`.

## Understanding the .py file extension

`.py` marks a Python source file. Operating systems and editors use it to associate the file with Python; Python itself will run a file with any name if you pass it explicitly.

| Extension | What it is |
| --- | --- |
| `.py` | Python source code (scripts and modules) |
| `.pyc` | Cached bytecode in `__pycache__` — generated, never edited |
| `.ipynb` | Jupyter notebook (JSON containing cells and outputs) |
| `.pyi` | Type stub — type hints only, used by checkers and editors |
| `.pyw` | Windows only: run without opening a console window |

Every `.py` file is also a **module**: another file in the same folder can `import hello` and use its names (Phase 4).

## Writing your first Python program

Put this in `hello.py`:

```python
# hello.py - my first Python program
name = "Data Scientist"
year = 2025
print("Hello,", name)
print("Learning Python in", year)
```

```output
Hello, Data Scientist
Learning Python in 2025
```

Line by line:

| Code | Meaning |
| --- | --- |
| `# hello.py - ...` | A **comment**: from `#` to the end of the line is ignored. (`//` in C#/JS.) |
| `name = "Data Scientist"` | Binds the name `name` to a string object. No `var`, `let`, `const` or type. |
| `year = 2025` | Binds `year` to an integer object. |
| `print("Hello,", name)` | Calls the built-in function `print` with two arguments. |

There is no semicolon (you *can* use one to put two statements on a line, but nobody does), no `Main`, no `using`/`import` for printing, and no braces.

## Understanding the print() function

`print` is a built-in **function** (in Python 2 it was a statement — another way to spot outdated tutorials). Its full signature is:

```text
print(*objects, sep=' ', end='\n', file=sys.stdout, flush=False)
```

- `*objects` — any number of positional arguments. Each is converted to text with `str()`.
- `sep` — the string placed **between** objects (default: one space).
- `end` — the string written **after** the last object (default: a newline).
- `file` — where to write (default: standard output); `sys.stderr` writes to the error stream.
- `flush` — force the output to appear immediately (useful for progress messages).

`sep` and `end` are **keyword arguments**: you pass them by name. C# has named arguments too (`Print(end: "")`); JavaScript has no direct equivalent and usually passes an options object.

```python
print("a", "b", "c")
print("a", "b", "c", sep="-")
print("2025", "01", "31", sep="/")
print("no newline", end="")
print(" ... continued")
print()
print("Total:", 3 * 1.5, True, None)
```

```output
a b c
a-b-c
2025/01/31
no newline ... continued

Total: 4.5 True None
```

Note the empty line produced by `print()` with no arguments, and that `print` converts the float, the boolean and `None` to text for you. That conversion is the *only* implicit conversion you will see — `"Total: " + 4.5` would still raise `TypeError`.

### str versus repr

`print` uses `str()` (human-friendly). The REPL echo uses `repr()` (unambiguous, often valid Python). The difference is most visible with strings:

```python
text = "line1\nline2"
print(text)
print(repr(text))
```

```output
line1
line2
'line1\nline2'
```

When debugging, `print(repr(value))` reveals hidden whitespace and newlines — a common cause of "the strings look equal but are not" bugs in data cleaning.

### f-strings: a first look

The most common way to build output is an **f-string**: a string prefixed with `f`, where expressions inside `{}` are evaluated. It works like JavaScript template literals `` `Hello ${name}` `` and C# interpolated strings `$"Hello {name}"`.

```python
name = "Ada"
score = 0.91234
print(f"{name} scored {score:.1%}")
```

```output
Ada scored 91.2%
```

`:.1%` is a format specifier: multiply by 100, show one decimal place and add `%`. Format specifiers are covered fully in Phase 1.

## Running Python scripts

From the folder containing the file:

```bash
python hello.py      # Windows (or: py hello.py)
python3 hello.py     # macOS / Linux
```

Common errors and their meaning:

| Message | Cause | Fix |
| --- | --- | --- |
| `python: command not found` / `'python' is not recognized` | Python not on `PATH` | See the PATH section; try `py` or `python3` |
| `can't open file '...hello.py': [Errno 2] No such file or directory` | Terminal is in a different folder | `cd` to the folder, or use the full path |
| `SyntaxError: invalid syntax` at `python hello.py` | You typed the command **inside** the REPL (`>>>`) | `exit()` first, then run it in the shell |
| `SyntaxError: Missing parentheses in call to 'print'` | Python 2 syntax | Use `print(...)` |

### The `if __name__ == "__main__":` idiom

You will see this at the bottom of many scripts:

```python
def main():
    print("running as a script")

if __name__ == "__main__":
    main()
```

```output
running as a script
```

Every module has a variable `__name__`. When a file is run directly, it is `"__main__"`; when the file is imported, it is the module's name. The `if` lets a file work both as a runnable script and as an importable module without side effects. It plays the role of C#'s `Main` method, but it is a convention, not a requirement. (Phase 4 covers it in detail.)

## Using Python in Visual Studio Code

1. Install VS Code, then install the **Python** extension published by Microsoft. It also installs **Pylance** (language server: completion, type checking, go-to-definition) and the **Python Debugger**.
2. Open your project **folder** (*File → Open Folder*), not just a single file — the extension detects interpreters and virtual environments per folder.
3. Select the interpreter: press **Ctrl+Shift+P** (Cmd+Shift+P on macOS) → *Python: Select Interpreter* → choose your Python 3.12 (or the project's `.venv`, next chapter). The chosen interpreter appears in the status bar.
4. Open `hello.py` and click the ▶ *Run Python File* button, or right-click → *Run Python File in Terminal*.
5. To debug, click in the gutter to set a breakpoint and press **F5** → *Python File*. You can inspect variables and step through code like the Visual Studio or Chrome debuggers.

Useful settings (*File → Preferences → Settings*):

- **Python › Analysis: Type Checking Mode** → `basic` gives TypeScript-like warnings for obvious type mistakes.
- **Editor: Format On Save** with the **Ruff** or **Black** formatter extension keeps code PEP 8-formatted automatically.
- **Shift+Enter** sends the selected lines to a Python REPL or the interactive window — a quick way to explore.

> [!TIP]
> Install the **Jupyter** extension too. VS Code can open `.ipynb` notebooks, and you can split a `.py` file into cells with `# %%` comments to run it piece by piece — a good middle ground between scripts and notebooks.

## Examples

### Basic: a receipt

```python
item = "Notebook"
price = 3.5
qty = 4
print("Item:", item)
print("Qty:", qty, sep="\t")
print(f"Total: £{price * qty:.2f}")
```

```output
Item: Notebook
Qty:	4
Total: £14.00
```

### Intermediate: environment report

A script you can run on any machine to check its setup — useful when a colleague says "it doesn't work on my machine":

```python
import platform
import sys

print(f"Python {sys.version_info.major}.{sys.version_info.minor}")
print("64-bit:", sys.maxsize > 2**32)
print("Ready for this course:", sys.version_info >= (3, 10))
```

```output
Python 3.12
64-bit: True
Ready for this course: True
```

`platform.system()` returns `'Windows'`, `'Darwin'` (macOS) or `'Linux'`, and `platform.python_implementation()` returns `'CPython'` — add them to the script on your machine.

### Real-world Data Science: a progress message

Long data jobs should report progress. `end="\r"` (carriage return) returns to the start of the line so each message overwrites the previous one in a terminal, and `flush=True` makes it appear immediately:

```python
import time

for i in range(1, 6):
    print(f"Processing batch {i}/5", end="\r", flush=True)
    time.sleep(0.2)
print("\nDone.")
```

In a terminal you see a single line updating in place. (In captured output, such as a log file or this playground, each `\r`-separated message is still recorded.) In real projects use the `tqdm` package for progress bars or `logging` (Phase 4) for job logs.

## Comparisons with other languages

| Task | Python | C# | JavaScript / TypeScript |
| --- | --- | --- | --- |
| Print a line | `print("hi")` | `Console.WriteLine("hi")` | `console.log("hi")` |
| Print without newline | `print("hi", end="")` | `Console.Write("hi")` | `process.stdout.write("hi")` |
| Write to stderr | `print("x", file=sys.stderr)` | `Console.Error.WriteLine("x")` | `console.error("x")` |
| Interpolate | `f"{a} + {b}"` | `$"{a} + {b}"` | `` `${a} + ${b}` `` |
| Run a file | `python app.py` | `dotnet run` | `node app.js` |
| Check the version | `python --version` | `dotnet --version` | `node --version` |
| Script entry point | `if __name__ == "__main__":` | `static void Main` | (top of file / `require.main === module`) |

## Common mistakes

1. **Typing shell commands inside the REPL.** `>>> python hello.py` raises `SyntaxError`. Exit the REPL first.
2. **Forgetting "Add to PATH" on Windows**, or the Microsoft Store alias intercepting `python`.
3. **Expecting a script to echo values like the REPL.** A bare expression such as `name.upper()` in a script computes the result and throws it away. Wrap it in `print()`.
4. **Naming a file `random.py`, `math.py`, `pandas.py`** and shadowing the real module.
5. **Using `pip` that belongs to a different Python.** Covered in the next chapter: prefer `python -m pip`.
6. **Concatenating numbers into strings with `+`.** `"Total: " + 4.5` → `TypeError`. Use `print("Total:", 4.5)` or an f-string.
7. **Mixing tabs and spaces.** Configure your editor for 4 spaces.

## Under the hood

- `print` writes to `sys.stdout`, a text stream object. When output goes to a terminal it is **line-buffered** (flushed on each newline); when redirected to a file or pipe it is **block-buffered** — which is why progress messages may appear late in logs unless you use `flush=True` or run `python -u`.
- `print(x)` calls `str(x)`, which calls `type(x).__str__(x)`. The REPL calls `repr(x)` → `__repr__`. Your own classes can customise both (Phase 5).
- On start-up, Python builds `sys.path` — the list of directories searched by `import`: the script's folder first, then the standard library, then `site-packages`. This is why a local `random.py` wins over the standard library.

```python
import sys

print(sys.stdout.write("written directly\n"))
```

```output
written directly
17
```

`sys.stdout.write` returns the number of characters written (16 characters plus the newline), and `print` then prints that return value. `print` is a convenience wrapper around this stream.

## Interview questions

1. **What does `PATH` do, and how does it relate to "command not found"?** The shell searches the `PATH` directories in order for the executable. If Python's directory is missing, or another `python` comes first, you get "not found" or the wrong interpreter.
2. **What is the difference between the REPL and a script?** The REPL evaluates each statement immediately and echoes expression values using `repr`. A script runs top to bottom and prints only what you pass to `print`.
3. **What are `sep` and `end` in `print`?** Keyword arguments for the separator between objects (default a space) and the terminator after the last object (default a newline).
4. **Why use `python -m pip` instead of `pip`?** It guarantees that pip belongs to the interpreter you named, so packages are installed where that interpreter will look.
5. **What does `if __name__ == "__main__":` do?** It runs code only when the file is executed directly, not when it is imported.

## Summary

- Install CPython 3.12+ from python.org (Windows: tick *Add to PATH*), Homebrew, or your Linux package manager. Never modify the Linux system Python.
- `python --version` / `python3 --version` / `py --version` confirm the install; `sys.executable` tells you exactly which interpreter is running.
- `PATH` decides which `python` runs. Open a new terminal after changing it.
- The REPL (`>>>`) is for exploration and echoes values. Scripts (`python file.py`) print only what you `print`.
- `print(*objects, sep=' ', end='\n')`; f-strings build formatted text; `repr()` reveals hidden characters.
- In VS Code, install the Python extension, open the folder and select the interpreter.

**Next:** keep each project's packages isolated with `pip` and virtual environments.
