## What, why and how

**What.** A `str` is an immutable sequence of Unicode characters. This chapter covers how to:

- pick characters out by position (indexing)
- extract substrings (slicing)
- transform text with string methods
- build formatted output with f-strings and format specifiers
- write special characters with escapes
- read text from a user with `input()`

**Why.** A large share of real-world data is text: names, addresses, product codes, free-text reviews, dates stored as strings, numbers with currency symbols. Cleaning that text is daily Data Science work. Pandas' `.str` accessor (Phase 7) exposes almost exactly the same methods you learn here, applied to whole columns at once.

**How.** Learn indexing and slicing with the interactive diagram, then the methods you will use most often, then formatting.

## String indexing

Each character has a position, starting at **0**. Python also supports **negative indexes**, which count from the end: `-1` is the last character.

```text
 P   y   t   h   o   n
 0   1   2   3   4   5     positive index
-6  -5  -4  -3  -2  -1     negative index
```

```python
word = "Python"
print(word[0], word[5], word[-1], word[-2])
print(len(word))
```

```output
P n n o
6
```

Indexing past the end raises `IndexError`:

```python
word = "Python"
print(word[6])
```

```output
Traceback (most recent call last):
  File "main.py", line 2, in <module>
    print(word[6])
IndexError: string index out of range
```

> [!COMPARE]
> - **C#**: `word[0]` returns a `char`; there are no negative indexes (`word[^1]` is C# 8's index-from-end syntax).
> - **JavaScript**: `word[0]` returns a one-character string, and `word[99]` is `undefined` rather than an error. Negative indexes need `word.at(-1)`.
> - **Python**: `word[0]` returns a one-character `str`, `word[-1]` is the last character, and out-of-range indexes raise `IndexError`.

Strings are **immutable**. You cannot assign to an index:

```python
word = "Python"
word[0] = "J"
```

```output
Traceback (most recent call last):
  File "main.py", line 2, in <module>
    word[0] = "J"
TypeError: 'str' object does not support item assignment
```

Build a new string instead: `"J" + word[1:]` gives `"Jython"`.

## String slicing

A **slice** `s[start:stop:step]` extracts a substring:

- `start` is **included**, `stop` is **excluded** (like `Substring(start, length)`… except the second number is an end position, not a length).
- Omitted `start` means "from the beginning"; omitted `stop` means "to the end"; omitted `step` means 1.
- Negative values count from the end; a negative `step` walks backwards.
- Slices **never** raise `IndexError`. Out-of-range bounds are clipped.

```python
s = "data science"
print(s[0:4])      # characters 0, 1, 2, 3
print(s[5:])       # from 5 to the end
print(s[:4])       # from the start to 4 (exclusive)
print(s[-7:])      # the last 7 characters
print(s[::2])      # every second character
print(s[::-1])     # reversed
print(s[3:100])    # stop beyond the end is clipped
print(repr(s[8:3]))  # start after stop: empty string
```

```output
data
science
data
science
dt cec
ecneics atad
a science
''
```

Experiment with start, stop and step — the diagram uses exactly CPython's slicing rules:

```widget
slicing
```

A helpful mental model: indexes point **between** characters, and a slice takes everything between two cut points.

```text
 | d | a | t | a |   | s | c | ...
 0   1   2   3   4   5   6   7
s[0:4] -> cuts at 0 and 4 -> "data"
```

This model explains why `s[:k] + s[k:] == s` for any `k`, and why `len(s[a:b]) == b - a` when both are in range.

```python
code = "GB-2024-00917"
country, year, number = code[:2], code[3:7], code[-5:]
print(country, year, int(number))
```

```output
GB 2024 917
```

## String methods

Methods are functions attached to an object, called with a dot: `s.upper()`. Because strings are immutable, every method **returns a new string** (or another value); the original is unchanged. Remember to keep the result: `s.strip()` on its own line does nothing useful.

### Case

```python
s = "Hello World"
print(s.lower(), s.upper(), s.title(), s.swapcase())
print("straße".casefold() == "STRASSE".casefold())   # aggressive, for comparisons
```

```output
hello world HELLO WORLD Hello World hELLO wORLD
True
```

### Whitespace and characters at the edges

