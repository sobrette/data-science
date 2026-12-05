## What, why and how

**What.** This chapter covers the parts of the standard library that move data in and out of Python:

- `open()` and the `with` statement for text files
- `pathlib` for paths
- the `csv` and `json` modules
- `datetime` for dates, times, durations and time zones

**Why.** Data Science starts and ends with files: raw CSV exports, JSON from APIs, configuration files, logs, model metadata and output reports. Pandas will eventually do most CSV work for you, but you still need the fundamentals:

- **Encodings.** Without them, a `UnicodeDecodeError` or `Ã©` mojibake will cost you an afternoon.
- **The `with` statement.** It guarantees that files are closed.
- **Paths.** Code with hard-coded paths breaks on a colleague's machine.
- **Dates.** They are the most bug-prone data type in analytics, especially time zones.

**How.** The chapter moves from raw text files to paths, then to structured formats (CSV, JSON), and finally to dates, which appear inside all of them.

> [!NOTE]
> The examples use the synthetic `transactions.csv` dataset, which is available in the playground's working directory. Files the examples write are created in the current directory.

## File handling

`open(path, mode, encoding=...)` returns a **file object**. The mode string says what you want to do:

| Mode | Meaning | If the file exists | If it does not exist |
| --- | --- | --- | --- |
| `"r"` (default) | read text | read from the start | `FileNotFoundError` |
| `"w"` | write text | **truncated (emptied!)** | created |
| `"a"` | append text | writes go to the end | created |
| `"x"` | exclusive create | `FileExistsError` | created |
| `"rb"`, `"wb"` | read/write **bytes** (images, pickles, Parquet) | as above | as above |
| `"r+"` | read and write | read from the start | `FileNotFoundError` |

> [!WARNING]
> `"w"` empties the file **as soon as it is opened**, before you write anything. Opening the wrong path with `"w"` destroys its contents. Use `"x"` when you must not overwrite.

### Text, bytes and encodings

On disk, files are **bytes**. Text mode decodes bytes into `str` using an **encoding**. If you do not pass one, Python uses a platform default, which is UTF-8 on Linux and macOS but historically a legacy code page (such as cp1252) on Windows. Always pass `encoding="utf-8"` explicitly for text files:

```python
text = "café, naïve, 😀"
with open("unicode.txt", "w", encoding="utf-8") as f:
    f.write(text)

with open("unicode.txt", "rb") as f:
    raw = f.read()
print(len(text), "characters ->", len(raw), "bytes")
print(raw[:6])

print(raw.decode("utf-8"))
print(raw.decode("latin-1")[:8])        # wrong encoding: mojibake, no error
try:
    raw.decode("ascii")
except UnicodeDecodeError as e:
    print("UnicodeDecodeError:", e.reason)
```

```output
14 characters -> 19 bytes
b'caf\xc3\xa9,'
café, naïve, 😀
cafÃ©, n
UnicodeDecodeError: ordinal not in range(128)
```

Decoding with the wrong encoding may **succeed silently** and produce garbage (`cafÃ©`). Excel on Windows often writes CSVs as `cp1252` or as UTF-8 with a byte-order mark; read those with `encoding="cp1252"` or `encoding="utf-8-sig"`.

## Understanding the with statement

The previous chapter introduced context managers. For files, `with` guarantees `f.close()` runs, flushing buffered writes to disk and releasing the operating system's file handle, even if an exception occurs inside the block:

```python
try:
    with open("log.txt", "w", encoding="utf-8") as f:
        f.write("started\n")
        raise ValueError("something failed mid-write")
except ValueError:
    pass

print(f.closed)
print(open("log.txt", encoding="utf-8").read(), end="")
```

```output
True
started
```

Without `with`, you need `try/finally` to be equally safe:

```text
f = open("log.txt", "w", encoding="utf-8")
try:
    f.write("started\n")
finally:
    f.close()
```

> [!COMPARE]
> `with open(...) as f:` is C#'s `using var f = File.OpenText(...)` and Node's `await using` or `try/finally` with `fh.close()`. Python writes are buffered, so a file that is never closed may be missing its last chunk of data.

## Reading text files

