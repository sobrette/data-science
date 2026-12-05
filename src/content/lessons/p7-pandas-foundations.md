## What, why and how

**What.** **Pandas** adds two labelled data structures to Python, built on NumPy:

- **Series**: a one-dimensional labelled array, like one column.
- **DataFrame**: a two-dimensional labelled table of columns that can each have a different type, like a spreadsheet or a SQL table.

This chapter covers creating them, reading data from CSV, Excel, JSON, Parquet and SQL, inspecting a new dataset, and selecting rows and columns with `[]`, `.loc` and `.iloc`.

**Why.** Pandas is the tool Data Scientists spend most of their working hours in. Loading, cleaning, joining, aggregating and reshaping data before any modelling happens is typically 60–80% of a project. Its API is large and full of near-synonyms (`[]` vs `.loc` vs `.iloc`, `df.col` vs `df["col"]`), so a clear mental model saves a great deal of confusion.

**How.** The mental model is simple: **a DataFrame is a dict of Series that share one index.** Everything in this chapter follows from that sentence. We build it up from Series, then load the real `transactions.csv` and practise inspecting and selecting.

> [!NOTE]
> Outputs come from Pandas 2.2 (the version in the browser playground). Pandas prints wide tables according to the display width, so your notebook may wrap columns differently.

## What is Pandas?

Pandas (from "panel data") is an open-source library created in 2008 by Wes McKinney while working in finance. It provides:

- labelled, heterogeneous tables with fast vectorised operations (NumPy underneath)
- readers and writers for CSV, Excel, JSON, Parquet, SQL, HTML, the clipboard and more
- missing-data handling, group-by, joins, reshaping, time series and string methods
- integration with Matplotlib (`df.plot`), scikit-learn (DataFrames as `X`) and statsmodels

## Why Data Scientists use Pandas

Compare a question about the transactions data answered with the `csv` module (Phase 4) and with Pandas:

```python
import csv
from collections import defaultdict

totals = defaultdict(float)
with open("transactions.csv", newline="") as f:
    for row in csv.DictReader(f):
        if row["amount"]:
            totals[row["category"]] += float(row["amount"])
print(sorted(totals.items(), key=lambda kv: -kv[1])[:3])

import pandas as pd
df = pd.read_csv("transactions.csv")
print(df.groupby("category")["amount"].sum().nlargest(3))
```

```output
[('Electronics', 7748.049999999998), ('Home', 3533.91), ('Sports', 3170.9299999999994)]
category
Electronics    7748.05
Home           3533.91
Sports         3170.93
Name: amount, dtype: float64
```

The Pandas version parses types, handles the missing amounts, groups, sums and sorts in two lines, and the result is a labelled object you can keep working with, plot or save.

| | Python lists and dicts | NumPy | Pandas |
| --- | --- | --- | --- |
| Column types | any per value | one dtype per array | one dtype **per column** |
| Labels | dict keys | positions only | **row index and column names** |
| Missing data | `None`, by hand | `nan` (floats only) | `NaN`/`NaT`/`<NA>`, handled by most methods |
| Typical size | thousands of rows | millions of numbers | millions of rows (in memory) |
| Best for | structure, configuration | numeric arrays, maths | tabular data analysis |

## Installing and importing Pandas

Pandas comes with Anaconda and the browser playground. Elsewhere:

```text
python -m pip install pandas
```

Optional extras unlock more formats: `openpyxl` (Excel), `pyarrow` (Parquet, and faster CSV and string handling), `sqlalchemy` (most databases).

## Understanding import pandas as pd

```python
import pandas as pd
import numpy as np

print(pd.__version__)
print(type(pd.DataFrame), type(pd.read_csv))
```

```output
2.2.0
<class 'type'> <class 'function'>
```

`pd` is the universal alias. `pd.DataFrame` and `pd.Series` are classes, while `pd.read_csv` and the other `pd.read_*` functions are module-level functions that return DataFrames.

> [!NOTE]
> Pandas 2.2 prints a `DeprecationWarning` on import if `pyarrow` is not installed: Pandas 3.0 will require it. The warning is harmless. Install `pyarrow` to silence it (the playground hides it).

## Series

A **Series** is a one-dimensional array of values with an **index**: a label for each position.

```python
import pandas as pd

s = pd.Series([120.5, 89.0, 230.25], index=["Mon", "Tue", "Wed"], name="revenue")
print(s)
print(s["Tue"], s.iloc[0])          # by label, by position
print(s.index.tolist(), s.values, s.dtype)
```

```output
Mon    120.50
Tue     89.00
Wed    230.25
Name: revenue, dtype: float64
89.0 120.5
['Mon', 'Tue', 'Wed'] [120.5   89.   230.25] float64
```

