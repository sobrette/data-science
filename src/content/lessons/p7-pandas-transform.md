## What, why and how

**What.** This chapter covers the everyday transformation toolkit of Pandas:

- **filtering** and **sorting**
- **calculated and modified columns**
- **removing** rows and columns
- **data types and conversion**
- **missing values** and **duplicate records**
- **string**, **categorical** and **date/time** operations
- **GroupBy** with **aggregation** and **transform**
- `map` and `apply`, and when to avoid them in favour of **vectorised operations**

**Why.** Raw data is never analysis-ready. The previous chapter's inspection of `transactions.csv` and `customers.csv` found:

- a duplicated transaction
- missing amounts
- dates stored as text
- inconsistent city casing
- blank segments

Real datasets have the same problems at a much larger scale. Cleaning them correctly, then answering questions with `groupby`, is the core daily work of a data analyst or scientist. It is also where the most consequential bugs hide.

**How.** We clean the two datasets step by step. Each technique is introduced where it is needed, and the chapter ends with a complete cleaning and analysis script.

## Filtering data

Boolean masks (previous chapter) are the foundation. Pandas adds readable helpers:

```python
import pandas as pd

df = pd.read_csv("transactions.csv")

mid = df[df["amount"].between(50, 100)]                     # inclusive on both ends
leisure = df[df["category"].isin(["Books", "Sports"])]
not_card = df[~df["payment_method"].eq("card")]
q = df.query("amount > 300 and payment_method == 'paypal'")  # SQL-like string expression
limit = 400
q2 = df.query("amount > @limit")                            # @ refers to a Python variable

print(len(mid), len(leisure), len(not_card))
print(q[["transaction_id", "category", "amount"]])
print(q2["transaction_id"].tolist())
```

```output
63 81 125
    transaction_id     category  amount
129          T0129  Electronics  363.11
131          T0131  Electronics  319.58
['T0020', 'T0090']
```

`query` is concise for interactive work, and it uses `and`/`or`/`not`, because it parses its own expression language. Masks are more flexible in code, because they can be built up step by step, stored and combined.

```widget
dataframe-filter
```

## Sorting data

```python
import pandas as pd

df = pd.read_csv("transactions.csv")
cols = ["transaction_id", "category", "amount"]

print(df.sort_values("amount", ascending=False)[cols].head(3))
print(df.sort_values(["category", "amount"], ascending=[True, False])[cols].head(4))
print(df.sort_values("amount", na_position="first")[cols].head(2))
print(df.sort_index(ascending=False).index[:3].tolist())
```

```output
   transaction_id     category  amount
89          T0090  Electronics  525.20
19          T0020  Electronics  487.18
98          T0099  Electronics  391.00
    transaction_id category  amount
196          T0196    Books   88.17
97           T0098    Books   38.60
132          T0132    Books   34.89
104          T0105    Books   33.20
   transaction_id     category  amount
36          T0037  Electronics     NaN
73          T0074        Books     NaN
[200, 199, 198]
```

Missing values sort **last** by default, whatever the direction; `na_position="first"` brings them to the top. Sorting by several columns takes a list, with a matching list for `ascending`. Sorting returns a new DataFrame, and the original row labels travel with their rows.

## Creating calculated columns

```python
import pandas as pd

df = pd.read_csv("transactions.csv")
df["amount_gbp"] = (df["amount"] * 0.79).round(2)          # vectorised arithmetic
df["is_large"] = df["amount"] > 200
df["category_upper"] = df["category"].str.upper()

# assign() returns a new DataFrame, which is convenient in method chains
out = df.assign(
    vat=lambda d: (d["amount"] * 0.2).round(2),
    gross=lambda d: d["amount"] + d["vat"],                # can use columns created just above
)
print(out[["amount", "amount_gbp", "is_large", "vat", "gross"]].head(3))
```

```output
   amount  amount_gbp  is_large    vat   gross
0   11.76        9.29     False   2.35   14.11
1  259.13      204.71      True  51.83  310.96
2  180.36      142.48     False  36.07  216.43
```

Inside `assign`, a `lambda d:` receives the DataFrame **as it is at that point in the chain**, so later columns can use earlier ones. NaN propagates through arithmetic, so a missing `amount` gives a missing `vat`.

### Conditional columns