```python
raw = "  \t Manchester \n"
print(repr(raw.strip()), repr(raw.lstrip()), repr(raw.rstrip()))
print("$1,299.00".strip("$"))
print("report_final.csv".removesuffix(".csv"), "Mr. Smith".removeprefix("Mr. "))
```

```output
'Manchester' 'Manchester \n' '  \t Manchester'
1,299.00
report_final Smith
```

`strip(chars)` removes **any combination** of the given characters from both ends, not a substring: `"xxhixx".strip("x")` is `"hi"`, but `"access.csv".strip(".csv")` is `"acce"`, because `s`, `c`, `.` and `v` are all in the character set. To remove an exact prefix or suffix, use `removeprefix`/`removesuffix` (Python 3.9+): `"access.csv".removesuffix(".csv")` is `"access"`.

### Searching

```python
s = "the cat sat on the mat"
print(s.find("at"), s.find("dog"))   # -1 when not found
print(s.index("sat"))                 # like find, but raises ValueError if absent
print(s.count("at"))
print(s.startswith("the"), s.endswith(("mat", "rug")))  # tuple: any of these
print("cat" in s)
```

```output
5 -1
8
3
True True
True
```

### Splitting and joining

`split` turns a string into a **list** of strings; `join` does the reverse. Note that `join` is a method **of the separator**, not of the list (unlike JavaScript's `arr.join(",")` and C#'s `string.Join(",", arr)`):

```python
line = "2024-03-15,Electronics,259.13,card"
fields = line.split(",")
print(fields)
print(fields[2], type(fields[2]).__name__)

print("a  b \t c\n".split())           # no argument: split on any whitespace run
print("k=v=w".split("=", 1))            # at most 1 split
print(", ".join(["red", "green", "blue"]))
print("-".join(str(n) for n in [2024, 3, 15]))
```

```output
['2024-03-15', 'Electronics', '259.13', 'card']
259.13 str
['a', 'b', 'c']
['k', 'v=w']
red, green, blue
2024-3-15
```

`join` only accepts strings. `"-".join([2024, 3])` raises `TypeError`, which is why the example converts each number with `str`.

> [!WARNING]
> `line.split(",")` is not a CSV parser: it breaks on commas inside quoted fields such as `"Smith, John"`. Use the `csv` module (Phase 4) or Pandas for real CSV files.

### Replacing

```python
price = "£1,299.99"
print(float(price.replace("£", "").replace(",", "")))
print("aaa".replace("a", "b", 2))     # at most 2 replacements
```

```output
1299.99
bba
```

### Testing content

```python
for text in ["123", "12.5", "abc", "abc123", "  ", "Ⅻ"]:
    print(repr(text).ljust(8), text.isdigit(), text.isalpha(), text.isalnum(), text.isspace())
```

```output
'123'    True False True False
'12.5'   False False False False
'abc'    False True True False
'abc123' False False True False
'  '     False False False True
'Ⅻ'      False False True False
```

`"12.5".isdigit()` is `False`, and `isdigit`/`isnumeric` disagree on some Unicode characters. To check "is this a number?", try converting with `float()` and catch `ValueError`.

### Padding and alignment

```python
print("7".zfill(3), "42".rjust(6, "."), "left".ljust(8, "_") + "|", "mid".center(9, "*"))
```

```output
007 ....42 left____| ***mid***
```

### Method chaining

Because each method returns a new string, you can chain them — a very common cleaning pattern:

```python
raw_city = "   new YORK city  "
clean = raw_city.strip().lower().replace(" city", "").title()
print(clean)
```

```output
New York
```

## String formatting

There are three formatting styles you will meet in real code:

```python
name, score = "Ada", 0.9134
print(f"{name} scored {score:.1%}")              # 1. f-string (3.6+): use this
print("{} scored {:.1%}".format(name, score))    # 2. str.format: still common
print("%s scored %.1f%%" % (name, score * 100))  # 3. printf-style: legacy, but seen in logging
```

```output
Ada scored 91.3%
Ada scored 91.3%
Ada scored 91.3%
```

Use f-strings in new code. `str.format` is useful when the template is stored separately from the values (for example, in a config file). `%`-formatting appears in older code and in the `logging` module.

