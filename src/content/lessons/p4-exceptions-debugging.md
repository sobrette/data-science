## What, why and how

**What.** This chapter covers how Python reports, handles and records problems:

- **Exceptions**: the `try` / `except` / `else` / `finally` statement, raising your own exceptions, defining custom ones and chaining them.
- **Debugging**: `breakpoint()`, the `pdb` debugger and IDE debuggers.
- **Logging**: the `logging` module, which replaces `print` in real code.

**Why.** Data pipelines meet bad input constantly: malformed rows, missing files, API timeouts, unexpected types. The difference between an amateur pipeline and a professional one is how it fails:

- Does it crash with a clear message that points at the cause?
- Does it skip and **record** the bad rows?
- Or does it silently produce wrong numbers?

Debugging skill determines how quickly you find out, and logging is how you find out what happened in a scheduled job at 3 a.m. that nobody watched.

**How.** You already know how to read tracebacks (Phase 1). This chapter goes from catching exceptions to raising good ones, then to finding bugs interactively, and finally to recording what programs do.

## Exception handling

When an operation fails, Python **raises** an exception object. The exception travels up the call stack until a matching `except` clause handles it. If nothing handles it, the program stops and prints a traceback.

Exceptions are classes arranged in a hierarchy, and an `except` clause catches the named class **and all its subclasses**:

```text
BaseException
 ├── SystemExit, KeyboardInterrupt, GeneratorExit   ← not errors; don't catch these
 └── Exception                                       ← all ordinary errors
      ├── ArithmeticError → ZeroDivisionError, OverflowError
      ├── LookupError → IndexError, KeyError
      ├── ValueError → UnicodeDecodeError, ...
      ├── TypeError
      ├── AttributeError, NameError
      ├── OSError → FileNotFoundError, PermissionError, TimeoutError, ...
      └── RuntimeError → RecursionError, NotImplementedError
```

```python
print(issubclass(KeyError, LookupError), issubclass(FileNotFoundError, OSError))
print([c.__name__ for c in ZeroDivisionError.__mro__])
```

```output
True True
['ZeroDivisionError', 'ArithmeticError', 'Exception', 'BaseException', 'object']
```

## try, except, else and finally

The full statement has four parts:

```python
def safe_ratio(a, b):
    try:
        result = a / b                     # code that might fail
    except ZeroDivisionError:
        print("  except: division by zero")
        return None
    except TypeError as e:                 # bind the exception object
        print(f"  except: bad types ({e})")
        return None
    else:
        print("  else: only runs if no exception occurred")
        return round(result, 3)
    finally:
        print("  finally: always runs")

for args in [(1, 3), (1, 0), (1, "x")]:
    print(args, "->", safe_ratio(*args))
```

```output
  else: only runs if no exception occurred
  finally: always runs
(1, 3) -> 0.333
  except: division by zero
  finally: always runs
(1, 0) -> None
  except: bad types (unsupported operand type(s) for /: 'int' and 'str')
  finally: always runs
(1, 'x') -> None
```

| Clause | Runs when | Typical use |
| --- | --- | --- |
| `try` | always (first) | the code that might fail, kept as **short** as possible |
| `except E` | an exception of type `E` (or a subclass) was raised in `try` | recover, substitute a default, record, or re-raise |
| `else` | `try` finished **without** an exception | code that depends on success but whose own errors should **not** be caught by the handlers above |
| `finally` | always, even after `return`, `break` or an unhandled exception | cleanup: close connections, delete temporary files |

`finally` runs even when `try` or `except` executes `return`, which is why `print` in `finally` appeared before the caller's output above.

### Catching several exception types

```python
def to_number(text):
    try:
        return float(text)
    except (ValueError, TypeError):          # a tuple of types
        return None

print([to_number(v) for v in ["3.5", "n/a", None, "1e3"]])
```

```output
[3.5, None, None, 1000.0]
```

Handlers are checked **in order**, and the first match wins. Put specific exceptions before general ones: an `except Exception` listed first would catch everything, and the later handlers would never run.

### Catch specific exceptions, never everything

A bare `except:` or a broad `except Exception:` that does nothing hides bugs:

```python
rows = [{"amount": "12.5"}, {"amout": "7"}, {"amount": "oops"}]

total = 0
for r in rows:
    try:
        total += float(r["amount"])
    except Exception:          # BAD: hides the KeyError typo in the data
        pass
print("bad total:", total)

total, problems = 0, []
for i, r in enumerate(rows):
    try:
        total += float(r["amount"])
    except ValueError:         # expected: unparseable text
        problems.append((i, "not a number"))
    except KeyError as e:      # also expected? record it explicitly
        problems.append((i, f"missing key {e}"))
print("total:", total, "problems:", problems)
```

```output
bad total: 12.5
total: 12.5 problems: [(1, "missing key 'amount'"), (2, 'not a number')]
```

Both loops compute the same total, but only the second tells you that one third of the rows were dropped, and why.

> [!WARNING]
> A bare `except:` also catches `KeyboardInterrupt` (Ctrl+C) and `SystemExit`, so your script cannot even be stopped cleanly. If you truly need a catch-all at the top of a program, use `except Exception as e:`, log it with the traceback, and usually re-raise.

## EAFP versus LBYL

Python style favours **EAFP**, "Easier to Ask Forgiveness than Permission": try the operation and handle the failure. Many C# and Java developers default to **LBYL**, "Look Before You Leap": check first.

```python
config = {"threshold": "0.7"}

# LBYL
if "threshold" in config and config["threshold"].replace(".", "", 1).isdigit():
    t1 = float(config["threshold"])

# EAFP
try:
    t2 = float(config["threshold"])
except (KeyError, ValueError):
    t2 = 0.5

print(t1, t2)
```

```output
0.7 0.7
```

EAFP is often more robust. The LBYL check above misses valid inputs such as `"1e-3"` and `"-0.2"`, because only `float()` knows exactly what `float()` accepts. It also avoids race conditions: a file can be deleted between `if path.exists()` and `open(path)`. Use LBYL when the check is cheap and clearly expresses intent, such as `if not rows: return`.

## Raising exceptions

Use `raise` to signal that a function cannot do what was asked. Choose the built-in exception type that matches the problem, and write a message that would let a stranger fix it:

| Situation | Exception |
| --- | --- |
| Right type, invalid value (negative age, unknown option) | `ValueError` |
| Wrong type of argument | `TypeError` |
| Missing key or index | `KeyError`, `IndexError` |
| File problems | `FileNotFoundError`, `PermissionError` |
| Method a subclass must implement | `NotImplementedError` |
| Object used in the wrong state (predict before fit) | `RuntimeError` or a custom error |

```python
def split_ratio(test_size):
    if not isinstance(test_size, (int, float)):
        raise TypeError(f"test_size must be a number, got {type(test_size).__name__}")
    if not 0 < test_size < 1:
        raise ValueError(f"test_size must be between 0 and 1 (exclusive), got {test_size}")
    return 1 - test_size, test_size

print(split_ratio(0.2))
for bad in [1.5, "0.2"]:
    try:
        split_ratio(bad)
    except (TypeError, ValueError) as e:
        print(f"{type(e).__name__}: {e}")
```

```output
(0.8, 0.2)
ValueError: test_size must be between 0 and 1 (exclusive), got 1.5
TypeError: test_size must be a number, got str
```

Validating arguments at the start of a function (*fail fast*) gives errors at the point of the mistake, not three functions later as a confusing `IndexError`. scikit-learn's error messages are a good model to imitate.

### Re-raising

Inside an `except` block, a bare `raise` re-raises the current exception with its original traceback. Use this when you want to act on an error (log it, clean up) without handling it:

```python
def load(path):
    try:
        return open(path, encoding="utf-8").read()
    except FileNotFoundError:
        print(f"[log] could not find {path!r}")
        raise

try:
    load("missing.csv")
except FileNotFoundError as e:
    print("caller sees:", type(e).__name__, e.filename)
```

```output
[log] could not find 'missing.csv'
caller sees: FileNotFoundError missing.csv
```

### Chaining: `raise ... from ...`

When you translate a low-level error into a higher-level one, chain them so the root cause stays visible:

```python
class ConfigError(Exception):
    pass

def read_port(cfg):
    try:
        return int(cfg["port"])
    except (KeyError, ValueError) as e:
        raise ConfigError("config 'port' must be an integer") from e

read_port({"port": "80a"})
```