```python
import numpy as np
import pandas as pd

df = pd.read_csv("transactions.csv")
df["size"] = np.where(df["amount"] >= 100, "large", "small")           # two outcomes
df["band"] = pd.cut(df["amount"], bins=[0, 25, 100, 250, np.inf],
                    labels=["<25", "25-100", "100-250", "250+"])       # numeric ranges -> bins
df["quartile"] = pd.qcut(df["amount"], q=4, labels=["Q1", "Q2", "Q3", "Q4"])  # equal-count bins

print(df["band"].value_counts(sort=False, dropna=False))
print(df.groupby("quartile", observed=True)["amount"].agg(["min", "max", "count"]))
print(df.loc[df["amount"].isna(), ["amount", "size", "band"]].head(2))
```

```output
band
<25        42
25-100     96
100-250    44
250+       14
NaN         5
Name: count, dtype: int64
             min     max  count
quartile
Q1          7.56   29.65     49
Q2         31.22   63.73     49
Q3         64.57  121.13     49
Q4        127.02  525.20     49
    amount   size band
36     NaN  small  NaN
73     NaN  small  NaN
```

Note the trap in the last lines: `np.where` labelled the missing amounts **"small"**, because `NaN >= 100` is False. `pd.cut` correctly leaves them as missing. Always decide explicitly what conditional logic should do with missing values.

## Modifying columns

```python
import pandas as pd

df = pd.read_csv("customers.csv")
df = df.rename(columns={"signup_date": "signed_up", "segment": "customer_segment"})
df["city"] = df["city"].str.strip().str.title()                   # overwrite a column
df["customer_segment"] = df["customer_segment"].replace({"Small Business": "SMB"})
df.columns = df.columns.str.upper()                              # transform all names
print(df.head(3))
print(df["CITY"].value_counts().to_dict())
```

```output
  CUSTOMER_ID         NAME        CITY   SIGNED_UP CUSTOMER_SEGMENT
0        C001   Maya Brown     Cardiff  2023-09-05              SMB
1        C002  Finn Taylor     Cardiff  2023-06-07       Enterprise
2        C003    Omar Khan  Manchester  2023-07-20              SMB
{'Manchester': 10, 'Cardiff': 9, 'Leeds': 8, 'London': 5, 'Bristol': 4, 'Glasgow': 4}
```

## Removing rows and columns

```python
import pandas as pd

df = pd.read_csv("transactions.csv")
print(df.drop(columns=["payment_method"]).shape)          # drop columns by name
print(df.drop(index=[0, 1]).shape)                        # drop rows by index label
print(df.dropna(subset=["amount"]).shape)                 # drop rows missing 'amount'
print(df[df["category"] != "Groceries"].shape)            # "drop" by filtering
print(df.drop_duplicates().shape)                         # exact duplicate rows
```

```output
(201, 5)
(199, 6)
(196, 6)
(170, 6)
(200, 6)
```

All of these return new DataFrames. `inplace=True` exists, but it is discouraged: it makes chaining impossible and usually saves no memory. Reassign instead (`df = df.dropna(...)`).

## Data types and conversion

Correct dtypes are a prerequisite for correct analysis: text cannot be summed, and string dates sort only by accident.

```python
import pandas as pd

raw = pd.DataFrame({
    "price": ["12.50", "8", "n/a", "1,200.00"],
    "qty": ["3", "1", "2", "x"],
    "day": ["2024-03-01", "2024-03-02", "not a date", "2024-03-04"],
})
print(raw.dtypes.to_dict())

clean = raw.assign(
    price=pd.to_numeric(raw["price"].str.replace(",", ""), errors="coerce"),
    qty=pd.to_numeric(raw["qty"], errors="coerce").astype("Int64"),      # nullable integer
    day=pd.to_datetime(raw["day"], errors="coerce"),
)
print(clean)
print(clean.dtypes.to_dict())
try:
    raw["qty"].astype(int)
except ValueError as e:
    print("ValueError:", e)
```

```output
{'price': dtype('O'), 'qty': dtype('O'), 'day': dtype('O')}
    price   qty        day
0    12.5     3 2024-03-01
1     8.0     1 2024-03-02
2     NaN     2        NaT
3  1200.0  <NA> 2024-03-04
{'price': dtype('float64'), 'qty': Int64Dtype(), 'day': dtype('<M8[ns]')}
ValueError: invalid literal for int() with base 10: 'x'
```

- `pd.to_numeric(..., errors="coerce")` turns unparseable values into `NaN` instead of failing. Then **count** how many were coerced, so bad data is not silently hidden.
- `"Int64"` (capital I) is Pandas' **nullable integer** dtype: integers plus `<NA>`. Plain `int64` cannot hold missing values.
- `pd.to_datetime(..., errors="coerce")` produces `NaT` ("not a time") for bad dates. Pass `format="%d/%m/%Y"` for ambiguous formats (Phase 4).

## Missing values