## F-strings

An **f-string** has an `f` prefix. Any expression inside `{...}` is evaluated at runtime and converted to text:

```python
items = ["pen", "ink"]
price = 2.5
print(f"{len(items)} items, total {price * len(items)}")
print(f"{items[0].upper()!r}")      # !r applies repr()
print(f"{price = }")                # = shows the expression too (3.8+): great for debugging
print(f"{{literal braces}}")        # doubled braces for literal { }
```

```output
2 items, total 5.0
'PEN'
price = 2.5
{literal braces}
```

### Format specifiers

After a colon, the **format spec** controls how the value is displayed: `{value:[fill][align][width][,][.precision][type]}`.

| Spec | Meaning | Example | Output |
| --- | --- | --- | --- |
| `.2f` | fixed-point, 2 decimals | `f"{3.14159:.2f}"` | `3.14` |
| `,` | thousands separator | `f"{1234567:,}"` | `1,234,567` |
| `,.2f` | both | `f"{1234.5:,.2f}"` | `1,234.50` |
| `.1%` | percentage | `f"{0.256:.1%}"` | `25.6%` |
| `.3e` | scientific | `f"{12345.678:.3e}"` | `1.235e+04` |
| `.3g` | significant figures | `f"{0.000123456:.3g}"` | `0.000123` |
| `>8` / `<8` / `^8` | right / left / centre in 8 characters | `f"{'x':>4}"` | `   x` |
| `08.2f` | zero-padded width 8 | `f"{3.5:08.2f}"` | `00003.50` |
| `+` | always show the sign | `f"{5:+}"` | `+5` |
| `d`, `b`, `x` | integer, binary, hex | `f"{255:x}"` | `ff` |
| dates | `strftime` codes | `f"{d:%Y-%m-%d}"` | `2024-03-15` |

```python
import datetime as dt

revenue = 1234567.891
growth = 0.0734
d = dt.date(2024, 3, 15)
print(f"Revenue: £{revenue:,.2f}")
print(f"Growth: {growth:+.1%}")
print(f"Report date: {d:%d %b %Y}")
width = 10
print(f"[{'right':>{width}}]")      # the width can itself be an expression
```

```output
Revenue: £1,234,567.89
Growth: +7.3%
Report date: 15 Mar 2024
[     right]
```

A table of results lines up neatly with width specs:

```python
rows = [("Electronics", 7748.05, 0.429), ("Home", 3533.91, 0.196), ("Sports", 3170.93, 0.175)]
print(f"{'Category':<12}{'Revenue':>12}{'Share':>8}")
for name, rev, share in rows:
    print(f"{name:<12}{rev:>12,.2f}{share:>8.1%}")
```

```output
Category         Revenue   Share
Electronics     7,748.05   42.9%
Home            3,533.91   19.6%
Sports          3,170.93   17.5%
```

> [!COMPARE]
> - **C#** interpolated strings `$"{revenue:N2}"` use .NET format strings (`N2`, `P1`, `C`); Python's equivalents are `,.2f`, `.1%` and a manual currency symbol.
> - **JavaScript** template literals `` `${x}` `` have no format specs; you call `x.toFixed(2)` or `Intl.NumberFormat`.

## Escape characters

A backslash inside a string literal starts an **escape sequence**:

| Escape | Meaning |
| --- | --- |
| `\n` | newline |
| `\t` | tab |
| `\\` | a literal backslash |
| `\'`, `\"` | a quote character |
| `\r` | carriage return |
| `\u00e9`, `\N{EURO SIGN}` | Unicode characters by code point or name |

```python
print("Name:\tAda\nRole:\tAnalyst")
print("C:\\Users\\ada")
print("caf\u00e9 costs \N{EURO SIGN}3")
print(len("\n"))          # one character, not two
```

```output
Name:	Ada
Role:	Analyst
C:\Users\ada
café costs €3
1
```

### Raw strings

Prefix a string with `r` to turn off escape processing. This is essential for **Windows paths** and **regular expressions**, which are full of backslashes:

```python
print(r"C:\new\temp")        # raw: backslashes kept
print("C:\new\temp")         # \n and \t are interpreted!
```