```output
Traceback (most recent call last):
  File "main.py", line 6, in read_port
    return int(cfg["port"])
           ^^^^^^^^^^^^^^^^
ValueError: invalid literal for int() with base 10: '80a'

The above exception was the direct cause of the following exception:

Traceback (most recent call last):
  File "main.py", line 10, in <module>
    read_port({"port": "80a"})
  File "main.py", line 8, in read_port
    raise ConfigError("config 'port' must be an integer") from e
ConfigError: config 'port' must be an integer
```

Read chained tracebacks from the bottom (your high-level error) up to the root cause. Without `from e`, Python still shows both errors, but with the message "During handling of the above exception, another exception occurred", which suggests a bug in the handler. `raise NewError(...) from None` hides the cause; do that only when the cause is genuinely irrelevant.

### Adding context with `add_note`

Python 3.11 added `add_note()`, which attaches extra lines to an exception without changing its type. It is ideal for recording *which row* or *which file* failed:

```python
rows = ["12.5", "8", "seven"]
try:
    for i, r in enumerate(rows):
        try:
            float(r)
        except ValueError as e:
            e.add_note(f"while parsing row {i}: {r!r}")
            raise
except ValueError as e:
    print(e)
    print(e.__notes__)
```

```output
could not convert string to float: 'seven'
["while parsing row 2: 'seven'"]
```

## Custom exceptions

Define your own exception classes when callers need to distinguish **your** errors from everything else. A small hierarchy with one base class per library or project is the standard pattern:

```python
class PipelineError(Exception):
    """Base class for all errors raised by this pipeline."""

class SchemaError(PipelineError):
    def __init__(self, missing):
        self.missing = sorted(missing)
        super().__init__(f"missing required columns: {', '.join(self.missing)}")

class EmptyDataError(PipelineError):
    pass

REQUIRED = {"customer_id", "amount", "date"}

def validate(columns, n_rows):
    missing = REQUIRED - set(columns)
    if missing:
        raise SchemaError(missing)
    if n_rows == 0:
        raise EmptyDataError("input has a header but no rows")

for cols, n in [(["customer_id", "amount", "date"], 10), (["customer_id", "amt"], 10), (["customer_id", "amount", "date"], 0)]:
    try:
        validate(cols, n)
        print("ok")
    except SchemaError as e:
        print("schema problem:", e, "| missing =", e.missing)
    except PipelineError as e:
        print(f"pipeline problem ({type(e).__name__}):", e)
```

```output
ok
schema problem: missing required columns: amount, date | missing = ['amount', 'date']
pipeline problem (EmptyDataError): input has a header but no rows
```

Callers can catch `PipelineError` for everything, or a specific subclass. Custom exceptions can carry data (`e.missing`) for programmatic handling. Always inherit from `Exception`, never from `BaseException`. (Classes are covered properly in Phase 5; here they are used only as named exception types.)

> [!COMPARE]
> This is the same as deriving from `System.Exception` in C# or `class ConfigError extends Error` in JavaScript. One notable difference: Python has **no checked exceptions** and no `throws` declarations, so document what a function raises in its docstring (`Raises` section).

## Debugging Python programs

`print` debugging works, but a **debugger** lets you pause a running program, inspect every variable, and step through it line by line.

### `breakpoint()` and pdb

Put `breakpoint()` on the line where you want to stop. When execution reaches it, you get the `(Pdb)` prompt in the terminal (or an interactive prompt in Jupyter):

```text
def summarise(rows):
    totals = {}
    for r in rows:
        breakpoint()                 # execution pauses here
        totals[r["cat"]] = totals.get(r["cat"], 0) + r["amount"]
    return totals
```

The essential pdb commands:

| Command | Action |
| --- | --- |
| `p expr` / `pp expr` | print / pretty-print an expression, for example `p r`, `pp totals` |
| `n` (next) | run the current line, stepping **over** function calls |
| `s` (step) | step **into** a function call |
| `c` (continue) | run until the next breakpoint |
| `l` / `ll` | list the code around the current line / the whole function |
| `w` (where) | show the call stack |
| `u` / `d` | move up / down the call stack to inspect callers' variables |
| `b 42` / `b func` | set a breakpoint at a line or function |
| `interact` | open a full Python shell with the current variables |
| `q` (quit) | abort the program |