Pandas uses `NaN` (floats), `NaT` (datetimes) and `<NA>` (nullable dtypes), and `isna()` detects all three. Unlike NumPy, **most Pandas aggregations skip missing values by default**:

```python
import pandas as pd

df = pd.read_csv("transactions.csv")
a = df["amount"]
print(a.isna().sum(), a.notna().sum())
print(a.sum().round(2), a.mean().round(2), a.count())          # NaN skipped
print(round(a.mean(skipna=False), 2))
print(a.to_numpy().mean())                                       # NumPy does not skip
print(df[a.isna()][["transaction_id", "category", "amount"]])
```

```output
5 196
18069.02 92.19 196
nan
nan
    transaction_id     category  amount
36           T0037  Electronics     NaN
73           T0074        Books     NaN
110          T0111         Home     NaN
148          T0148    Groceries     NaN
185          T0185  Electronics     NaN
```

### Strategies

| Strategy | Code | When |
| --- | --- | --- |
| Drop rows | `df.dropna(subset=["amount"])` | few missing values, missing at random, not needed for the analysis |
| Fill with a constant | `fillna(0)`, `fillna("Unknown")` | the missing value has a real meaning (no purchase = 0; unknown category) |
| Fill with a statistic | `fillna(s.median())` | numeric features for modelling (fit on training data only!) |
| Fill within groups | `groupby(...)["x"].transform("median")` | the statistic differs by group |
| Forward/backward fill | `ffill()`, `bfill()` | time series where the last known value persists (prices, status) |
| Interpolate | `interpolate()` | smooth numeric time series |
| Flag and keep | `df["amount_missing"] = df["amount"].isna()` | when "missing" itself carries information |

```python
import pandas as pd

df = pd.read_csv("transactions.csv")
cat_median = df.groupby("category")["amount"].transform("median")
df["amount_filled"] = df["amount"].fillna(cat_median)
df["amount_missing"] = df["amount"].isna()
print(df.loc[df["amount_missing"], ["transaction_id", "category", "amount_filled"]])

ts = pd.Series([10.0, None, None, 16.0, None], index=pd.date_range("2024-01-01", periods=5))
print(pd.DataFrame({"raw": ts, "ffill": ts.ffill(), "interpolated": ts.interpolate()}))
```

```output
    transaction_id     category  amount_filled
36           T0037  Electronics        226.030
73           T0074        Books         18.625
110          T0111         Home         89.700
148          T0148    Groceries         39.495
185          T0185  Electronics        226.030
             raw  ffill  interpolated
2024-01-01  10.0   10.0          10.0
2024-01-02   NaN   10.0          12.0
2024-01-03   NaN   10.0          14.0
2024-01-04  16.0   16.0          16.0
2024-01-05   NaN   16.0          16.0
```

Filling a missing Electronics amount with the Electronics median (rather than the overall median) respects the large differences between categories. Imputation is an **assumption**: report it, and test whether conclusions change without it.

## Duplicate records

```python
import pandas as pd

df = pd.read_csv("transactions.csv")
print(df.duplicated().sum(), "exact duplicate rows")
print(df[df.duplicated(keep=False)])                                   # show all copies
print(df.duplicated(subset=["transaction_id"]).sum(), "duplicate IDs")

clean = df.drop_duplicates()
print(len(df), "->", len(clean), "rows;", clean["transaction_id"].is_unique)
print(f"revenue {df['amount'].sum():,.2f} -> {clean['amount'].sum():,.2f}")
```

```output
1 exact duplicate rows
    transaction_id customer_id        date  category  amount payment_method
118          T0119        C036  2024-02-04  Clothing  135.64         paypal
120          T0119        C036  2024-02-04  Clothing  135.64         paypal
1 duplicate IDs
201 -> 200 rows; True
revenue 18,069.02 -> 17,933.38
```

Every earlier total in this course (18,069.02) included the duplicate order once too often. Here it inflated revenue by 135.64; in real systems, duplicated events (double-submitted forms, retried API calls, re-run loads) can inflate metrics by much more. Decide what *defines* a duplicate:

- **Exact duplicates** (every column identical) are usually safe to drop.
- **Duplicate keys with differing values** (the same `transaction_id` with different amounts) are a conflict that needs a rule, such as keeping the latest record (`sort_values("updated_at").drop_duplicates("id", keep="last")`), or an investigation.

## String operations

The `.str` accessor applies vectorised string methods to a whole column, skipping missing values:

```python
import pandas as pd

names = pd.Series(["  Ada Lovelace ", "grace HOPPER", None, "Linus Torvalds"])
clean = names.str.strip().str.title()
print(clean.tolist())
print(clean.str.split(" ").str[0].tolist())                # first name
print(clean.str.len().tolist())
print(clean.str.contains("ace", case=False, na=False).tolist())
print(clean.str.replace(r"\s+", "_", regex=True).str.lower().tolist())

codes = pd.Series(["SKU-0042-UK", "SKU-1999-FR", "bad"])
print(codes.str.extract(r"SKU-(?P<number>\d+)-(?P<country>[A-Z]{2})"))
```

```output
['Ada Lovelace', 'Grace Hopper', None, 'Linus Torvalds']
['Ada', 'Grace', None, 'Linus']
[12.0, 12.0, nan, 14.0]
[True, True, False, False]
['ada_lovelace', 'grace_hopper', None, 'linus_torvalds']
  number country
0   0042      UK
1   1999      FR
2    NaN     NaN
```

`str.extract` with named groups turns a regex into new columns, and non-matching rows get `NaN`. `na=False` in `contains` makes missing values count as "no match", which is safe to use as a mask.

## Categorical data

A **categorical** column stores each distinct value once and keeps small integer codes per row. It saves memory, speeds up group-bys, and can define an **order**:

```python
import pandas as pd

df = pd.read_csv("transactions.csv")
before = df["payment_method"].memory_usage(deep=True)
df["payment_method"] = df["payment_method"].astype("category")
after = df["payment_method"].memory_usage(deep=True)
print(f"{before:,} -> {after:,} bytes")
print(df["payment_method"].cat.categories.tolist(), df["payment_method"].cat.codes.head(3).tolist())

sizes = pd.Series(["M", "S", "XL", "M", "L"])
size_type = pd.CategoricalDtype(["S", "M", "L", "XL"], ordered=True)
s = sizes.astype(size_type)
print(s.sort_values().tolist(), (s > "M").tolist(), s.max())
```

```output
11,455 -> 611 bytes
['bank_transfer', 'card', 'paypal'] [2, 2, 1]
['S', 'M', 'M', 'L', 'XL'] [False, False, True, False, True] XL
```

With an ordered categorical, sorting and comparisons follow the business order (S < M < L < XL) instead of alphabetical order (L < M < S < XL). Use categoricals for low-cardinality text columns: status, segment, country, size.

## Date and time operations

Once a column has the `datetime64` dtype, the `.dt` accessor exposes date parts and conversions:

```python
import pandas as pd

df = pd.read_csv("transactions.csv", parse_dates=["date"])
d = df["date"]
out = pd.DataFrame({
    "date": d,
    "year": d.dt.year,
    "month": d.dt.month,
    "month_name": d.dt.month_name(),
    "weekday": d.dt.day_name(),
    "is_weekend": d.dt.dayofweek >= 5,
    "quarter": d.dt.quarter,
    "period": d.dt.to_period("M"),
    "days_since_start": (d - d.min()).dt.days,
})
print(out.head(3).to_string())                               # to_string(): never truncate columns
print(out["is_weekend"].mean().round(3))
print(d.max() - d.min(), (d.max() - pd.Timedelta(days=30)).date())
```

```output
        date  year  month month_name   weekday  is_weekend  quarter   period  days_since_start
0 2024-01-28  2024      1    January    Sunday        True        1  2024-01                27
1 2024-07-21  2024      7       July    Sunday        True        3  2024-07               202
2 2024-05-09  2024      5        May  Thursday       False        2  2024-05               129
0.368
362 days 00:00:00 2024-11-28
```

Datetime columns also enable time-based selection (`df[df["date"] >= "2024-07-01"]`) and resampling (next chapter). If you see `.str` methods applied to dates, the column was never converted, and comparisons are probably working only by luck.

## GroupBy

`groupby` implements the **split-apply-combine** pattern:

1. **Split** the rows into groups by one or more keys.
2. **Apply** a function to each group: aggregate, transform or filter.
3. **Combine** the results into a new Series or DataFrame.

```python
import pandas as pd

df = pd.read_csv("transactions.csv").drop_duplicates()
g = df.groupby("category")
print(type(g).__name__, g.ngroups)
print(g["amount"].sum().round(2).sort_values(ascending=False))
print(g.size().sort_values(ascending=False).head(3))
```

```output
DataFrameGroupBy 6
category
Electronics    7748.05
Home           3533.91
Sports         3170.93
Clothing       1318.77
Groceries      1224.46
Books           937.26
Name: amount, dtype: float64
category
Books     45
Sports    36
Home      35
dtype: int64
```

`size()` counts rows per group (including rows with missing amounts), whereas `count()` counts non-missing values per column. Grouping by several keys produces a hierarchical result:

```python
import pandas as pd

df = pd.read_csv("transactions.csv").drop_duplicates()
by_two = df.groupby(["category", "payment_method"])["amount"].sum().round(2)
print(by_two.head(6))
print(by_two.unstack().round(0))                     # pivot the inner key into columns
```

```output
category  payment_method
Books     bank_transfer     308.69
          card              281.18
          paypal            347.39
Clothing  bank_transfer     346.95
          card              563.36
          paypal            408.46
Name: amount, dtype: float64
payment_method  bank_transfer    card  paypal
category
Books                   309.0   281.0   347.0
Clothing                347.0   563.0   408.0
Electronics            2287.0  3840.0  1621.0
Groceries               326.0   489.0   410.0
Home                   1137.0  1202.0  1195.0
Sports                 1154.0  1203.0   814.0
```

## Aggregation

`agg` computes several statistics at once. **Named aggregation** gives the output columns clear names:

```python
import pandas as pd

df = pd.read_csv("transactions.csv").drop_duplicates()
summary = (
    df.groupby("category")
      .agg(
          orders=("transaction_id", "count"),
          revenue=("amount", "sum"),
          avg_order=("amount", "mean"),
          median_order=("amount", "median"),
          customers=("customer_id", "nunique"),
      )
      .round(2)
      .sort_values("revenue", ascending=False)
)
summary["share"] = (summary["revenue"] / summary["revenue"].sum()).round(3)
print(summary)
```

```output
             orders  revenue  avg_order  median_order  customers  share
category
Electronics      33  7748.05     249.94        226.03         21  0.432
Home             35  3533.91     103.94         89.70         25  0.197
Sports           36  3170.93      88.08         76.60         27  0.177
Clothing         20  1318.77      65.94         63.72         16  0.074
Groceries        31  1224.46      40.82         39.50         25  0.068
Books            45   937.26      21.30         18.62         24  0.052
```

The pattern is `new_column=(source_column, function)`. The function can be a string (`"sum"`, `"mean"`, `"median"`, `"std"`, `"min"`, `"max"`, `"count"`, `"nunique"`, `"first"`, `"last"`) or any function that reduces a Series to one value.

## Transform

`agg` returns **one row per group**. `transform` returns a result **aligned to the original rows**: each row gets its group's value. That lets you compare each row with its group:

```python
import pandas as pd

df = pd.read_csv("transactions.csv").drop_duplicates().dropna(subset=["amount"])
df["cat_mean"] = df.groupby("category")["amount"].transform("mean")
df["vs_cat"] = (df["amount"] / df["cat_mean"]).round(2)
df["rank_in_cat"] = df.groupby("category")["amount"].rank(ascending=False).astype(int)
df["share_of_customer"] = df["amount"] / df.groupby("customer_id")["amount"].transform("sum")

cols = ["transaction_id", "category", "amount", "cat_mean", "vs_cat", "rank_in_cat"]
print(df[cols].round(2).head(4))
print(df[df["rank_in_cat"] == 1][["category", "transaction_id", "amount"]].sort_values("amount"))
print(df.groupby("customer_id")["share_of_customer"].sum().round(6).unique())
```

```output
  transaction_id     category  amount  cat_mean  vs_cat  rank_in_cat
0          T0001        Books   11.76     21.30    0.55           41
1          T0002  Electronics  259.13    249.94    1.04           13
2          T0003         Home  180.36    103.94    1.74            3
3          T0004    Groceries   17.81     40.82    0.44           26
        category transaction_id  amount
121    Groceries          T0121   82.11
196        Books          T0196   88.17
118     Clothing          T0119  135.64
90        Sports          T0091  186.92
151         Home          T0151  275.44
89   Electronics          T0090  525.20
[1.]
```

Typical uses of `transform`: group-wise standardisation, a "percent of group total", filling missing values with group statistics, "is this the customer's first order?", and "top n per group" filters. The last line checks an invariant: each customer's shares sum to exactly 1.

`groupby(...).filter(func)` keeps or drops **whole groups**, for example "customers with at least 8 orders": `df.groupby("customer_id").filter(lambda g: len(g) >= 8)`.

## Map and apply

```python
import pandas as pd

df = pd.read_csv("transactions.csv").drop_duplicates()
labels = {"card": "Card", "paypal": "PayPal", "bank_transfer": "Bank transfer"}
df["payment_label"] = df["payment_method"].map(labels)           # dict lookup per value

def risk(row):
    if pd.isna(row["amount"]):
        return "unknown"
    return "high" if row["amount"] > 300 and row["payment_method"] != "card" else "normal"

df["risk"] = df.apply(risk, axis=1)                              # a Python function per ROW
print(df["payment_label"].value_counts().to_dict())
print(df["risk"].value_counts().to_dict())
```