The printout shows the index on the left, the values on the right, and the name and dtype at the bottom. Without an explicit index, Pandas uses `0, 1, 2, …` (a `RangeIndex`).

Series behave like NumPy arrays (vectorised arithmetic, boolean masks, aggregations) **and** like dicts (lookup by label, `in` tests the index):

```python
import pandas as pd

s = pd.Series({"Mon": 120.5, "Tue": 89.0, "Wed": 230.25})
print(s * 1.2)
print(s[s > 100])
print(s.mean(), s.idxmax(), "Tue" in s, 89.0 in s)
```

```output
Mon    144.6
Tue    106.8
Wed    276.3
dtype: float64
Mon    120.50
Wed    230.25
dtype: float64
146.58333333333334 Wed True False
```

Note that `89.0 in s` is `False`. Like a dict, `in` checks the **labels**, not the values. Use `89.0 in s.values` for values.

### Index alignment

The most important Series behaviour, and the most surprising: arithmetic between two Series **aligns them by label**, not by position:

```python
import pandas as pd

budget = pd.Series({"Books": 1000, "Home": 3000, "Sports": 2500})
actual = pd.Series({"Home": 3533.91, "Books": 937.26, "Toys": 120.0})
print(actual - budget)
print((actual - budget).dropna().round(2))
print(actual.sub(budget, fill_value=0).round(2))
```

```output
Books     -62.74
Home      533.91
Sports       NaN
Toys         NaN
dtype: float64
Books    -62.74
Home     533.91
dtype: float64
Books      -62.74
Home       533.91
Sports   -2500.00
Toys       120.00
dtype: float64
```

The labels were matched even though they were in a different order, and labels present in only one Series produced `NaN`. This prevents a whole class of "rows were misaligned" bugs, but it surprises people who expect position-based arithmetic as in NumPy. Use `fill_value=` to treat missing labels as 0.

## DataFrames

A **DataFrame** is a table: an index for the rows, labels for the columns, and one Series per column, all sharing the row index.

```python
import pandas as pd

df = pd.DataFrame({
    "customer": ["Ada", "Grace", "Linus"],
    "orders": [3, 7, 1],
    "spend": [120.5, 890.0, 45.25],
    "vip": [False, True, False],
})
print(df)
print(df.shape, df.columns.tolist())
print(df.dtypes)
print(type(df["spend"]).__name__)
```

```output
  customer  orders   spend    vip
0      Ada       3  120.50  False
1    Grace       7  890.00   True
2    Linus       1   45.25  False
(3, 4) ['customer', 'orders', 'spend', 'vip']
customer     object
orders        int64
spend       float64
vip            bool
dtype: object
Series
```

Each column has its own dtype. `object` is Pandas' traditional dtype for strings (pointers to Python `str` objects). Selecting a single column returns a Series.

> [!COMPARE]
> A DataFrame is like a C# `DataTable`, a list of TypeScript records turned "sideways" (column-oriented), or a SQL table held in memory. Unlike a list of objects, data is stored **by column**, so `df["spend"].mean()` is a fast vectorised operation over one contiguous array.

## DataFrame indexes

The **index** labels the rows. By default it is a `RangeIndex` (0, 1, 2, …), but any column can become the index, which makes label-based lookups and alignment natural:

```python
import pandas as pd

df = pd.DataFrame({
    "customer_id": ["C001", "C002", "C003"],
    "name": ["Maya", "Finn", "Ava"],
    "segment": ["Small Business", "Enterprise", "Consumer"],
})
by_id = df.set_index("customer_id")
print(by_id)
print(by_id.loc["C002", "name"])
print(by_id.index.is_unique)
print(by_id.reset_index().columns.tolist())
```

```output
             name         segment
customer_id
C001         Maya  Small Business
C002         Finn      Enterprise
C003          Ava        Consumer
Finn
True
['customer_id', 'name', 'segment']
```

- `set_index(col)` moves a column into the index; `reset_index()` moves it back.
- Index labels **can repeat**. Check `df.index.is_unique` before relying on lookups that should return one row.
- Like most Pandas methods, `set_index` returns a **new** DataFrame; the original is unchanged unless you reassign it (`df = df.set_index(...)`).

## Creating DataFrames

```python
import pandas as pd
import numpy as np

from_dict = pd.DataFrame({"a": [1, 2], "b": ["x", "y"]})                   # dict of columns
from_records = pd.DataFrame([{"a": 1, "b": "x"}, {"a": 2, "c": True}])     # list of row dicts
from_array = pd.DataFrame(np.arange(6).reshape(2, 3), columns=["p", "q", "r"])
from_lists = pd.DataFrame([[1, "x"], [2, "y"]], columns=["a", "b"])

print(from_records)
print(from_array)
print(from_dict.equals(from_lists))
```