### Post-mortem debugging

When a script has **already crashed**, you can inspect the state at the moment of the exception:

- In **Jupyter**, run `%debug` in the next cell after a traceback. You land in the frame that raised, with all local variables available.
- In a terminal, run `python -m pdb script.py`. It stops at the crash point automatically.
- Use `%pdb on` in Jupyter to enter the debugger automatically on every exception.

### IDE debuggers

VS Code and PyCharm provide the same operations graphically. Click in the gutter to set a breakpoint, then start with **Run → Start Debugging** (F5) and choose "Python File". You get variable panes, watch expressions, conditional breakpoints (break only when `row_id == 1042`) and a debug console. In VS Code notebooks, **Debug Cell** works the same way.

> [!TIP]
> To debug a pipeline that fails on row 48,213 of 1,000,000, use a conditional breakpoint, or `if i == 48213: breakpoint()`, rather than stepping through the loop. Even better, catch the exception, record `i` and the row, and reproduce the problem with just that row in a unit test (next chapter).

### A systematic debugging routine

1. **Read the whole traceback**, bottom line first: the exception type and message, then the last frame in *your* code.
2. **Reproduce** the failure with the smallest possible input.
3. **Form a hypothesis** ("`amount` is a string here") and check it with `p type(amount)` in the debugger, not by guessing.
4. **Fix the cause**, not the symptom. A `try/except` that hides the error is not a fix.
5. **Add a test** so the bug cannot return.

## Logging

`print` is fine in notebooks, but in scripts, pipelines and services you want messages that:

- have a **severity level**, so you can show only warnings in production and everything while debugging;
- carry **timestamps and the source module**;
- go to the **console, files or a monitoring system**, configured in one place;
- can be **switched off** without editing every line.

The `logging` module does all of this.

### Levels

| Level | Value | Use for |
| --- | --- | --- |
| `DEBUG` | 10 | detailed diagnostic information (row counts per step, parameter values) |
| `INFO` | 20 | normal milestones ("loaded 1.2M rows", "model saved") |
| `WARNING` | 30 | something unexpected, but the program continues (default threshold) |
| `ERROR` | 40 | an operation failed |
| `CRITICAL` | 50 | the program cannot continue |

### Basic usage

The standard pattern: configure logging **once** in the program's entry point, and in every module create a logger named after the module:

```python
import logging
import sys

logging.basicConfig(
    level=logging.INFO,
    format="%(levelname)-8s %(name)s: %(message)s",
    stream=sys.stdout,
)
log = logging.getLogger("pipeline.load")      # in a module: logging.getLogger(__name__)

log.debug("raw header: %s", ["id", "amount"])  # below INFO: not shown
log.info("loaded %d rows from %s", 201, "transactions.csv")
log.warning("%d rows have a missing amount", 5)

try:
    1 / 0
except ZeroDivisionError:
    log.exception("could not compute the ratio")   # ERROR level, plus the traceback
```

```output
INFO     pipeline.load: loaded 201 rows from transactions.csv
WARNING  pipeline.load: 5 rows have a missing amount
ERROR    pipeline.load: could not compute the ratio
Traceback (most recent call last):
  File "main.py", line 16, in <module>
    1 / 0
    ~~^~~
ZeroDivisionError: division by zero
```

Points to note:

- **Pass values as arguments** (`log.info("loaded %d rows", n)`) instead of formatting them yourself with an f-string. The message is built only if the level is enabled, and log aggregation tools can group messages by template.
- **`log.exception(...)`** inside an `except` block logs at ERROR level and appends the full traceback. It is the right way to record unexpected failures.
- Real configurations add `%(asctime)s` for timestamps. It is omitted here only to keep the example's output reproducible.
- By default, logging writes to **stderr**; `stream=sys.stdout` is used here so the output appears in order with prints.

### Logging to a file and the console