```output
{'Card': 76, 'PayPal': 64, 'Bank transfer': 60}
{'normal': 190, 'unknown': 5, 'high': 5}
```

- `Series.map(dict_or_function)` transforms each value. Values missing from the dict become `NaN`.
- `DataFrame.apply(func, axis=1)` calls a Python function **once per row**. It is flexible, but it is a Python loop in disguise.

## Vectorized operations

`apply` with `axis=1` is the most common performance mistake in Pandas. The vectorised equivalent is usually shorter **and** 10–100× faster:

```python
import time
import numpy as np
import pandas as pd

rng = np.random.default_rng(0)
big = pd.DataFrame({
    "amount": rng.exponential(90, 200_000),
    "payment_method": rng.choice(["card", "paypal", "bank_transfer"], 200_000),
})

t0 = time.perf_counter()
slow = big.apply(lambda r: "high" if r["amount"] > 300 and r["payment_method"] != "card" else "normal", axis=1)
t1 = time.perf_counter()
fast = np.where((big["amount"] > 300) & (big["payment_method"] != "card"), "high", "normal")
t2 = time.perf_counter()

print((slow.to_numpy() == fast).all())
print(f"apply: {t1 - t0:.2f}s, vectorised: {t2 - t1:.4f}s (~{(t1 - t0) / (t2 - t1):.0f}x)")
```

```output
True
apply: ...s, vectorised: ...s (~...x)
```

The order of preference: **built-in vectorised methods** (`+`, comparisons, `.str`, `.dt`, `np.where`, `pd.cut`, `groupby`) → `map` with a dict → `apply` on a Series → `apply(axis=1)` only when the logic is truly row-by-row and the data is small.

## Examples

### Basic: cleaning the customers table

```python
import pandas as pd

customers = (
    pd.read_csv("customers.csv", parse_dates=["signup_date"])
      .assign(
          city=lambda d: d["city"].str.strip().str.title(),
          segment=lambda d: d["segment"].fillna("Unknown").astype("category"),
          signup_month=lambda d: d["signup_date"].dt.to_period("M"),
      )
)
print(customers.dtypes.to_dict())
print(customers["city"].value_counts().to_dict())
print(customers["segment"].value_counts().to_dict())
```

```output
{'customer_id': dtype('O'), 'name': dtype('O'), 'city': dtype('O'), 'signup_date': dtype('<M8[ns]'), 'segment': CategoricalDtype(categories=['Consumer', 'Enterprise', 'Small Business', 'Unknown'], ordered=False, categories_dtype=object), 'signup_month': period[M]}
{'Manchester': 10, 'Cardiff': 9, 'Leeds': 8, 'London': 5, 'Bristol': 4, 'Glasgow': 4}
{'Enterprise': 17, 'Small Business': 11, 'Consumer': 10, 'Unknown': 2}
```

### Intermediate: customer metrics with groupby

One row per customer with recency, frequency and monetary value: the classic **RFM** features used for segmentation and churn models.

```python
import pandas as pd

tx = pd.read_csv("transactions.csv", parse_dates=["date"]).drop_duplicates().dropna(subset=["amount"])
as_of = tx["date"].max() + pd.Timedelta(days=1)

rfm = tx.groupby("customer_id").agg(
    last_order=("date", "max"),
    frequency=("transaction_id", "nunique"),
    monetary=("amount", "sum"),
)
rfm["recency_days"] = (as_of - rfm["last_order"]).dt.days
rfm["monetary"] = rfm["monetary"].round(2)
rfm["value_tier"] = pd.qcut(rfm["monetary"], 3, labels=["low", "mid", "high"])

print(rfm.sort_values("monetary", ascending=False).head(5))
print(rfm[["recency_days", "frequency", "monetary"]].describe().loc[["mean", "50%", "max"]].round(1))
print(rfm.groupby("value_tier", observed=True)[["frequency", "recency_days"]].mean().round(1))
```

```output
            last_order  frequency  monetary  recency_days value_tier
customer_id
C032        2024-12-06          8   1770.55            23       high
C011        2024-10-24         12    882.71            66       high
C036        2024-11-19          8    860.54            40       high
C001        2024-12-25          7    816.36             4       high
C029        2024-12-22          7    699.72             7       high
      recency_days  frequency  monetary
mean          74.6        4.9     448.3
50%           56.5        4.0     389.6
max          323.0       12.0    1770.6
            frequency  recency_days
value_tier
low               3.4          88.4
mid               4.6          85.2
high              6.6          51.7
```