There are four ways to read, and the right one depends on file size:

```python
from pathlib import Path
Path("cities.txt").write_text("London\nParis\n\nTokyo\n", encoding="utf-8")

with open("cities.txt", encoding="utf-8") as f:
    whole = f.read()                 # 1. everything as one string
print(repr(whole))

with open("cities.txt", encoding="utf-8") as f:
    lines = f.readlines()            # 2. a list of lines, each ending in "\n"
print(lines)

with open("cities.txt", encoding="utf-8") as f:
    for line in f:                   # 3. iterate lazily: constant memory
        city = line.strip()
        if city:
            print(city.upper())

print(Path("cities.txt").read_text(encoding="utf-8").splitlines())   # 4. pathlib shortcut
```

```output
'London\nParis\n\nTokyo\n'
['London\n', 'Paris\n', '\n', 'Tokyo\n']
LONDON
PARIS
TOKYO
['London', 'Paris', '', 'Tokyo']
```

- `read()` and `readlines()` load the whole file into memory: fine for megabytes, not for gigabytes.
- Iterating over `f` streams one line at a time (the iterator protocol from the previous chapter). Use it for large files.
- Lines keep their trailing `"\n"`; `strip()` or `rstrip("\n")` removes it. `splitlines()` splits without keeping it.

## Writing text files

`write()` writes a string and does **not** add a newline. `print(..., file=f)` does:

```python
rows = [("London", 8.9), ("Paris", 2.1), ("Tokyo", 13.9)]

with open("population.txt", "w", encoding="utf-8") as f:
    f.write("city,millions\n")
    for city, pop in rows:
        f.write(f"{city},{pop}\n")

with open("population.txt", "a", encoding="utf-8") as f:
    print("Lagos,15.4", file=f)        # append mode adds to the end

print(open("population.txt", encoding="utf-8").read(), end="")
```

```output
city,millions
London,8.9
Paris,2.1
Tokyo,13.9
Lagos,15.4
```

`f.writelines(list_of_strings)` also exists, but it does not add newlines either.

> [!TIP]
> When a long job writes an important output file, write to a temporary file first (`report.csv.tmp`) and rename it when finished, using `Path.replace`. A crash then leaves either the old file or the complete new one, never a half-written file.

## Working with file paths

Paths are the main source of "works on my machine" bugs:

- **Separators.** Windows uses `\` and macOS/Linux use `/`. In normal Python strings, `\` also starts escape sequences: `"C:\new\data"` contains a newline character.
- **Relative paths** are resolved against the **current working directory** (the directory the program was started from), not the directory of the script. Notebooks use the notebook's directory, but scripts and schedulers often do not.
- **Absolute paths** such as `/Users/ada/Desktop/data.csv` only exist on one machine.

```python
import os
print(len("C:\new"), len(r"C:\new"))           # "\n" is ONE character: a newline
print("C:\new" == "C:" + "\n" + "ew")
print(os.path.join("data", "raw", "sales.csv").replace(os.sep, "/"))
```

```output
5 6
True
data/raw/sales.csv
```

A raw string (`r"..."`) keeps backslashes literally. Python 3.12 also emits a `SyntaxWarning: invalid escape sequence` for unknown escapes such as `"\d"`, but valid ones like `\n` and `\t` change your path silently.

The older `os.path` functions work on plain strings. Modern code uses `pathlib`.

## The pathlib module

`pathlib.Path` represents a path as an object with methods. The `/` operator joins parts using the correct separator for the platform:

```python
from pathlib import Path

data_dir = Path("data") / "raw"
file = data_dir / "sales_2024.csv"

print(file.as_posix())
print(file.name, "|", file.stem, "|", file.suffix)
print(file.parent.as_posix(), "|", file.with_suffix(".parquet").name)
print(file.exists())

data_dir.mkdir(parents=True, exist_ok=True)       # like mkdir -p
file.write_text("id,amount\n1,9.99\n", encoding="utf-8")
print(file.exists(), file.stat().st_size, "bytes")
print(file.read_text(encoding="utf-8").splitlines())
```

```output
data/raw/sales_2024.csv
sales_2024.csv | sales_2024 | .csv
data/raw | sales_2024.parquet
False
True 17 bytes
['id,amount', '1,9.99']
```

### Finding files with glob

```python
from pathlib import Path