```output
C:\new\temp
C:
ew	emp
```

On Windows, prefer forward slashes (`"C:/data/file.csv"` works) or, better, `pathlib` (Phase 4).

### Multi-line strings

Triple-quoted strings keep line breaks. They are handy for SQL queries:

```python
query = """
SELECT customer_id, SUM(amount) AS total
FROM transactions
GROUP BY customer_id
"""
print(query.strip().splitlines()[0])
```

```output
SELECT customer_id, SUM(amount) AS total
```

> [!WARNING]
> Never build SQL by inserting user values into an f-string (`f"... WHERE name = '{name}'"`). It enables SQL injection. Use your database library's parameter placeholders (Phase 13).

## User input

`input(prompt)` prints the prompt, waits for the user to type a line, and returns it **as a string, without the trailing newline**. It always returns a `str`, even if the user types digits. This is the Python equivalent of `Console.ReadLine()`.

```python
name = input("What is your name? ")
age_text = input("How old are you? ")
age = int(age_text)                    # convert explicitly
print(f"Hi {name.strip().title()}, next year you will be {age + 1}.")
```

A run in a terminal looks like this (the user typed `  ada ` and `36`):

```text
What is your name?   ada
How old are you? 36
Hi Ada, next year you will be 37.
```

> [!TIP]
> In this app's playground, type input lines into the **stdin** box before pressing Run; each `input()` call reads the next line.

Robust programs validate input and ask again instead of crashing:

```python
def ask_int(prompt):
    while True:
        text = input(prompt)
        try:
            return int(text)
        except ValueError:
            print(f"{text!r} is not a whole number, try again.")
```

(`while` loops and `try`/`except` are covered in the next chapter and in Phase 4.) Data scientists rarely use `input()` in analysis code — data comes from files and databases — but it is the simplest way to practise converting and validating text, which is exactly what data cleaning is.

## Examples

### Basic: initials and a username

```python
full_name = "  grace   brewster hopper "
parts = full_name.split()
initials = "".join(p[0].upper() for p in parts)
username = (parts[0][0] + parts[-1]).lower()
print(parts, initials, username)
```

```output
['grace', 'brewster', 'hopper'] GBH ghopper
```

### Intermediate: parsing a log line

```python
log = "2024-03-15 14:02:11 | ERROR | payment-service | Timeout after 30s"
timestamp, level, service, message = [part.strip() for part in log.split("|")]
date, time = timestamp.split()
seconds = int(message.split()[-1].rstrip("s"))
print(date, level.lower(), service, seconds)
```

```output
2024-03-15 error payment-service 30
```

### Real-world Data Science: standardising messy product data

```python
raw = ["  iPhone 15 PRO ", "iphone 15 pro", "IPHONE-15-PRO", "Galaxy S24", " galaxy  s24"]

def normalise(name):
    name = name.strip().lower().replace("-", " ")
    return " ".join(name.split())          # collapse repeated spaces

cleaned = [normalise(n) for n in raw]
print(cleaned)
print(sorted(set(cleaned)))
```

```output
['iphone 15 pro', 'iphone 15 pro', 'iphone 15 pro', 'galaxy s24', 'galaxy s24']
['galaxy s24', 'iphone 15 pro']
```

Five raw spellings collapse into two products. In Pandas the same pipeline is `df["product"].str.strip().str.lower().str.replace("-", " ").str.split().str.join(" ")`.

## Comparisons with other languages

| Task | Python | C# | JavaScript |
| --- | --- | --- | --- |
| Length | `len(s)` | `s.Length` | `s.length` |
| Last character | `s[-1]` | `s[^1]` | `s.at(-1)` |
| Substring | `s[2:5]` | `s.Substring(2, 3)` / `s[2..5]` | `s.slice(2, 5)` |
| Reverse | `s[::-1]` | `new string(s.Reverse().ToArray())` | `[...s].reverse().join("")` |
| Trim | `s.strip()` | `s.Trim()` | `s.trim()` |
| Contains | `"x" in s` | `s.Contains("x")` | `s.includes("x")` |
| Find | `s.find("x")` (−1) | `s.IndexOf("x")` (−1) | `s.indexOf("x")` (−1) |
| Split | `s.split(",")` | `s.Split(',')` | `s.split(",")` |
| Join | `",".join(items)` | `string.Join(",", items)` | `items.join(",")` |
| Replace all | `s.replace("a", "b")` | `s.Replace("a", "b")` | `s.replaceAll("a", "b")` |
| Interpolation | `f"{x:.2f}"` | `$"{x:F2}"` | `` `${x.toFixed(2)}` `` |
| Raw string | `r"C:\temp"` | `@"C:\temp"` | ``String.raw`C:\temp` `` |
| Read a line | `input()` | `Console.ReadLine()` | `readline` module |