High-value customers order more often **and** more recently: on average 6.6 orders, last seen 52 days before the end of the data, against 3.4 orders and 88 days for the low tier. Each customer's numbers also changed slightly from earlier chapters (C036: 8 orders and 860.54 instead of 9 and 996.18), because the duplicated order is gone. `nunique` on `transaction_id` counts orders safely even if duplicates slip through.

### Real-world Data Science: a cleaned, analysis-ready sales table

A complete cleaning step written as one readable function. It returns the cleaned table plus a log of everything it changed, then answers two business questions. The log is what makes the cleaning auditable.

```python
import pandas as pd

def clean_transactions(path: str) -> tuple[pd.DataFrame, dict]:
    raw = pd.read_csv(path, dtype={"transaction_id": str, "customer_id": str})
    log = {"rows_in": len(raw)}
    df = raw.drop_duplicates()
    log["exact_duplicates_removed"] = len(raw) - len(df)
    assert df["transaction_id"].is_unique, "conflicting duplicate IDs need a resolution rule"

    df = df.assign(
        date=pd.to_datetime(df["date"], errors="raise"),
        category=df["category"].astype("category"),
        payment_method=df["payment_method"].astype("category"),
        amount_missing=df["amount"].isna(),
    )
    log["missing_amounts"] = int(df["amount_missing"].sum())
    df["amount"] = df["amount"].fillna(df.groupby("category", observed=True)["amount"].transform("median"))
    df["month"] = df["date"].dt.to_period("M")
    log["rows_out"] = len(df)
    return df, log

df, log = clean_transactions("transactions.csv")
print(log)

# Q1: which categories grew most from the first half to the second half of the year?
half = df["date"].dt.month.le(6).map({True: "H1", False: "H2"})
growth = df.groupby(["category", half], observed=True)["amount"].sum().unstack().round(2)
growth["change_pct"] = ((growth["H2"] / growth["H1"] - 1) * 100).round(1)
print(growth.sort_values("change_pct", ascending=False))

# Q2: how much revenue depends on imputed amounts?
imputed_share = df.loc[df["amount_missing"], "amount"].sum() / df["amount"].sum()
print(f"total {df['amount'].sum():,.2f}; imputed share {imputed_share:.1%}")
```

```output
{'rows_in': 201, 'exact_duplicates_removed': 1, 'missing_amounts': 5, 'rows_out': 200}
date              H1       H2  change_pct
category
Sports       1196.52  1974.41        65.0
Groceries     501.98   761.97        51.8
Clothing      582.13   736.64        26.5
Home         1629.33  1994.28        22.4
Books         500.72   455.16        -9.1
Electronics  4753.14  3446.97       -27.5
total 18,533.26; imputed share 3.2%
```

Reading the results:

- **Cleaning log**: one duplicate removed and 5 amounts imputed, for 200 rows out. Store this log with the output.
- **Growth**: Sports (+65%) and Groceries (+52%) grew most from the first half to the second, while Electronics, still the largest category, fell by 27.5%. Check such a finding before reporting it. Electronics had 17 orders in H1 against 14 in H2, and both imputed Electronics amounts (2 × 226.03) fall in H1. Without imputation, the drop is 4,301.08 → 3,446.97 (−20%). With only about 15 orders per half, a handful of orders moves the result: report the counts alongside the percentages.
- **Imputation dependence**: 3.2% of the total revenue comes from imputed values. That is small enough not to change conclusions, and worth stating in a footnote. (The total, 18,533.26, is higher than the 17,933.38 of observed values because the 5 imputed amounts are now included.)

## Comparisons with other languages

| Task | Pandas | SQL | C# LINQ |
| --- | --- | --- | --- |
| Filter | `df[mask]`, `df.query("a > 1")` | `WHERE` | `.Where()` |
| Sort | `sort_values(["a", "b"])` | `ORDER BY a, b` | `.OrderBy().ThenBy()` |
| New column | `df.assign(c=...)` | `SELECT ..., expr AS c` | `.Select(r => new {...})` |
| Conditional | `np.where`, `pd.cut` | `CASE WHEN` | ternary |
| Missing | `fillna`, `dropna` | `COALESCE`, `WHERE x IS NOT NULL` | `??` |
| Distinct | `drop_duplicates()` | `SELECT DISTINCT` | `.Distinct()` |
| Group and aggregate | `groupby().agg(n=("a", "sum"))` | `GROUP BY` + `SUM(a) AS n` | `.GroupBy().Select(g => g.Sum())` |
| Group filter | `groupby().filter(...)` | `HAVING` | `.Where(g => ...)` on groups |
| Per-row group value | `groupby().transform("mean")` | `AVG(a) OVER (PARTITION BY g)` | join back manually |