base = Path("exports")
for month in ["2024-01", "2024-02", "2024-03"]:
    (base / month).mkdir(parents=True, exist_ok=True)
    (base / month / "orders.csv").write_text("id\n1\n", encoding="utf-8")
(base / "README.md").write_text("notes", encoding="utf-8")

print(sorted(p.as_posix() for p in base.glob("*.md")))
print(sorted(p.as_posix() for p in base.rglob("*.csv")))   # recursive
print(sorted(p.name for p in base.iterdir() if p.is_dir()))
```

```output
['exports/README.md']
['exports/2024-01/orders.csv', 'exports/2024-02/orders.csv', 'exports/2024-03/orders.csv']
['2024-01', '2024-02', '2024-03']
```

`glob` results come back in **arbitrary order** (whatever the file system returns), so call `sorted()` whenever order matters, for example when concatenating monthly files.

### Paths relative to your code, not to where you run from

A script that does `open("data/sales.csv")` works only when started from the project root. Anchor paths to the script's own location instead:

```text
from pathlib import Path

PROJECT_ROOT = Path(__file__).resolve().parent.parent     # e.g. src/load.py -> project root
DATA = PROJECT_ROOT / "data" / "raw" / "sales.csv"
```

`__file__` does not exist in notebooks. There, `Path.cwd()` is the notebook's folder, or you can keep the paths in a config file.

## Reading CSV files

CSV looks trivial ("split on commas") until a field contains a comma, a quote or a newline. The `csv` module handles the quoting rules correctly. Splitting on commas does not:

```python
import csv, io

line = 'T9,"Smith, Jane","She said ""hi""",12.50\n'
print(line.strip().split(","))                    # wrong
print(next(csv.reader(io.StringIO(line))))        # correct
```

```output
['T9', '"Smith', ' Jane"', '"She said ""hi"""', '12.50']
['T9', 'Smith, Jane', 'She said "hi"', '12.50']
```

`csv.reader` yields each row as a list of strings. `csv.DictReader` uses the header row and yields dicts:

```python
import csv

with open("transactions.csv", newline="", encoding="utf-8") as f:
    reader = csv.DictReader(f)
    print(reader.fieldnames)
    first = next(reader)
    print(first)
    print(type(first["amount"]))
```

```output
['transaction_id', 'customer_id', 'date', 'category', 'amount', 'payment_method']
{'transaction_id': 'T0001', 'customer_id': 'C001', 'date': '2024-01-28', 'category': 'Books', 'amount': '11.76', 'payment_method': 'paypal'}
<class 'str'>
```

Three rules for the `csv` module:

1. **Open with `newline=""`.** The `csv` module handles line endings itself, including newlines inside quoted fields. Without this, you can get blank lines on Windows.
2. **Every value is a string.** Convert types yourself, and handle missing values (empty strings).
3. Use `delimiter=";"` for semicolon-separated files (common in European locales) and `delimiter="\t"` for TSV.

```python
import csv

amounts, missing = [], 0
with open("transactions.csv", newline="", encoding="utf-8") as f:
    for row in csv.DictReader(f):
        if row["amount"] == "":
            missing += 1
        else:
            amounts.append(float(row["amount"]))

print(len(amounts), "parsed,", missing, "missing")
print(f"total = {sum(amounts):,.2f}, mean = {sum(amounts) / len(amounts):.2f}")
```

```output
196 parsed, 5 missing
total = 18,069.02, mean = 92.19
```

> [!DS]
> Pandas does all of this in one line, `pd.read_csv("transactions.csv")`, including type inference (`amount` becomes `float64`, and missing values become `NaN`). Learn the `csv` module anyway: it is what you use in lightweight scripts, AWS Lambda functions and situations where installing Pandas is not an option, and it explains what `read_csv`'s many parameters (`sep`, `quotechar`, `encoding`, `na_values`) are for.

## Writing CSV files

`csv.writer` writes lists, and `csv.DictWriter` writes dicts. Both quote fields when needed:

```python
import csv