## Common mistakes

1. **Forgetting that methods return new strings:** `name.strip()` on its own line does nothing. Write `name = name.strip()`.
2. **Off-by-one slices:** the `stop` index is excluded. `s[0:3]` is three characters.
3. **Treating `strip(".csv")` as "remove suffix".** It removes any of those characters. Use `removesuffix`.
4. **Calling `join` on the list:** `items.join(",")` → `AttributeError`. It is `",".join(items)`.
5. **Joining non-strings:** convert first with `str()`.
6. **Using `input()` results as numbers** without converting them.
7. **Unescaped backslashes in Windows paths:** `"C:\new"` contains a newline. Use raw strings, forward slashes or `pathlib`.
8. **Building strings with `+=` in a big loop.** Collect the parts in a list and `"".join(parts)` at the end.
9. **Building SQL with f-strings** from user values (SQL injection).

## Under the hood

- **Immutability** makes strings hashable (usable as dict keys and set members) and safe to share between names.
- **Slicing creates a new string object** (copying characters). Pandas' `.str` methods loop over values in Python-level code, so very large text columns are slower than numeric ones. Arrow-backed string dtypes (`string[pyarrow]`) speed this up.
- **Interning:** CPython reuses identical identifier-like string constants, so `"abc" is "abc"` may be `True`. This is an optimisation, which is why you must compare strings with `==`, never `is`.
- **f-strings compile into efficient bytecode** (`FORMAT_VALUE`, `BUILD_STRING`), and are typically faster than `.format()` or `%`.
- **Encoding:** text in memory is Unicode code points; bytes on disk or over the network are encoded (usually UTF-8). `s.encode("utf-8")` → `bytes`; `b.decode("utf-8")` → `str`.

```python
s = "café"
b = s.encode("utf-8")
print(b, len(s), len(b))
print(b.decode("utf-8") == s)
```

```output
b'caf\xc3\xa9' 4 5
True
```

## Interview questions

1. **How do you reverse a string in Python?** `s[::-1]`: a slice with step −1.
2. **What is the difference between `find` and `index`?** Both return the first position. `find` returns −1 when not found; `index` raises `ValueError`.
3. **Why are Python strings immutable, and what does that imply?** It makes them hashable and safe to share. Every method returns a new string, so repeated `+=` in a loop is quadratic; use `"".join`.
4. **What does `"a,b,,c".split(",")` return?** `['a', 'b', '', 'c']`: empty fields are kept. `split()` with no argument discards empty strings and splits on whitespace runs.
5. **How would you format 1234567.891 as `1,234,567.89`?** `f"{x:,.2f}"`.
6. **What does `input()` return?** Always a `str` (without the newline). Convert and validate it.

## Summary

- Index with `s[i]` (0-based; negatives count from the end). Slice with `s[start:stop:step]`, where `stop` is exclusive and out-of-range bounds are clipped.
- Strings are immutable: methods return new strings. Chain them for cleaning: `.strip().lower().replace(...)`.
- Key methods: `strip`, `lower`/`upper`/`title`/`casefold`, `replace`, `split`/`join`, `startswith`/`endswith`, `find`/`count`, `removeprefix`/`removesuffix`.
- f-strings with format specs (`:,.2f`, `:.1%`, `:>10`) produce report-ready output. `{x = }` helps debugging.
- Escapes such as `\n` and `\t`; use raw strings `r"..."` for paths and regular expressions.
- `input()` always returns a string. Convert it explicitly and validate it.

**Next:** making decisions and repeating work with `if`, `match` and loops.