## Common mistakes

1. **Using `apply(axis=1)` where a vectorised expression exists**, which is slow on real data.
2. **Not deciding how conditions treat NaN**: `np.where(x > 100, ...)` silently puts NaN into the "else" branch.
3. **`astype(int)` on columns with NaN or text.** Use `pd.to_numeric(errors="coerce")` and `"Int64"`.
4. **Coercing silently.** Always count how many values became NaN.
5. **Imputing with statistics from the full dataset before a train/test split**, which leaks information.
6. **Forgetting duplicates** before aggregating, which inflates totals and counts.
7. **Confusing `size()` and `count()`**: rows vs non-null values.
8. **`agg` when you need row-aligned results.** Use `transform`.
9. **String operations on unconverted dates**, and dates sorted as text.
10. **Leaving low-cardinality text as `object`**, wasting memory, when `category` is available.

## Under the hood

- **GroupBy** factorises the keys into integer codes once (a hash table), then runs optimised Cython loops for the built-in aggregations (`sum`, `mean`, `count`…), with no Python call per group. Custom Python functions in `agg` or `apply` lose that advantage.
- **`transform` with a string** (`"mean"`) computes the per-group result once and broadcasts it back to the rows using the codes. A Python function in `transform` is called once per group.
- **`.str` methods** on `object` columns loop in Python over each string, so they are vectorised in API but not in speed. Arrow-backed strings (`string[pyarrow]`) run them in C++.
- **Categoricals** store `codes` (int8 or int16) plus a `categories` index, which is why group-bys on them are fast. With unused categories, pass `observed=True` to avoid empty groups.

```python
import pandas as pd

df = pd.read_csv("transactions.csv")
codes, uniques = pd.factorize(df["category"])
print(codes[:8], list(uniques))
cat = df["category"].astype("category")
print(cat.cat.codes.dtype, len(cat.cat.categories))
```

```output
[0 1 2 3 2 1 4 3] ['Books', 'Electronics', 'Home', 'Groceries', 'Clothing', 'Sports']
int8 6
```

## Interview questions

1. **How do you handle missing data in Pandas?** First quantify it (`isna().sum()`) and understand why it is missing. Then drop it, fill it (constant, statistic, group statistic, forward-fill or interpolation), or flag it, depending on its meaning. Fit any imputation statistics on training data only.
2. **What is the difference between `agg`, `transform` and `apply` in a groupby?** `agg` reduces each group to one row; `transform` returns a result with the same length as the input, aligned to the original rows; `apply` runs an arbitrary function per group and is the most flexible and slowest.
3. **Why is `df.apply(func, axis=1)` slow, and what do you use instead?** It calls a Python function per row. Use vectorised column operations, `np.where`/`np.select`, `pd.cut`, `map` with a dict, or groupby operations.
4. **What is the difference between `size()` and `count()` on a GroupBy?** `size` counts rows per group; `count` counts non-null values per column.
5. **How do you remove duplicates, and what should you consider?** `drop_duplicates()`, optionally with `subset` and `keep`. Define what a duplicate means: exact copies vs repeated keys with conflicting values, which need a resolution rule.
6. **When would you use a categorical dtype?** For low-cardinality text columns: it saves memory, speeds up group-bys, and supports a meaningful order.
7. **How do you compute each row's share of its group total?** `df["x"] / df.groupby("g")["x"].transform("sum")`.

## Summary

- **Filter** with masks, `isin`, `between` and `query`; **sort** with `sort_values` (NaN last by default).
- Create columns with vectorised expressions or `assign`; use `np.where`, `np.select` and `pd.cut`/`qcut` for conditions and bins, deciding how NaN is treated.
- **Convert types** with `pd.to_numeric(errors="coerce")`, `pd.to_datetime` and `astype("Int64"/"category")`, and count what was coerced.
- **Missing values**: Pandas aggregations skip them; drop, fill (group-wise when appropriate) or flag them deliberately.
- **Duplicates**: `duplicated()` / `drop_duplicates()`; decide what a duplicate means.
- Use the `.str` accessor for text and the `.dt` accessor for dates.
- **GroupBy**: `agg` with named aggregations for one row per group; `transform` for row-aligned group values; `filter` to keep whole groups.
- Prefer **vectorised operations** to `apply(axis=1)`.

**Next:** merging tables, reshaping, rolling windows and method chaining.