rows = [
    {"customer": "Smith, Jane", "note": 'said "great"', "spend": 120.5},
    {"customer": "Lee", "note": "", "spend": 80},
]
with open("customers_out.csv", "w", newline="", encoding="utf-8") as f:
    writer = csv.DictWriter(f, fieldnames=["customer", "spend", "note"])
    writer.writeheader()
    writer.writerows(rows)

print(open("customers_out.csv", encoding="utf-8").read(), end="")
```

```output
customer,spend,note
"Smith, Jane",120.5,"said ""great"""
Lee,80,
```

The column order comes from `fieldnames`, not from the dicts. A dict key that is missing from `fieldnames` raises `ValueError`, unless you pass `extrasaction="ignore"`.

## Reading and writing JSON

JSON (JavaScript Object Notation) is the format of web APIs and many configuration files. The `json` module maps it onto Python types:

| JSON | Python |
| --- | --- |
| object `{}` | `dict` |
| array `[]` | `list` |
| string | `str` |
| number | `int` or `float` |
| `true` / `false` | `True` / `False` |
| `null` | `None` |

The function names are easy to mix up. The ones ending in **`s`** work with **strings**, and the others work with **files**:

| | to Python | from Python |
| --- | --- | --- |
| string | `json.loads(text)` | `json.dumps(obj)` |
| file | `json.load(f)` | `json.dump(obj, f)` |

```python
import json

payload = '{"model": "churn-v3", "auc": 0.871, "features": ["tenure", "spend"], "calibrated": true, "notes": null}'
meta = json.loads(payload)
print(meta["features"][0], meta["calibrated"], meta["notes"])

meta["trained_rows"] = 18_240
with open("model_meta.json", "w", encoding="utf-8") as f:
    json.dump(meta, f, indent=2)

with open("model_meta.json", encoding="utf-8") as f:
    again = json.load(f)
print(again == meta)
print(json.dumps({"b": 1, "a": [1, 2]}, sort_keys=True))
```

```output
tenure True None
True
{"a": [1, 2], "b": 1}
```

### What JSON cannot represent

JSON has no dates, sets, tuples, `Decimal`, NumPy types or `NaN` (in standard JSON). `json.dumps` raises `TypeError` for unsupported types. Tuples silently become lists. `NaN` is written as the non-standard token `NaN` unless you forbid it:

```python
import json
from datetime import date

print(json.dumps({"pair": (1, 2)}))
print(json.dumps({"value": float("nan")}))
try:
    json.dumps({"day": date(2024, 3, 1)})
except TypeError as e:
    print("TypeError:", e)
print(json.dumps({"day": date(2024, 3, 1)}, default=str))
```

```output
{"pair": [1, 2]}
{"value": NaN}
TypeError: Object of type date is not JSON serializable
{"day": "2024-03-01"}
```

`default=str` converts any unsupported object with `str()`. That is convenient for dates, but it loses type information: the date comes back as a string when you load the file.

### JSON Lines

Logs and large exports often use **JSON Lines** (`.jsonl`): one JSON object per line. The format streams well (it can be read line by line), and you can append to it without rewriting the file:

```python
import json

events = [{"user": "u1", "event": "view"}, {"user": "u2", "event": "buy", "amount": 30}]
with open("events.jsonl", "w", encoding="utf-8") as f:
    for e in events:
        f.write(json.dumps(e) + "\n")

with open("events.jsonl", encoding="utf-8") as f:
    parsed = [json.loads(line) for line in f]
print(parsed[1]["amount"], len(parsed))
```

```output
30 2
```

Pandas reads JSON Lines with `pd.read_json(path, lines=True)`.

## Working with dates and timestamps

The `datetime` module provides four main types:

| Type | Example | Represents |
| --- | --- | --- |
| `date` | `date(2024, 3, 1)` | a calendar day |
| `time` | `time(14, 30)` | a time of day |
| `datetime` | `datetime(2024, 3, 1, 14, 30)` | a day and a time |
| `timedelta` | `timedelta(days=7, hours=3)` | a duration |

### Parsing and formatting

Converting **str → datetime** is *parsing*: use `fromisoformat` for ISO 8601 strings, or `strptime` ("string **p**arse time") with a format. Converting **datetime → str** is *formatting*: use `isoformat` or `strftime` ("string **f**ormat time").

```python
from datetime import datetime, date

