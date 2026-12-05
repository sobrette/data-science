Read tracebacks **from the bottom up**: the last line names the exception type and message; the lines above show where it happened (most recent call last).

| Exception | Typical cause | Example | Fix |
|---|---|---|---|
| `SyntaxError` | Code cannot be parsed: missing `:`, unclosed bracket, `=` vs `==` in a condition | `if x = 3:` | Read the caret `^` position; check the line **before** it too |
| `IndentationError` | Inconsistent or missing indentation | body of `if` not indented | Use 4 spaces consistently; never mix tabs and spaces |
| `NameError` | Name not defined (typo, not yet assigned, wrong scope) | `pritn("hi")` | Check spelling and order of execution (especially in notebooks) |
| `TypeError` | Operation on the wrong type, wrong number of arguments | `"Age: " + 30` | Convert (`str(30)`) or use f-strings; check the call signature |
| `ValueError` | Right type, invalid value | `int("3.5")`, `int("")` | Validate input; use `float()` first or handle the exception |
| `IndexError` | Sequence index out of range | `[1, 2][2]` | Remember indices run `0 … len-1` |
| `KeyError` | Missing dictionary key / DataFrame column | `d["missing"]` | Use `d.get(key, default)`, check `key in d`, inspect `df.columns` |
| `AttributeError` | Object has no such attribute/method | `None.append(1)`, `[].push(1)` | Check `type(obj)`; often a function returned `None` |
| `ZeroDivisionError` | Division or modulo by zero | `1 / 0` | Guard the denominator |
| `ModuleNotFoundError` | Package not installed in the **active** interpreter | `import pandas` | `python -m pip install pandas` in the activated venv; select the right interpreter/kernel |
| `ImportError` | Module found but name not in it / circular import | `from math import sqroot` | Check spelling; restructure modules |
| `FileNotFoundError` | Path does not exist relative to the **current working directory** | `open("data.csv")` | Print `Path.cwd()`; build paths with `pathlib` |
| `UnicodeDecodeError` | File decoded with the wrong encoding | Windows-1252 file read as UTF-8 | Pass `encoding="utf-8"` or the correct encoding |
| `RecursionError` | Recursion too deep (default limit ~1000) | missing base case | Add a base case or use a loop |
| `StopIteration` | `next()` on an exhausted iterator | `next(iter([]))` | Use `next(it, default)` |
| `UnboundLocalError` | Assigning to a name inside a function makes it local everywhere in that function | `count += 1` inside a function | Pass values in and return them, or use `global`/`nonlocal` deliberately |
| `AssertionError` | An `assert` condition was false | `assert len(df) > 0` | Investigate the data; message explains what was expected |
| `pandas: SettingWithCopyWarning` | Assigning to a filtered slice | `df[df.a > 0]["b"] = 1` | `df.loc[df.a > 0, "b"] = 1` |
| `ValueError: The truth value of a Series is ambiguous` | Using `and`/`or`/`if` on a Series | `df[(df.a > 0) and (df.b > 0)]` | Use `&`, `|`, `~` with parentheses |