```python
import logging
import sys

log = logging.getLogger("etl")
log.setLevel(logging.DEBUG)

console = logging.StreamHandler(sys.stdout)
console.setLevel(logging.WARNING)                     # console: only problems
console.setFormatter(logging.Formatter("%(levelname)s: %(message)s"))

file = logging.FileHandler("etl.log", mode="w", encoding="utf-8")
file.setLevel(logging.DEBUG)                          # file: everything
file.setFormatter(logging.Formatter("%(levelname)s|%(funcName)s|%(message)s"))

log.addHandler(console)
log.addHandler(file)

def transform(rows):
    log.debug("transform received %d rows", len(rows))
    kept = [r for r in rows if r is not None]
    if len(kept) < len(rows):
        log.warning("dropped %d null rows", len(rows) - len(kept))
    return kept

transform([1, None, 3])
file.close()
print("--- etl.log ---")
print(open("etl.log", encoding="utf-8").read(), end="")
```

```output
WARNING: dropped 1 null rows
--- etl.log ---
DEBUG|transform|transform received 3 rows
WARNING|transform|dropped 1 null rows
```

> [!WARNING]
> `logging.basicConfig()` does nothing if the root logger already has handlers. Jupyter and some libraries add one, so your configuration appears to be ignored. Pass `force=True` in notebooks: `logging.basicConfig(level=logging.INFO, force=True)`.

> [!DS]
> Libraries log through the same system, so you can control them too: `logging.getLogger("urllib3").setLevel(logging.WARNING)` silences noisy HTTP debug messages. Experiment trackers (MLflow, Weights & Biases) are for metrics; logging is for events and diagnostics. Use both.

## Examples

### Basic: robust input parsing

```python
def parse_age(text):
    """Return an int age, or raise ValueError with a clear message."""
    try:
        age = int(text)
    except ValueError:
        raise ValueError(f"age must be a whole number, got {text!r}") from None
    if not 0 <= age <= 120:
        raise ValueError(f"age out of range 0-120: {age}")
    return age

for raw in ["42", "forty", "-3", " 7 "]:
    try:
        print(repr(raw), "->", parse_age(raw))
    except ValueError as e:
        print(repr(raw), "-> error:", e)
```

```output
'42' -> 42
'forty' -> error: age must be a whole number, got 'forty'
'-3' -> error: age out of range 0-120: -3
' 7 ' -> 7
```

`from None` is appropriate here: the original `ValueError` from `int()` adds nothing to the clearer message. `int()` accepts surrounding whitespace, so `" 7 "` parses.

### Intermediate: retry with logging for a flaky source

```python
import logging
import sys

logging.basicConfig(level=logging.INFO, format="%(levelname)s %(message)s", stream=sys.stdout)
log = logging.getLogger("fetch")

attempts = iter([TimeoutError("read timed out"), ConnectionResetError("peer reset"), {"rows": 500}])

def fetch_page():
    outcome = next(attempts)
    if isinstance(outcome, Exception):
        raise outcome
    return outcome

def fetch_with_retry(max_tries=3):
    for attempt in range(1, max_tries + 1):
        try:
            data = fetch_page()
        except (TimeoutError, ConnectionError) as e:
            log.warning("attempt %d/%d failed: %s: %s", attempt, max_tries, type(e).__name__, e)
        else:
            log.info("attempt %d succeeded with %d rows", attempt, data["rows"])
            return data
    raise RuntimeError(f"giving up after {max_tries} attempts")

fetch_with_retry()
```

```output
WARNING attempt 1/3 failed: TimeoutError: read timed out
WARNING attempt 2/3 failed: ConnectionResetError: peer reset
INFO attempt 3 succeeded with 500 rows
```

Only transient network errors are retried: `ConnectionResetError` is a subclass of `ConnectionError`. A `KeyError` caused by a bug is **not** retried; it fails immediately, as it should. Real code adds a delay between attempts that increases each time (exponential backoff).

### Real-world Data Science: a validating loader with an error report

Production loaders separate good rows from bad ones, keep going, and report exactly what was rejected and why. They also refuse to continue if too much is bad:

```python
import csv
import logging
import sys
from datetime import date

logging.basicConfig(level=logging.INFO, format="%(levelname)s %(message)s", stream=sys.stdout, force=True)
log = logging.getLogger("loader")

class TooManyBadRows(Exception):
    pass

def parse_row(row):
    amount = row["amount"]
    if amount == "":
        raise ValueError("amount is missing")
    value = float(amount)
    if value <= 0:
        raise ValueError(f"amount must be positive, got {value}")
    return {
        "id": row["transaction_id"],
        "date": date.fromisoformat(row["date"]),
        "category": row["category"],
        "amount": value,
    }

def load_clean(path, max_bad_fraction=0.05):
    good, bad = [], []
    with open(path, newline="", encoding="utf-8") as f:
        for line_no, row in enumerate(csv.DictReader(f), start=2):   # line 1 is the header
            try:
                good.append(parse_row(row))
            except (ValueError, KeyError) as e:
                bad.append((line_no, row.get("transaction_id"), str(e)))
    total = len(good) + len(bad)
    log.info("parsed %d rows: %d good, %d rejected", total, len(good), len(bad))
    for line_no, tid, reason in bad:
        log.warning("line %d (%s): %s", line_no, tid, reason)
    if len(bad) / total > max_bad_fraction:
        raise TooManyBadRows(f"{len(bad)}/{total} rows rejected (limit {max_bad_fraction:.0%})")
    return good

rows = load_clean("transactions.csv")
print(rows[0])

try:
    load_clean("transactions.csv", max_bad_fraction=0.01)
except TooManyBadRows as e:
    log.error("aborting: %s", e)
```

```output
INFO parsed 201 rows: 196 good, 5 rejected
WARNING line 38 (T0037): amount is missing
WARNING line 75 (T0074): amount is missing
WARNING line 112 (T0111): amount is missing
WARNING line 150 (T0148): amount is missing
WARNING line 187 (T0185): amount is missing
{'id': 'T0001', 'date': datetime.date(2024, 1, 28), 'category': 'Books', 'amount': 11.76}
INFO parsed 201 rows: 196 good, 5 rejected
WARNING line 38 (T0037): amount is missing
WARNING line 75 (T0074): amount is missing
WARNING line 112 (T0111): amount is missing
WARNING line 150 (T0148): amount is missing
WARNING line 187 (T0185): amount is missing
ERROR aborting: 5/201 rows rejected (limit 1%)
```

With the default 5% limit, 5 of 201 rows (2.5%) are rejected, and loading continues with a precise record of which rows were dropped. The line numbers refer to lines in the file, so anyone can open it and look. With a stricter 1% limit, the same data stops the pipeline.

The loader uses three of this chapter's ideas together: specific exceptions for row-level problems, logging for a permanent record, and a custom exception that stops the pipeline when the data is too bad to trust. A silent `except: pass` would have produced a plausible total from incomplete data.

## Comparisons with other languages

| Concept | Python | C# | JavaScript / TypeScript |
| --- | --- | --- | --- |
| Handle | `try: ... except E as e:` | `try { } catch (E e) { }` | `try { } catch (e) { }` (no type filter) |
| Success-only block | `else:` | — | — |
| Cleanup | `finally:` / `with` | `finally` / `using` | `finally` |
| Throw | `raise ValueError("...")` | `throw new ArgumentException("...")` | `throw new Error("...")` |
| Rethrow | `raise` | `throw;` | `throw e;` |
| Wrap the cause | `raise New(...) from e` | `new Ex("...", inner)` | `new Error("...", { cause: e })` |
| Checked exceptions | no | no | no |
| Idiomatic style | EAFP | mostly LBYL (`TryParse`) | mixed |
| Debugger entry | `breakpoint()` | `Debugger.Break()` | `debugger;` |
| Logging | `logging` (standard library) | `ILogger` (Microsoft.Extensions.Logging) | `console` / pino / winston |

## Common mistakes

1. **`except:` or `except Exception: pass`**, which silently hides bugs and data problems.
2. **Huge `try` blocks.** Wrap only the line that can fail, so you do not catch unrelated errors by accident.
3. **Ordering handlers from general to specific**, so the specific handlers can never run.
4. **Raising generic `Exception("error")`.** Use a specific type and a message that says what was expected and what was received.
5. **Losing the root cause** by raising a new exception without `from e`.
6. **Using exceptions for ordinary control flow** in hot loops when a simple check is clearer, such as `dict.get` instead of `try/except KeyError` for an expected missing key.
7. **Leaving `breakpoint()` in committed code**, which makes CI hang waiting for input. (Set `PYTHONBREAKPOINT=0` to disable all breakpoints.)
8. **Logging with f-strings** (`log.debug(f"...{big_df}")`), which formats the message even when DEBUG is off.
9. **Calling `logging.basicConfig` in library modules.** Configure logging only in the application's entry point.
10. **Printing an error and continuing** with a `None` that crashes 200 lines later.