d = date.fromisoformat("2024-01-28")
ts = datetime.fromisoformat("2024-03-10T14:05:00")
uk = datetime.strptime("10/03/2024 14:05", "%d/%m/%Y %H:%M")
us = datetime.strptime("03/10/2024 2:05 PM", "%m/%d/%Y %I:%M %p")

print(d, d.year, d.month, d.isoweekday())
print(ts == uk == us)
print(ts.strftime("%A %d %B %Y, %H:%M"))
print(ts.strftime("%Y-%m"), ts.isoformat())
```

```output
2024-01-28 2024 1 7
True
Sunday 10 March 2024, 14:05
2024-03 2024-03-10T14:05:00
```

Common format codes:

| Code | Meaning | Example |
| --- | --- | --- |
| `%Y` / `%y` | 4- / 2-digit year | `2024` / `24` |
| `%m` | month 01–12 | `03` |
| `%d` | day 01–31 | `10` |
| `%H` / `%I` | hour 00–23 / 01–12 | `14` / `02` |
| `%M`, `%S` | minute, second | `05`, `00` |
| `%p` | AM/PM | `PM` |
| `%A` / `%a` | weekday name / abbreviation | `Sunday` / `Sun` |
| `%B` / `%b` | month name / abbreviation | `March` / `Mar` |
| `%j` | day of the year | `070` |

> [!WARNING]
> `"03/10/2024"` is 3 October in most of the world and 10 March in the US. A wrong format may parse **successfully** and give the wrong date; it fails only when the day exceeds 12. Agree on ISO 8601 (`YYYY-MM-DD`) for all data exchange: it is unambiguous and sorts correctly as text.

### Date arithmetic with timedelta

```python
from datetime import date, datetime, timedelta

signup = date(2024, 1, 31)
print(signup + timedelta(days=30))
print((date(2024, 3, 1) - signup).days, "days")       # 2024 is a leap year

start = datetime(2024, 3, 10, 9, 15)
end = datetime(2024, 3, 10, 17, 40)
dur = end - start
print(dur, dur.total_seconds() / 3600)
print(dur.seconds, dur.days)
```

```output
2024-03-01
30 days
8:25:00 8.416666666666666
30300 0
```

`timedelta` has no "months", because months have different lengths. "One month after 31 January" has no single correct answer. Pandas' `DateOffset` and `dateutil.relativedelta` provide calendar-aware month arithmetic.

> [!WARNING]
> `timedelta.seconds` is only the seconds **part** (0 to 86,399) after removing whole days. For the full duration, use `total_seconds()`. Mixing them up is a classic bug in "session length" calculations.

### Time zones

A `datetime` without time-zone information is **naive**; one with a `tzinfo` is **aware**. Naive datetimes are ambiguous: is `14:05` London time, server time or UTC? The safe approach:

1. Store and compute in **UTC**.
2. Convert to local time only for display or for local-calendar logic, such as "sales per local day".

```python
from datetime import datetime, timezone
from zoneinfo import ZoneInfo

utc_ts = datetime(2024, 3, 31, 0, 30, tzinfo=timezone.utc)
london = utc_ts.astimezone(ZoneInfo("Europe/London"))
tokyo = utc_ts.astimezone(ZoneInfo("Asia/Tokyo"))
print(london.isoformat(), london.tzname())
print(tokyo.isoformat())
print(london == tokyo)                                  # same instant

later = datetime(2024, 3, 31, 1, 30, tzinfo=timezone.utc).astimezone(ZoneInfo("Europe/London"))
print(later.isoformat(), later.tzname())                # clocks went forward at 01:00 UTC

naive = datetime(2024, 3, 31, 12, 0)
try:
    print(naive < utc_ts)
except TypeError as e:
    print("TypeError:", e)