```output
   a    b     c
0  1    x   NaN
1  2  NaN  True
   p  q  r
0  0  1  2
1  3  4  5
True
```

A list of row dicts (as from a JSON API) is aligned on the keys, and missing keys become `NaN`. That is why column `a` stayed integer but `b` and `c` show `NaN`.

## Reading CSV files

`pd.read_csv` is the most-used function in the library. It infers column types, handles quoting, and treats empty fields as missing:

```python
import pandas as pd

df = pd.read_csv("transactions.csv")
print(df.shape)
print(df.head())
print(df.dtypes)
```

```output
(201, 6)
  transaction_id customer_id        date     category  amount payment_method
0          T0001        C001  2024-01-28        Books   11.76         paypal
1          T0002        C010  2024-07-21  Electronics  259.13         paypal
2          T0003        C008  2024-05-09         Home  180.36           card
3          T0004        C036  2024-03-05    Groceries   17.81  bank_transfer
4          T0005        C003  2024-11-16         Home  132.42         paypal
transaction_id     object
customer_id        object
date               object
category           object
amount            float64
payment_method     object
dtype: object
```

`amount` became `float64`. It has missing values, and `NaN` is a float. `date` is still `object` (text), because Pandas does not guess dates unless asked. The parameters you will use most:

```python
import pandas as pd

df = pd.read_csv(
    "transactions.csv",
    parse_dates=["date"],                    # convert to datetime64
    dtype={"category": "category"},          # memory-efficient categorical type
    usecols=["transaction_id", "date", "category", "amount"],
    index_col="transaction_id",
)
print(df.dtypes)
print(df.index[:3].tolist(), df["date"].min(), df["date"].max())
```

```output
date        datetime64[ns]
category          category
amount             float64
dtype: object
['T0001', 'T0002', 'T0003'] 2024-01-01 00:00:00 2024-12-28 00:00:00
```

| Parameter | Use |
| --- | --- |
| `sep=";"` / `sep="\t"` | other delimiters |
| `header=None`, `names=[...]` | files without a header row |
| `usecols=[...]` | read only some columns (faster, less memory) |
| `dtype={"zip": str}` | force types: keep leading zeros in IDs and postcodes! |
| `parse_dates=[...]` | parse date columns |
| `na_values=["n/a", "-"]` | extra markers for missing values |
| `encoding="cp1252"` | non-UTF-8 files |
| `nrows=1000` | peek at a huge file |
| `chunksize=100_000` | iterate over a huge file in DataFrame chunks |
| `thousands=","`, `decimal=","` | locale-formatted numbers |

```python
import pandas as pd
import io

raw = "zip,amount\n02134,1.234,50\n10001,n/a\n"
print(pd.read_csv(io.StringIO(raw)))                                   # naive read
fixed = pd.read_csv(io.StringIO("zip;amount\n02134;1.234,50\n10001;n/a\n"),
                    sep=";", dtype={"zip": str}, decimal=",", thousands=".", na_values=["n/a"])
print(fixed)
print(fixed.dtypes.to_dict())
```

```output
         zip  amount
2134   1.234    50.0
10001    NaN     NaN
     zip  amount
0  02134  1234.5
1  10001     NaN
{'zip': dtype('O'), 'amount': dtype('float64')}
```

The naive read went wrong **silently**. The comma inside the European-formatted number `1.234,50` produced three fields on a two-column line, so Pandas used the first field as the row index and shifted everything left: the postcode became an index label (losing its leading zero), `zip` holds part of the amount, and `amount` holds the cents. No error, no warning. **Always check `dtypes` and a few rows after loading.**

Writing is symmetric: `df.to_csv("out.csv", index=False)`. Pass `index=False` unless the index carries information; otherwise you get an unnamed extra column when you read the file back.

## Reading Excel files

```python
import pandas as pd

sales = pd.DataFrame({"region": ["North", "South"], "q1": [120, 95], "q2": [130, 101]})
targets = pd.DataFrame({"region": ["North", "South"], "target": [250, 210]})
with pd.ExcelWriter("report.xlsx") as xw:                  # needs openpyxl
    sales.to_excel(xw, sheet_name="sales", index=False)
    targets.to_excel(xw, sheet_name="targets", index=False)

print(pd.read_excel("report.xlsx", sheet_name="targets"))
sheets = pd.read_excel("report.xlsx", sheet_name=None)     # dict of all sheets
print(list(sheets), sheets["sales"].shape)
```

```output
  region  target
0  North     250
1  South     210
['sales', 'targets'] (2, 3)
```