## Under the hood

- **Zero-cost `try`.** Since Python 3.11, entering a `try` block costs nothing at run time. The compiler builds an *exception table* that maps bytecode ranges to handlers, and it is consulted only when an exception is actually raised. Raising and catching is still relatively expensive, because it creates an exception object and a traceback.
- **Traceback objects.** `e.__traceback__` is a linked list of frames (`tb_frame`, `tb_lineno`, `tb_next`). The `traceback` module formats it, for example with `traceback.format_exc()`.
- **Implicit and explicit chaining.** Python sets `e.__context__` whenever a new exception is raised while handling another. `raise ... from X` also sets `e.__cause__ = X` and `__suppress_context__ = True`, so the traceback shows the explicit cause instead of the "during handling" message. `from None` sets the cause to `None` and suppresses the context entirely.
- **`breakpoint()`** calls `sys.breakpointhook()`, which reads the `PYTHONBREAKPOINT` environment variable. That lets you swap in another debugger, or disable breakpoints entirely, without editing code.
- **Logger hierarchy.** Logger names are dot-separated, as in `"pipeline.load"`. Records propagate up to parent loggers and finally to the root logger, whose handlers do the output. That is why naming loggers after modules (`__name__`) lets you configure a whole package at once.

```python
import logging

try:
    try:
        {}["k"]
    except KeyError as e:
        raise ValueError("bad config") from e
except ValueError as err:
    print(type(err.__cause__).__name__, type(err.__context__).__name__, err.__suppress_context__)
    print(err.__traceback__.tb_lineno)

child = logging.getLogger("pipeline.load")
print(child.parent.name)                 # no "pipeline" logger exists yet
logging.getLogger("pipeline")
print(child.parent.name)                 # re-linked once the parent is created
```

```output
KeyError KeyError True
7
root
pipeline
```

`tb_lineno` is 7: the traceback attached to `err` points at the `raise` line inside the inner handler.

## Interview questions

1. **Explain `try` / `except` / `else` / `finally`.** `try` runs the risky code, `except` handles matching exceptions, `else` runs only if no exception occurred, and `finally` always runs, for cleanup.
2. **Why is `except Exception: pass` considered harmful?** It silently swallows every error, including bugs such as typos and data problems, so the program continues with wrong or incomplete results and nothing records the failure.
3. **What is EAFP? Give an example.** "Easier to ask forgiveness than permission": attempt the operation and handle the exception, for example `try: value = d[key] except KeyError: ...`, rather than checking every precondition first.
4. **What does `raise ... from e` do?** It chains exceptions, setting `__cause__`, so the traceback shows the original error as the direct cause of the new, higher-level one.
5. **When would you define a custom exception?** When callers need to handle your error category separately. Use a project base class (`PipelineError(Exception)`) with specific subclasses, which can also carry data.
6. **How do you debug a crash in a Jupyter notebook?** Run `%debug` after the traceback to inspect the failing frame, or place `breakpoint()` before the failing line and step through with `n`, `s` and `p`.
7. **Why use `logging` instead of `print`?** Levels, timestamps, module names and configurable destinations, all controlled centrally, plus `log.exception` for tracebacks. Output can be filtered or redirected without editing code.

## Summary

- Exceptions form a class hierarchy. `except E` catches `E` and its subclasses, and the first matching handler wins.
- Keep `try` small, catch **specific** exceptions, use `else` for success-only code and `finally` (or `with`) for cleanup.
- Python favours **EAFP**: try the operation and handle the specific failure.
- **Raise** precise built-in or custom exceptions with actionable messages. Re-raise with bare `raise`, chain with `raise ... from e`, and annotate with `add_note`.
- **Debug** with `breakpoint()`/pdb (`n`, `s`, `c`, `p`, `w`), `%debug` for post-mortem inspection in Jupyter, or an IDE debugger with conditional breakpoints.
- Use **logging**: `getLogger(__name__)` in modules, configure once in the entry point, pass values as arguments, and call `log.exception` inside `except` blocks.

**Next:** testing with pytest, managing dependencies and organising projects.