```

```output
2024-03-31T00:30:00+00:00 GMT
2024-03-31T09:30:00+09:00
True
2024-03-31T02:30:00+01:00 BST
TypeError: can't compare offset-naive and offset-aware datetimes
```

- `datetime.now(timezone.utc)` gives the current time as an aware UTC datetime. Avoid `datetime.utcnow()`: it returns a **naive** value and is deprecated since Python 3.12.
- `zoneinfo` uses the IANA time-zone database (`Europe/London`, `America/New_York`). Never use fixed offsets like `+01:00` for places that observe daylight saving time.
- On Windows, `zoneinfo` needs the `tzdata` package: `pip install tzdata`.

> [!COMPARE]
> `datetime` corresponds to C#'s `DateTime`, `timedelta` to `TimeSpan`, and an aware datetime to `DateTimeOffset`. Python's **naive vs aware** split resembles C#'s `DateTimeKind.Unspecified` vs `Utc`. JavaScript's `Date` is always a UTC instant displayed in local time; Python has no implicit local-time conversion.

### Unix timestamps

Many APIs and log files use **Unix epoch** seconds (or milliseconds): the time elapsed since 1970-01-01 00:00 UTC.

```python
from datetime import datetime, timezone

epoch_ms = 1_710_079_500_000                   # from an API, in milliseconds
ts = datetime.fromtimestamp(epoch_ms / 1000, tz=timezone.utc)
print(ts.isoformat())
print(int(ts.timestamp()))
```

```output
2024-03-10T14:05:00+00:00
1710079500
```

Always pass `tz=timezone.utc` to `fromtimestamp`. Without it, Python converts to the machine's local time zone, so the same code gives different results on different servers.

## Examples

### Basic: a word frequency count from a text file

```python
from collections import Counter
from pathlib import Path
import re

Path("review.txt").write_text(
    "Great product. Great price!\nDelivery was slow, but the product is great.\n",
    encoding="utf-8",
)

words = Counter()
with open("review.txt", encoding="utf-8") as f:
    for line in f:
        words.update(re.findall(r"[a-z]+", line.lower()))

print(words.most_common(3))
```

```output
[('great', 3), ('product', 2), ('price', 1)]
```

### Intermediate: parsing messy timestamps from a log

Real logs mix formats. Try each known format in turn, and record what fails instead of crashing:

```python
from datetime import datetime, timezone

raw = [
    "2024-03-10T14:05:00Z",
    "2024-03-10 15:30:12",
    "10/03/2024 16:00",
    "1710086400",
    "yesterday",
]
FORMATS = ["%Y-%m-%d %H:%M:%S", "%d/%m/%Y %H:%M"]

def parse_ts(text):
    if text.isdigit():                                    # Unix seconds
        return datetime.fromtimestamp(int(text), tz=timezone.utc)
    try:
        dt = datetime.fromisoformat(text)                 # handles "Z" since 3.11
    except ValueError:
        for fmt in FORMATS:
            try:
                dt = datetime.strptime(text, fmt)
                break
            except ValueError:
                continue
        else:
            return None
    return dt if dt.tzinfo else dt.replace(tzinfo=timezone.utc)   # assume UTC

parsed = {t: parse_ts(t) for t in raw}
for text, dt in parsed.items():
    print(f"{text:<22} -> {dt.isoformat() if dt else 'UNPARSEABLE'}")
```

```output
2024-03-10T14:05:00Z   -> 2024-03-10T14:05:00+00:00
2024-03-10 15:30:12    -> 2024-03-10T15:30:12+00:00
10/03/2024 16:00       -> 2024-03-10T16:00:00+00:00
1710086400             -> 2024-03-10T16:00:00+00:00
yesterday              -> UNPARSEABLE
```

Note the documented assumption that naive timestamps are UTC. Make such assumptions explicit in code, and confirm them with whoever produces the data. The `for ... else` (Phase 1) returns `None` only when no format matched.

### Real-world Data Science: a monthly revenue report

Read the transactions CSV, aggregate revenue by month, then write the results as CSV (for spreadsheets) and as JSON with metadata (for a dashboard or another program):

```python
import csv
import json
from collections import defaultdict
from datetime import date, datetime, timezone
from pathlib import Path