Real-world spreadsheets rarely start at cell A1. `skiprows=`, `header=`, `usecols="B:F"` and `nrows=` let you read just the table, skipping titles and notes. Merged cells, colour-coded meaning and formulas do not survive the trip into Pandas. Treat Excel as an import/export format, not a database.

## Reading JSON files

```python
import pandas as pd
import json
import io

records = '[{"id": 1, "user": {"name": "Ada", "country": "UK"}, "items": 2},' \
          ' {"id": 2, "user": {"name": "Linus", "country": "FI"}, "items": 5}]'
print(pd.read_json(io.StringIO(records)))

flat = pd.json_normalize(json.loads(records))              # flatten nested objects
print(flat)

jsonl = '{"event": "view", "ms": 120}\n{"event": "buy", "ms": 340}\n'
print(pd.read_json(io.StringIO(jsonl), lines=True))
```

```output
   id                                user  items
0   1    {'name': 'Ada', 'country': 'UK'}      2
1   2  {'name': 'Linus', 'country': 'FI'}      5
   id  items user.name user.country
0   1      2       Ada           UK
1   2      5     Linus           FI
  event   ms
0  view  120
1   buy  340
```

`read_json` keeps nested objects as dicts inside cells. `pd.json_normalize` flattens them into dotted column names, the same transformation as the recursive `flatten` function in Phase 3. Use `lines=True` for JSON Lines.

## Reading Parquet files

**Parquet** is a compressed, **columnar**, typed binary format and the standard for analytical data (data lakes, Spark, BigQuery and Snowflake exports). Compared with CSV it:

- stores the dtypes, so there is no type guessing, and dates stay dates
- is typically 5–10× smaller
- reads much faster, especially when you need only some columns (`columns=[...]`)

```text
df.to_parquet("transactions.parquet")          # needs pyarrow (or fastparquet)
df = pd.read_parquet("transactions.parquet", columns=["date", "amount"])
```

Use Parquet for intermediate data in your own pipelines (`data/interim/`, `data/processed/`). Use CSV only when humans or spreadsheet tools need to read the file.

## Reading data from SQL databases

`pd.read_sql` runs a query and returns a DataFrame. For SQLite (built into Python), a standard `sqlite3` connection works. For PostgreSQL, MySQL, SQL Server and others, pass a SQLAlchemy engine.

```python
import sqlite3
import pandas as pd

con = sqlite3.connect(":memory:")
pd.read_csv("transactions.csv").to_sql("transactions", con, index=False)
pd.read_csv("customers.csv").to_sql("customers", con, index=False)

query = """
    SELECT c.segment, COUNT(*) AS orders, ROUND(SUM(t.amount), 2) AS revenue
    FROM transactions t JOIN customers c ON c.customer_id = t.customer_id
    WHERE t.amount IS NOT NULL AND t.date >= :start
    GROUP BY c.segment
    ORDER BY revenue DESC
"""
print(pd.read_sql(query, con, params={"start": "2024-07-01"}))
con.close()
```

```output
          segment  orders  revenue
0      Enterprise      42  4105.70
1  Small Business      37  2976.54
2        Consumer      24  2012.85
3            None       4   166.02
```

The fourth row, a `None` segment, is a data-quality finding: two customers in `customers.csv` have a blank segment, and SQL groups those `NULL`s together. Reports should show such a group explicitly rather than drop it silently.

Two rules carry over from software engineering:

1. **Use parameters** (`params=`), never f-strings, to put values into SQL. This prevents SQL injection and handles quoting.
2. **Push filtering and aggregation into the database** when the data is large. Transfer the result, not the raw table.

## Inspecting datasets

The first five minutes with any new dataset follow the same routine:

```python
import pandas as pd

df = pd.read_csv("transactions.csv", parse_dates=["date"])
print(df.shape)
df.info()
```

```output
(201, 6)
<class 'pandas.core.frame.DataFrame'>
RangeIndex: 201 entries, 0 to 200
Data columns (total 6 columns):
 #   Column          Non-Null Count  Dtype
---  ------          --------------  -----
 0   transaction_id  201 non-null    object
 1   customer_id     201 non-null    object
 2   date            201 non-null    datetime64[ns]
 3   category        201 non-null    object
 4   amount          196 non-null    float64
 5   payment_method  201 non-null    object
dtypes: datetime64[ns](1), float64(1), object(4)
memory usage: 9.6+ KB
```

`info()` shows each column's dtype and **non-null count**. `amount` has 196 non-null values out of 201, so 5 are missing. It also shows the memory usage. Then:

```python
import pandas as pd

df = pd.read_csv("transactions.csv", parse_dates=["date"])
print(df.describe().round(2))
print(df.describe(include="object"))
```