src = Path("transactions.csv")
out_dir = Path("reports")
out_dir.mkdir(exist_ok=True)

revenue, orders, skipped = defaultdict(float), defaultdict(int), 0
with src.open(newline="", encoding="utf-8") as f:
    for row in csv.DictReader(f):
        if not row["amount"]:
            skipped += 1
            continue
        month = date.fromisoformat(row["date"]).strftime("%Y-%m")
        revenue[month] += float(row["amount"])
        orders[month] += 1

months = sorted(revenue)
with (out_dir / "monthly_revenue.csv").open("w", newline="", encoding="utf-8") as f:
    w = csv.writer(f)
    w.writerow(["month", "orders", "revenue", "avg_order"])
    for m in months:
        w.writerow([m, orders[m], round(revenue[m], 2), round(revenue[m] / orders[m], 2)])

summary = {
    "source": src.name,
    "generated_at": datetime(2024, 12, 31, 9, 0, tzinfo=timezone.utc).isoformat(),
    "rows_skipped_missing_amount": skipped,
    "best_month": max(months, key=revenue.get),
    "total_revenue": round(sum(revenue.values()), 2),
}
(out_dir / "summary.json").write_text(json.dumps(summary, indent=2), encoding="utf-8")

print((out_dir / "monthly_revenue.csv").read_text(encoding="utf-8"), end="")
print((out_dir / "summary.json").read_text(encoding="utf-8"))
```

```output
month,orders,revenue,avg_order
2024-01,12,1058.29,88.19
2024-02,16,1897.04,118.56
2024-03,13,1356.06,104.31
2024-04,12,1006.97,83.91
2024-05,16,1344.65,84.04
2024-06,20,2144.9,107.24
2024-07,26,1717.61,66.06
2024-08,20,1942.43,97.12
2024-09,18,2289.22,127.18
2024-10,14,906.11,64.72
2024-11,14,1102.14,78.72
2024-12,15,1303.6,86.91
{
  "source": "transactions.csv",
  "generated_at": "2024-12-31T09:00:00+00:00",
  "rows_skipped_missing_amount": 5,
  "best_month": "2024-09",
  "total_revenue": 18069.02
}
```

July had the most orders (26) but the lowest average order apart from October, while September earned the most revenue from fewer, larger orders. Order count and revenue tell different stories, so report both. The monthly totals sum to 18,069.02, matching the total computed earlier in this chapter: a quick reconciliation check worth doing in every report.

The fixed `generated_at` keeps this example's output reproducible; in a real pipeline, use `datetime.now(timezone.utc)`. Note that the JSON records how many rows were skipped. Reports should always say what was left out.

## Comparisons with other languages

| Task | Python | C# | JavaScript (Node) |
| --- | --- | --- | --- |
| Read a whole file | `Path(p).read_text(encoding="utf-8")` | `File.ReadAllText(p)` | `fs.readFileSync(p, "utf8")` |
| Stream lines | `for line in open(p)` | `File.ReadLines(p)` | `readline` interface |
| Guaranteed close | `with open(...) as f` | `using` | `try/finally`, `await using` |
| Path joining | `Path("a") / "b"` | `Path.Combine("a", "b")` | `path.join("a", "b")` |
| CSV | `csv` module | CsvHelper (third-party) | csv-parse (third-party) |
| JSON | `json.loads` / `json.dumps` | `JsonSerializer.Deserialize` / `Serialize` | `JSON.parse` / `JSON.stringify` |
| Date / duration | `datetime` / `timedelta` | `DateTime` / `TimeSpan` | `Date` / milliseconds |
| Time zones | `zoneinfo.ZoneInfo` | `TimeZoneInfo` | `Intl` / Temporal |

## Common mistakes

1. **Omitting `encoding="utf-8"`.** The code works on your Mac and fails on a Windows server.
2. **Opening a file with `"w"` when you meant `"a"`**, which wipes the file.
3. **Forgetting `newline=""`** with the `csv` module, which produces blank lines between rows on Windows.
4. **Splitting CSV lines on commas** instead of using `csv` or Pandas, which breaks on quoted fields.
5. **Treating CSV values as numbers.** `csv` returns strings, so `"10" > "9"` is `False`. Convert explicitly.
6. **Confusing `json.load`/`json.loads`** (file vs string).
7. **Hard-coded absolute paths and backslashes** (`"C:\new\data"`). Use `pathlib` and paths relative to the project.
8. **Relying on `glob` order** when concatenating files. Sort the results.
9. **Ambiguous date formats** (`03/04/2024`). Use ISO 8601.
10. **Naive datetimes and `datetime.utcnow()`.** Use aware UTC datetimes, and convert to local time only for display.
11. **Using `timedelta.seconds` instead of `total_seconds()`.**

## Under the hood

- **The I/O stack.** `open()` in text mode builds three layers: a `FileIO` (raw bytes via operating-system calls), a `BufferedReader` or `BufferedWriter` (an 8 KB buffer to reduce system calls) and a `TextIOWrapper` (decoding and newline translation). Binary mode skips the text layer.
- **Newline translation.** In text mode, Python converts `\r\n` to `\n` when reading and `\n` to the platform's line ending when writing. The `csv` module manages line endings itself, which is why it wants `newline=""`.
- **Buffering.** Data written with `write()` sits in memory until the buffer fills, `flush()` is called or the file is closed. A crashed process can lose unflushed data.
- **`datetime` internals.** A `datetime` stores its fields (year through microsecond) plus an optional `tzinfo` object; `zoneinfo` loads the transition rules for a zone (DST changes, historical offsets) from the system's IANA database or the `tzdata` package.

```python
f = open("transactions.csv", encoding="utf-8")
print(type(f).__name__, "->", type(f.buffer).__name__, "->", type(f.buffer.raw).__name__)
print(f.encoding, f.buffer.raw.mode)
f.close()
```

```output
TextIOWrapper -> BufferedReader -> FileIO
utf-8 rb
```

## Interview questions

1. **Why use `with open(...)` instead of `open()` and `close()`?** It guarantees the file is closed, with buffers flushed and the handle released, even if an exception occurs.
2. **How would you read a 20 GB text file?** Iterate over the file object line by line (or in chunks) and process incrementally. Never call `read()` or `readlines()` on it.
3. **What is the difference between `json.load` and `json.loads`?** `load` reads from a file object; `loads` parses a string.
4. **Why should you not parse CSV with `line.split(",")`?** Fields can contain quoted commas, escaped quotes and newlines. The `csv` module and Pandas implement the quoting rules.
5. **What are naive and aware datetimes? How should timestamps be stored?** Naive datetimes have no time zone; aware ones do. Store and compute in UTC with aware datetimes, and convert to local zones only for display or local-calendar logic.
6. **Why use `pathlib`?** Path objects join with `/` portably, expose name, stem, suffix and parent, and provide `exists`, `glob`, `mkdir` and `read_text`, avoiding string manipulation and platform-specific separators.
7. **What is a common cause of `UnicodeDecodeError`, and how do you fix it?** Reading a file with the wrong encoding, such as a cp1252 Excel export read as UTF-8. Find out the real encoding and pass it, for example `encoding="cp1252"` or `"utf-8-sig"`.

## Summary

- Open files with `with open(path, mode, encoding="utf-8")`. Modes: `r`, `w` (truncates!), `a`, `x`, plus `b` for bytes.
- Read small files with `read()`, and stream large ones with `for line in f`. `write()` adds no newline.
- Use **`pathlib.Path`** for paths: `/` joins, `.name`, `.stem`, `.suffix`, `.parent`, `.glob()`, `.mkdir(parents=True, exist_ok=True)`. Anchor paths to the project, not to the current directory.
- Use the **`csv`** module (`newline=""`) for CSV: every value is a string, and quoting is handled for you.
- Use **`json`**: `load`/`dump` for files, `loads`/`dumps` for strings. JSON has no dates, sets, tuples or NaN. Use JSON Lines for logs and streams.
- **Dates**: parse with `fromisoformat`/`strptime`, format with `isoformat`/`strftime`, compute with `timedelta`. Store timestamps as aware UTC values and convert with `zoneinfo`.

**Next:** exceptions, debugging and logging.