```output
                                date  amount
count                            201  196.00
mean   2024-07-04 05:51:02.686567168   92.19
min              2024-01-01 00:00:00    7.56
25%              2024-04-20 00:00:00   30.83
50%              2024-07-11 00:00:00   64.15
75%              2024-09-19 00:00:00  122.60
max              2024-12-28 00:00:00  525.20
std                              NaN   90.61
       transaction_id customer_id category payment_method
count             201         201      201            201
unique            200          40        6              3
top             T0119        C011    Books           card
freq                2          12       45             76
```

`describe()` summarises the numeric columns (count, mean, standard deviation, min, quartiles and max) and, with `include="object"`, the text columns (count, number of unique values, the most frequent value and its frequency). Two findings are already visible:

- The mean amount (92.19) is well above the median (64.15), so the amounts are right-skewed.
- `transaction_id` has only **200** unique values in 201 rows. ID `T0119` appears twice (`freq` 2), so it is not yet a valid key. The dataset contains one duplicated row on purpose, and the next chapter removes it.

```python
import pandas as pd

df = pd.read_csv("transactions.csv")
print(df["category"].value_counts())
print(df["payment_method"].value_counts(normalize=True).round(3))
print(df.isna().sum())
print(df.sample(3, random_state=1))
print(df["customer_id"].nunique(), "distinct customers")
```

```output
category
Books          45
Sports         36
Home           35
Electronics    33
Groceries      31
Clothing       21
Name: count, dtype: int64
payment_method
card             0.378
paypal           0.323
bank_transfer    0.299
Name: proportion, dtype: float64
transaction_id    0
customer_id       0
date              0
category          0
amount            5
payment_method    0
dtype: int64
    transaction_id customer_id        date     category  amount payment_method
97           T0098        C024  2024-07-27        Books   38.60  bank_transfer
117          T0118        C040  2024-06-17  Electronics  171.08         paypal
59           T0060        C009  2024-11-02        Books   22.74           card
40 distinct customers
```

| Method | Answers |
| --- | --- |
| `df.shape`, `len(df)` | how big is it? |
| `df.head()`, `df.tail()`, `df.sample(n)` | what do rows look like? (sample avoids the bias of the file's order) |
| `df.info()`, `df.dtypes` | are the types right? how much is missing? |
| `df.describe()` | ranges, centre and spread; impossible values (negative ages, prices of 0) |
| `s.value_counts()` | category frequencies and typos ("Books" vs "books") |
| `df.isna().sum()` | missing values per column |
| `s.nunique()`, `s.is_unique` | cardinality and keys |

## Selecting columns

```python
import pandas as pd

df = pd.read_csv("transactions.csv")
amounts = df["amount"]                       # one column -> Series
subset = df[["category", "amount"]]          # list of columns -> DataFrame
print(type(amounts).__name__, type(subset).__name__, subset.shape)
print(df.amount.equals(df["amount"]))        # attribute access works for simple names
print(df.filter(like="_id").columns.tolist())
print(df.select_dtypes("number").columns.tolist())
```

```output
Series DataFrame (201, 2)
True
['transaction_id', 'customer_id']
['amount']
```

Prefer `df["col"]` to `df.col`. Attribute access fails for names with spaces or names that clash with DataFrame methods (a column called `count`, `size` or `mean`), and it cannot create new columns. Note the **double brackets** for several columns: the outer brackets index, and the inner list names the columns.

## Selecting rows

Rows are selected with **boolean masks** (exactly as in NumPy), with slices, or with `.loc` and `.iloc`:

```python
import pandas as pd

df = pd.read_csv("transactions.csv")
big = df[df["amount"] > 300]
print(big[["transaction_id", "category", "amount"]])

books_card = df[(df["category"] == "Books") & (df["payment_method"] == "card")]
print(len(books_card))
print(df[df["category"].isin(["Books", "Groceries"])].shape)
print(df.nlargest(3, "amount")[["transaction_id", "amount"]])
```

```output
    transaction_id     category  amount
19           T0020  Electronics  487.18
35           T0036  Electronics  313.98
54           T0055  Electronics  383.09
61           T0062  Electronics  342.22
82           T0083  Electronics  314.01
89           T0090  Electronics  525.20
98           T0099  Electronics  391.00
129          T0129  Electronics  363.11
131          T0131  Electronics  319.58
134          T0134  Electronics  361.83
11
(76, 6)
   transaction_id  amount
89          T0090  525.20
19          T0020  487.18
98          T0099  391.00
```

Phase 6's rules apply: use `&`, `|`, `~` and parenthesise every comparison. `df[...]` with a boolean Series selects **rows**, while `df[...]` with a string or list selects **columns**. That double meaning is one reason `.loc` exists.

## loc versus iloc

`.loc` and `.iloc` are the explicit, unambiguous selectors. Both take `[rows, columns]`:

| | `.loc` | `.iloc` |
| --- | --- | --- |
| Selects by | **labels** (index values, column names) and boolean masks | **integer positions** (0-based) |
| Slice end | **inclusive** | exclusive (like Python) |
| Example | `df.loc["T0005", "amount"]` | `df.iloc[4, 4]` |

```python
import pandas as pd

df = pd.read_csv("transactions.csv", index_col="transaction_id")

print(df.loc["T0003"])                                   # one row by label -> Series
print(df.loc["T0002":"T0004", ["category", "amount"]])   # label slice: END INCLUDED
print(df.iloc[1:3, [2, 3]])                              # positions: end excluded
print(df.loc[df["amount"] > 400, "category"])            # mask + column
print(df.iloc[-1].name, df.iloc[0, 0])
```

```output
customer_id             C008
date              2024-05-09
category                Home
amount                180.36
payment_method          card
Name: T0003, dtype: object
                   category  amount
transaction_id
T0002           Electronics  259.13
T0003                  Home  180.36
T0004             Groceries   17.81
                   category  amount
transaction_id
T0002           Electronics  259.13
T0003                  Home  180.36
transaction_id
T0020    Electronics
T0090    Electronics
Name: category, dtype: object
T0200 C001
```

The inclusive label slice is deliberate. With labels such as dates, `df.loc["2024-01":"2024-03"]` should include March, and there is no obvious "next label" to stop before.

### Setting values safely

Always assign through `.loc` with both the row selector and the column in **one** call:

```python
import pandas as pd

df = pd.read_csv("transactions.csv")
df.loc[df["amount"] > 400, "flag"] = "review"                 # correct: one .loc call
print(df["flag"].value_counts(dropna=False))

subset = df[df["category"] == "Books"]
subset["amount_gbp"] = subset["amount"] * 0.79                # assigning into a filtered result
```

```output
flag
NaN       199
review      2
Name: count, dtype: int64
main.py:8: SettingWithCopyWarning:
A value is trying to be set on a copy of a slice from a DataFrame.
Try using .loc[row_indexer,col_indexer] = value instead

See the caveats in the documentation: https://pandas.pydata.org/pandas-docs/stable/user_guide/indexing.html#returning-a-view-versus-a-copy
  subset["amount_gbp"] = subset["amount"] * 0.79                # assigning into a filtered result
```

That `SettingWithCopyWarning` exists because `subset` might be a view or a copy of `df` (Phase 6). Pandas cannot tell whether you meant to change `df`. If you intend an independent table, say so with `.copy()`: `subset = df[df["category"] == "Books"].copy()`. Pandas 3.0 makes "copy-on-write" the default, which removes the ambiguity: derived DataFrames always behave as copies.

## Examples

### Basic: a Series of monthly sales

```python
import pandas as pd

sales = pd.Series([1058.29, 1897.04, 1356.06, 1006.97],
                  index=pd.period_range("2024-01", periods=4, freq="M"), name="revenue")
print(sales)
print(f"best: {sales.idxmax()} ({sales.max():,.2f}); growth Jan->Apr: {sales.iloc[-1] / sales.iloc[0] - 1:.1%}")
print(sales.pct_change().round(3))
```

```output
2024-01    1058.29
2024-02    1897.04
2024-03    1356.06
2024-04    1006.97
Freq: M, Name: revenue, dtype: float64
best: 2024-02 (1,897.04); growth Jan->Apr: -4.8%
2024-01      NaN
2024-02    0.793
2024-03   -0.285
2024-04   -0.257
Freq: M, Name: revenue, dtype: float64
```

### Intermediate: a first-look report for any CSV

Wrap the inspection routine in a reusable function that returns a DataFrame with one row per column. A function you can run on every new file is better than remembering ten commands:

```python
import pandas as pd

def profile(df: pd.DataFrame) -> pd.DataFrame:
    """One row per column: dtype, missing values, cardinality and an example value."""
    return pd.DataFrame({
        "dtype": df.dtypes.astype(str),
        "missing": df.isna().sum(),
        "missing_pct": (df.isna().mean() * 100).round(1),
        "unique": df.nunique(),
        "example": df.apply(lambda col: col.dropna().iloc[0] if col.notna().any() else None),
    })

for name in ["transactions.csv", "customers.csv"]:
    df = pd.read_csv(name)
    print(f"== {name}: {df.shape[0]} rows x {df.shape[1]} columns, {df.duplicated().sum()} duplicate rows")
    print(profile(df))
```

```output
== transactions.csv: 201 rows x 6 columns, 1 duplicate rows
                  dtype  missing  missing_pct  unique     example
transaction_id   object        0          0.0     200       T0001
customer_id      object        0          0.0      40        C001
date             object        0          0.0     151  2024-01-28
category         object        0          0.0       6       Books
amount          float64        5          2.5     195       11.76
payment_method   object        0          0.0       3      paypal
== customers.csv: 40 rows x 5 columns, 0 duplicate rows
              dtype  missing  missing_pct  unique         example
customer_id  object        0          0.0      40            C001
name         object        0          0.0      36      Maya Brown
city         object        0          0.0       8         Cardiff
signup_date  object        0          0.0      37      2023-09-05
segment      object        2          5.0       3  Small Business
```

The profile flags everything worth a second look:

- **`transactions.csv`**: one duplicate row, the 2.5% missing `amount`, and a `date` column still stored as text. Also, `unique` 195 is less than the 196 non-null amounts, because the duplicate repeats an amount.
- **`customers.csv`**: 5% missing `segment`, `signup_date` as text, and 36 distinct names for 40 customers. Names are not identifiers, which is why tables use IDs.

### Real-world Data Science: profiling the customers table

`customers.csv` is small, but it hides the kinds of problems real reference tables have. Inspection reveals them before they corrupt an analysis:

```python
import pandas as pd

customers = pd.read_csv("customers.csv", parse_dates=["signup_date"])

print(customers["city"].value_counts())
print("normalised:", customers["city"].str.strip().str.title().value_counts().to_dict())

print(customers[customers["segment"].isna()])
print(customers["segment"].value_counts(dropna=False))

print(customers["customer_id"].is_unique, customers["signup_date"].min().date(), customers["signup_date"].max().date())

tx = pd.read_csv("transactions.csv")
unknown = set(tx["customer_id"]) - set(customers["customer_id"])
never_bought = customers.loc[~customers["customer_id"].isin(tx["customer_id"]), "customer_id"].tolist()
print("transactions with unknown customer:", sorted(unknown))
print("customers with no transactions:", never_bought)
```

```output
city
Cardiff       9
Manchester    8
Leeds         8
Bristol       4
Glasgow       4
London        4
manchester    2
london        1
Name: count, dtype: int64
normalised: {'Manchester': 10, 'Cardiff': 9, 'Leeds': 8, 'London': 5, 'Bristol': 4, 'Glasgow': 4}
   customer_id        name     city signup_date segment
16        C017   Priya Lee   London  2023-06-24     NaN
33        C034  Noah Ahmed  Cardiff  2023-10-18     NaN
segment
Enterprise        17
Small Business    11
Consumer          10
NaN                2
Name: count, dtype: int64
True 2023-01-05 2023-12-16
transactions with unknown customer: []
customers with no transactions: []
```

What profiling found:

- **Inconsistent casing.** `manchester` and `london` are counted as separate cities. After `strip()` and `title()`, Manchester rises from 8 to 10 customers and becomes the largest city. A city-level report built on the raw column would have ranked the cities wrongly.
- **Two customers have no segment.** Decide explicitly whether to label them `"Unknown"`, infer the segment, or exclude them, and document the choice.
- **`customer_id` is unique**, and every transaction's customer exists in the table (and vice versa). Joins between the two tables will neither lose nor duplicate rows (next chapters).

None of these checks needed more than one line of Pandas. Running them before any analysis is what separates a trustworthy report from a plausible-looking one.

## Comparisons with other languages

| Task | Pandas | SQL | C# (LINQ) |
| --- | --- | --- | --- |
| Load | `pd.read_csv(path)` | `COPY`/import | CsvHelper → `List<T>` |
| Select columns | `df[["a", "b"]]` | `SELECT a, b` | `.Select(r => new { r.A, r.B })` |
| Filter rows | `df[df["a"] > 5]` / `df.query("a > 5")` | `WHERE a > 5` | `.Where(r => r.A > 5)` |
| Row by key | `df.loc[key]` | `WHERE id = key` | `.Single(r => r.Id == key)` |
| Row by position | `df.iloc[0]` | `LIMIT 1` (with `ORDER BY`) | `.First()` / `[0]` |
| Top n | `df.nlargest(3, "a")` | `ORDER BY a DESC LIMIT 3` | `.OrderByDescending(...).Take(3)` |
| Shape | `df.shape` | `COUNT(*)` | `.Count()` |
| Missing values | `NaN` / `NaT` / `<NA>` | `NULL` | `null` / `double.NaN` |

## Common mistakes

1. **Not checking `dtypes` after loading.** IDs lose leading zeros, numbers arrive as text, and dates stay strings.
2. **Single brackets for several columns** (`df["a", "b"]` raises `KeyError`). Use `df[["a", "b"]]`.
3. **`and`/`or` in filters** instead of `&`/`|`, and missing parentheses.
4. **Expecting `.loc` slices to exclude the end** as Python slices do.
5. **Chained assignment** (`df[mask]["col"] = x`), which may silently do nothing. Use `df.loc[mask, "col"] = x`.
6. **Forgetting that methods return new objects** (`df.set_index("id")` without reassigning).
7. **Position-based thinking with Series arithmetic**, then being surprised by `NaN` from index alignment.
8. **`to_csv` without `index=False`**, which produces an `Unnamed: 0` column on the next read.
9. **Attribute access for columns** (`df.count`) that collide with method names.
10. **Loading everything** from a huge file or table instead of `usecols`, `dtype`, `chunksize` or a SQL `WHERE`.

## Under the hood

- **Columns are arrays.** Each column is a NumPy array, or a Pandas *extension array* for nullable integers, categoricals, datetimes with time zones and Arrow-backed strings. A DataFrame groups columns of the same dtype into internal *blocks* (the BlockManager).
- **The Index** is its own immutable object (`RangeIndex`, `Index`, `DatetimeIndex`, `MultiIndex`) with a hash table for fast label lookups. Alignment is a join on index values, done in C.
- **`object` dtype** stores pointers to Python objects, so string columns are slow and memory-hungry. Pandas 2 can use Arrow-backed strings (`dtype="string[pyarrow]"`), and Pandas 3 makes them the default.
- **Copy-on-write** (optional in 2.x via `pd.options.mode.copy_on_write = True`, the default in 3.0) makes every derived object behave as a copy while sharing memory until one side is modified.

```python
import pandas as pd

df = pd.read_csv("transactions.csv")
print(type(df["amount"].values).__name__, df["amount"].values.dtype)
print(type(df.index).__name__, df.index)
print(df.memory_usage(deep=True).to_dict())
```

```output
ndarray float64
RangeIndex RangeIndex(start=0, stop=201, step=1)
{'Index': 132, 'transaction_id': 10854, 'customer_id': 10653, 'date': 11859, 'category': 11240, 'amount': 1608, 'payment_method': 11323}
```

The `object` columns dominate memory use: each short string is a full Python object. The `category` and `payment_method` columns would shrink dramatically as categoricals (next chapter).

## Interview questions

1. **What is the difference between a Series and a DataFrame?** A Series is a one-dimensional labelled array (one dtype); a DataFrame is a two-dimensional table of columns (each a Series, possibly of different dtypes) sharing a row index.
2. **Explain `loc` versus `iloc`.** `loc` selects by label (inclusive slices, boolean masks); `iloc` selects by integer position (exclusive slices).
3. **What is index alignment?** Operations between Series or DataFrames match rows by index label, not position; unmatched labels produce `NaN`.
4. **How do you inspect a new dataset?** `shape`, `head`/`sample`, `info` (dtypes and nulls), `describe` (numeric and categorical), `value_counts` for categories, `isna().sum()`, `nunique` and key checks.
5. **What causes `SettingWithCopyWarning`, and how do you fix it?** Assigning into an object that may be a view or a copy of another DataFrame (chained indexing). Use a single `.loc[rows, col] = value`, or call `.copy()` when you want an independent DataFrame.
6. **Why prefer Parquet over CSV for intermediate data?** It stores types, compresses well, and reads selected columns quickly.
7. **How would you load a 20 GB CSV?** Select columns (`usecols`), set compact `dtype`s, read in `chunksize` chunks and aggregate incrementally, or convert to Parquet or a database once and query that.

## Summary

- `import pandas as pd`. A **Series** is a labelled 1-D array; a **DataFrame** is a dict of Series sharing an **index**.
- Arithmetic **aligns on labels**. Use `fill_value=` for missing labels.
- Create DataFrames from dicts of columns, lists of row dicts or arrays. Read them with `read_csv` (`dtype`, `parse_dates`, `usecols`, `na_values`, `sep`), `read_excel`, `read_json`/`json_normalize`, `read_parquet` and `read_sql` (with `params=`).
- Inspect with `shape`, `head`, `sample`, `info`, `describe`, `value_counts`, `isna().sum()` and `nunique`.
- Select columns with `df["a"]` (Series) or `df[["a", "b"]]` (DataFrame), and rows with boolean masks. Use **`.loc`** for labels (inclusive) and **`.iloc`** for positions (exclusive).
- Assign with `df.loc[mask, "col"] = value`, and use `.copy()` for independent subsets.

**Next:** filtering, cleaning, transforming and aggregating with `groupby`.
