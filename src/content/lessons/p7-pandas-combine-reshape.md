## What, why and how

**What.** The final Pandas chapter covers:

- **combining** tables: `merge`, `join` and `concat`
- **reshaping** them: pivot tables, `crosstab`, `melt`, `pivot`, `stack`/`unstack` and **MultiIndex**
- **time windows**: `rolling`, `expanding`, `shift`, `resample` and other **window functions**
- writing whole analyses as readable **method chains**
- **performance** and **exporting** results
- an **end-to-end analysis**

**Why.** Real questions span several tables, such as transactions joined to customers, and need data in a specific shape. A model needs one row per customer, a chart needs months as rows and categories as columns, and a report needs a cross-tabulation. Joins are also the riskiest operation in analytics: a join on a non-unique key silently duplicates rows and inflates every total that follows.

**How.** SQL knowledge transfers almost directly: `merge` is `JOIN`, `pivot_table` is `GROUP BY` plus a pivot, and `rolling` and `shift` are window functions. For each operation we focus on the **cardinality checks** that keep results correct.

## Merge

`pd.merge` (or `df.merge`) combines two tables on key columns, exactly like a SQL join:

```python
import pandas as pd

orders = pd.DataFrame({"order_id": [1, 2, 3, 4], "customer_id": ["C1", "C2", "C2", "C9"], "amount": [50, 20, 35, 80]})
customers = pd.DataFrame({"customer_id": ["C1", "C2", "C3"], "segment": ["Consumer", "Enterprise", "Consumer"]})

for how in ["inner", "left", "right", "outer"]:
    m = orders.merge(customers, on="customer_id", how=how, indicator=True)
    print(f"--- {how}: {len(m)} rows")
    print(m)
```

```output
--- inner: 3 rows
   order_id customer_id  amount     segment _merge
0         1          C1      50    Consumer   both
1         2          C2      20  Enterprise   both
2         3          C2      35  Enterprise   both
--- left: 4 rows
   order_id customer_id  amount     segment     _merge
0         1          C1      50    Consumer       both
1         2          C2      20  Enterprise       both
2         3          C2      35  Enterprise       both
3         4          C9      80         NaN  left_only
--- right: 4 rows
   order_id customer_id  amount     segment      _merge
0       1.0          C1    50.0    Consumer        both
1       2.0          C2    20.0  Enterprise        both
2       3.0          C2    35.0  Enterprise        both
3       NaN          C3     NaN    Consumer  right_only
--- outer: 5 rows
   order_id customer_id  amount     segment      _merge
0       1.0          C1    50.0    Consumer        both
1       2.0          C2    20.0  Enterprise        both
2       3.0          C2    35.0  Enterprise        both
3       NaN          C3     NaN    Consumer  right_only
4       4.0          C9    80.0         NaN   left_only
```

| `how` | Keeps | SQL |
| --- | --- | --- |
| `"inner"` (default) | keys present in both tables | `INNER JOIN` |
| `"left"` | every row of the left table | `LEFT JOIN` |
| `"right"` | every row of the right table | `RIGHT JOIN` |
| `"outer"` | every key from either table | `FULL OUTER JOIN` |
| `"cross"` | every combination | `CROSS JOIN` |

`indicator=True` adds a `_merge` column saying where each row came from. It is the fastest way to find unmatched keys: order 4's customer C9 does not exist, and customer C3 has no orders.

```widget
dataframe-merge
```

### Cardinality: the most important join check

If the key is **not unique** on the side you expect to be unique, every match multiplies the rows:

```python
import pandas as pd

orders = pd.DataFrame({"order_id": [1, 2, 3], "customer_id": ["C1", "C2", "C2"], "amount": [50, 20, 35]})
customers_dup = pd.DataFrame({"customer_id": ["C1", "C2", "C2"], "segment": ["Consumer", "Enterprise", "SMB"]})

bad = orders.merge(customers_dup, on="customer_id", how="left")
print(len(orders), "->", len(bad), "rows;", "revenue", orders["amount"].sum(), "->", bad["amount"].sum())

try:
    orders.merge(customers_dup, on="customer_id", how="left", validate="many_to_one")
except pd.errors.MergeError as e:
    print("MergeError:", e)
```

```output
3 -> 5 rows; revenue 105 -> 160
MergeError: Merge keys are not unique in right dataset; not a many-to-one merge
```

A duplicated customer record turned 3 orders into 5 rows and inflated revenue from 105 to 160, with no error. **Always pass `validate=`** (`"one_to_one"`, `"one_to_many"`, `"many_to_one"`, `"many_to_many"`) to state the relationship you expect, and check the row counts before and after every join.

### Different key names, several keys, suffixes

```python
import pandas as pd

sales = pd.DataFrame({"cust": ["C1", "C2"], "month": ["2024-01", "2024-01"], "total": [100, 50]})
targets = pd.DataFrame({"customer_id": ["C1", "C2"], "month": ["2024-01", "2024-01"], "total": [90, 80]})

m = sales.merge(targets, left_on=["cust", "month"], right_on=["customer_id", "month"],
                suffixes=("_actual", "_target"), validate="one_to_one")
print(m.drop(columns="customer_id"))
```

```output
  cust    month  total_actual  total_target
0   C1  2024-01           100            90
1   C2  2024-01            50            80
```

Columns with the same name on both sides get suffixes (`_x`/`_y` by default). Choose meaningful ones.

## Join

`DataFrame.join` is a convenience method that merges on the **index** (by default a left join). It suits lookup tables indexed by their key:

```python
import pandas as pd

orders = pd.DataFrame({"customer_id": ["C1", "C2", "C2"], "amount": [50, 20, 35]})
segments = pd.DataFrame({"segment": ["Consumer", "Enterprise"]}, index=pd.Index(["C1", "C2"], name="customer_id"))
print(orders.join(segments, on="customer_id"))

region = pd.Series({"C1": "North", "C2": "South"}, name="region")
print(orders.assign(region=orders["customer_id"].map(region)))     # single column: map is simplest
```

```output
  customer_id  amount     segment
0          C1      50    Consumer
1          C2      20  Enterprise
2          C2      35  Enterprise
  customer_id  amount region
0          C1      50  North
1          C2      20  South
2          C2      35  South
```

To add **one column** from a lookup, `map` with a Series or dict is the simplest and fastest option. Use `merge` when you need several columns or explicit cardinality validation.

## Concatenation

`pd.concat` **stacks** tables: rows on top of each other (`axis=0`, like SQL `UNION ALL`) or side by side (`axis=1`, aligned on the index):

```python
import pandas as pd

jan = pd.DataFrame({"order_id": [1, 2], "amount": [10, 20]})
feb = pd.DataFrame({"order_id": [3], "amount": [30], "coupon": ["SPRING"]})

stacked = pd.concat([jan, feb], ignore_index=True)
print(stacked)

labelled = pd.concat({"2024-01": jan, "2024-02": feb}, names=["month", "row"])
print(labelled)

monthly_files = [jan, feb]                      # e.g. [pd.read_csv(p) for p in sorted(paths)]
print(pd.concat(monthly_files, ignore_index=True).shape)
```

```output
   order_id  amount  coupon
0         1      10     NaN
1         2      20     NaN
2         3      30  SPRING
             order_id  amount  coupon
month   row
2024-01 0           1      10     NaN
        1           2      20     NaN
2024-02 0           3      30  SPRING
(3, 3)
```

- Columns are aligned by **name**, and missing columns become `NaN`.
- `ignore_index=True` creates a fresh 0..n−1 index. Without it, the original labels repeat.
- Passing a dict labels each piece, producing a MultiIndex.
- Build a list of DataFrames and concatenate **once**. Concatenating inside a loop is O(n²), as with NumPy (Phase 6).

## Pivot tables

`pivot_table` groups by row keys and column keys at the same time and aggregates the values: the familiar spreadsheet pivot table.

```python
import pandas as pd

df = pd.read_csv("transactions.csv", parse_dates=["date"]).drop_duplicates()
df["quarter"] = df["date"].dt.quarter.map(lambda q: f"Q{q}")

pt = pd.pivot_table(df, index="category", columns="quarter", values="amount",
                    aggfunc="sum", margins=True, margins_name="Total").round(0)
print(pt)

counts = df.pivot_table(index="payment_method", columns="quarter", values="transaction_id", aggfunc="count")
print(counts)
```

```output
quarter          Q1      Q2      Q3      Q4    Total
category
Books         240.0   261.0   299.0   138.0    937.0
Clothing      489.0    94.0   354.0   383.0   1319.0
Electronics  2576.0  1725.0  2304.0  1143.0   7748.0
Groceries      97.0   365.0   454.0   308.0   1224.0
Home          604.0  1026.0  1003.0   901.0   3534.0
Sports        171.0  1026.0  1536.0   439.0   3171.0
Total        4176.0  4497.0  5949.0  3312.0  17933.0
quarter         Q1  Q2  Q3  Q4
payment_method
bank_transfer   13  11  22  14
card            15  25  21  15
paypal          13  14  22  15
```

`margins=True` adds row and column totals. Use `fill_value=0` when an empty cell really means zero.

## Crosstab

`pd.crosstab` counts combinations of two (or more) categorical variables: a frequency table. With `normalize=`, it shows proportions:

```python
import pandas as pd

tx = pd.read_csv("transactions.csv").drop_duplicates()
print(pd.crosstab(tx["category"], tx["payment_method"], margins=True))
print(pd.crosstab(tx["category"], tx["payment_method"], normalize="index").round(2))
```

```output
payment_method  bank_transfer  card  paypal  All
category
Books                      16    11      18   45
Clothing                    4    10       6   20
Electronics                 8    18       7   33
Groceries                   7    13      11   31
Home                       11    12      12   35
Sports                     14    12      10   36
All                        60    76      64  200
payment_method  bank_transfer  card  paypal
category
Books                    0.36  0.24    0.40
Clothing                 0.20  0.50    0.30
Electronics              0.24  0.55    0.21
Groceries                0.23  0.42    0.35
Home                     0.31  0.34    0.34
Sports                   0.39  0.33    0.28
```

`normalize="index"` makes each row sum to 1, answering "how is each category paid for?". Electronics orders are paid by card more often than any other category. Whether such a difference is real or noise, with about 30 orders per category, is a question for a chi-squared test (Phase 12).

## Melt and reshaping

**Wide** data has one column per variable *value* (for example, one column per month). **Long** ("tidy") data has one row per observation, with a column saying which variable it is. Plotting libraries, `groupby` and statistical models generally want long data; humans reading reports often prefer wide.

```python
import pandas as pd

wide = pd.DataFrame({"store": ["A", "B"], "2024-01": [100, 80], "2024-02": [120, 95], "2024-03": [90, 110]})
long = wide.melt(id_vars="store", var_name="month", value_name="sales")
print(long)

back = long.pivot(index="store", columns="month", values="sales")
print(back)
print(long.groupby("month")["sales"].sum().to_dict())
```

```output
  store    month  sales
0     A  2024-01    100
1     B  2024-01     80
2     A  2024-02    120
3     B  2024-02     95
4     A  2024-03     90
5     B  2024-03    110
month  2024-01  2024-02  2024-03
store
A          100      120       90
B           80       95      110
{'2024-01': 180, '2024-02': 215, '2024-03': 200}
```

- `melt` goes from wide to long.
- `pivot` goes from long to wide **without aggregating**. It raises an error if an index/column pair occurs twice. Use `pivot_table` when you need aggregation.

## MultiIndex

A **MultiIndex** has several levels of labels per row (or column). It appears whenever you group by several keys or `stack` columns:

```python
import pandas as pd

tx = pd.read_csv("transactions.csv").drop_duplicates()
s = tx.groupby(["category", "payment_method"])["amount"].sum().round(2)
print(s.index.nlevels, s.index.names)
print(s.loc["Books"])                           # select the outer level
print(s.loc[("Home", "card")])                  # one exact (outer, inner) label
print(s.xs("paypal", level="payment_method").head(3))   # select an inner level
print(s.unstack().round(0).head(2))              # inner level -> columns
print(s.reset_index().head(2))                   # levels -> ordinary columns
```

```output
2 ['category', 'payment_method']
payment_method
bank_transfer    308.69
card             281.18
paypal           347.39
Name: amount, dtype: float64
1201.7
category
Books           347.39
Clothing        408.46
Electronics    1621.05
Name: amount, dtype: float64
payment_method  bank_transfer   card  paypal
category
Books                   309.0  281.0   347.0
Clothing                347.0  563.0   408.0
  category payment_method  amount
0    Books  bank_transfer  308.69
1    Books           card  281.18
```

When a MultiIndex gets in the way, `reset_index()` turns the levels back into ordinary columns. That is often the simplest choice before saving, plotting or merging.

## Rolling operations

**Rolling** windows compute a statistic over a sliding window of consecutive rows (or of time). They are used for smoothing, moving averages, rolling volatility and features such as "spend in the last 7 days":

```python
import pandas as pd

daily = (
    pd.read_csv("transactions.csv", parse_dates=["date"]).drop_duplicates()
      .groupby("date")["amount"].sum()
      .asfreq("D", fill_value=0)              # a row for every calendar day, 0 when no sales
)
out = pd.DataFrame({
    "revenue": daily,
    "ma_7": daily.rolling(7).mean(),                     # needs 7 values
    "ma_7_partial": daily.rolling(7, min_periods=1).mean(),
    "sum_last_30d": daily.rolling("30D").sum(),          # time-based window
})
print(out.loc["2024-01-01":"2024-01-09"].round(2))
print(len(daily), daily.index.min().date(), daily.index.max().date())
```

```output
            revenue   ma_7  ma_7_partial  sum_last_30d
date
2024-01-01    84.64    NaN         84.64         84.64
2024-01-02     0.00    NaN         42.32         84.64
2024-01-03     0.00    NaN         28.21         84.64
2024-01-04   124.24    NaN         52.22        208.88
2024-01-05     0.00    NaN         41.78        208.88
2024-01-06   134.28    NaN         57.19        343.16
2024-01-07     0.00  49.02         49.02        343.16
2024-01-08     0.00  36.93         36.93        343.16
2024-01-09     0.00  36.93         36.93        343.16
363 2024-01-01 2024-12-28
```

- `rolling(7)` uses the last 7 **rows**. It produces `NaN` until 7 values exist, unless you set `min_periods`.
- `rolling("30D")` uses the last 30 **days** of the datetime index, which is correct even with gaps. Use time-based windows for irregular data.
- `asfreq("D", fill_value=0)` inserts the days with no sales. Without it, a 7-row window could span weeks.

## Window functions

SQL window functions have direct Pandas equivalents. Combined with `groupby`, they compute "per customer" or "per category" sequences:

```python
import pandas as pd

tx = (pd.read_csv("transactions.csv", parse_dates=["date"]).drop_duplicates()
        .dropna(subset=["amount"]).sort_values(["customer_id", "date"]))
g = tx.groupby("customer_id")

tx["order_no"] = g.cumcount() + 1                                   # ROW_NUMBER()
tx["prev_date"] = g["date"].shift(1)                                # LAG(date)
tx["days_since_prev"] = (tx["date"] - tx["prev_date"]).dt.days
tx["cum_spend"] = g["amount"].cumsum()                              # running total
tx["spend_rank"] = g["amount"].rank(ascending=False, method="dense").astype(int)

print(tx[tx["customer_id"] == "C001"][["date", "amount", "order_no", "days_since_prev", "cum_spend", "spend_rank"]])
print("median days between orders:", tx["days_since_prev"].median())
```

```output
          date  amount  order_no  days_since_prev  cum_spend  spend_rank
0   2024-01-28   11.76         1              NaN      11.76           7
54  2024-06-19  383.09         2            143.0     394.85           1
11  2024-07-10   18.30         3             21.0     413.15           5
72  2024-07-14   14.23         4              4.0     427.38           6
119 2024-08-27   97.22         5             44.0     524.60           3
62  2024-12-15   53.48         6            110.0     578.08           4
175 2024-12-25  238.28         7             10.0     816.36           2
median days between orders: 41.0
```

| SQL | Pandas |
| --- | --- |
| `ROW_NUMBER() OVER (PARTITION BY c ORDER BY d)` | `sort_values([c, d])`, then `groupby(c).cumcount() + 1` |
| `LAG(x)` / `LEAD(x)` | `groupby(c)[x].shift(1)` / `.shift(-1)` |
| `SUM(x) OVER (... ROWS UNBOUNDED PRECEDING)` | `groupby(c)[x].cumsum()` |
| `RANK()` / `DENSE_RANK()` | `.rank(method="min")` / `.rank(method="dense")` |
| `AVG(x) OVER (PARTITION BY c)` | `groupby(c)[x].transform("mean")` |
| moving average over `ROWS 6 PRECEDING` | `groupby(c)[x].rolling(7).mean()` |

### Resampling time series

`resample` is `groupby` over time periods for data with a datetime index:

```python
import pandas as pd

tx = pd.read_csv("transactions.csv", parse_dates=["date"]).drop_duplicates().set_index("date")
monthly = tx["amount"].resample("ME").agg(["count", "sum"]).round(2)
monthly["mom_change"] = monthly["sum"].pct_change().round(3)
monthly["cum_revenue"] = monthly["sum"].cumsum().round(2)
print(monthly.head(4))
print(tx["amount"].resample("QE").sum().round(2))
```

```output
            count      sum  mom_change  cum_revenue
date
2024-01-31     12  1058.29         NaN      1058.29
2024-02-29     15  1761.40       0.664      2819.69
2024-03-31     13  1356.06      -0.230      4175.75
2024-04-30     12  1006.97      -0.257      5182.72
date
2024-03-31    4175.75
2024-06-30    4496.52
2024-09-30    5949.26
2024-12-31    3311.85
Freq: QE-DEC, Name: amount, dtype: float64
```

`"ME"` means month end, `"QE"` quarter end, `"W"` weekly and `"D"` daily. (Older Pandas versions used `"M"` and `"Q"`, which are deprecated in Pandas 2.2.)

## Method chaining

Pandas methods return new objects, so a whole analysis can be written as one **pipeline**, read top to bottom with no intermediate variables:

```python
import pandas as pd

def drop_outliers(df, col, q=0.99):
    return df[df[col] <= df[col].quantile(q)]

result = (
    pd.read_csv("transactions.csv", parse_dates=["date"])
      .drop_duplicates()
      .dropna(subset=["amount"])
      .pipe(drop_outliers, "amount", q=0.99)               # plug in your own functions
      .assign(month=lambda d: d["date"].dt.to_period("M"))
      .query("category in ['Books', 'Sports']")
      .groupby(["month", "category"])["amount"].sum()
      .unstack()
      .round(2)
      .head(4)
)
print(result)
```

```output
category   Books  Sports
month
2024-01    70.82  108.63
2024-02    26.23   62.05
2024-03   142.48     NaN
2024-04    60.67  121.13
```

Chaining rules of thumb:

- Wrap the chain in parentheses and put one step per line.
- Use `assign` with `lambda d:` to refer to the DataFrame at that point in the chain.
- Use `.pipe(func, ...)` for your own functions, which also keeps them unit-testable (Phase 4).
- Debug by commenting out the later steps, or insert `.pipe(lambda d: print(d.shape) or d)`.

## Pandas performance optimization

| Technique | Effect |
| --- | --- |
| Vectorise instead of `apply(axis=1)` / `iterrows` | often 10–100× faster |
| `category` dtype for low-cardinality text | less memory, faster group-bys |
| Smaller numeric dtypes (`float32`, `int32`) | half the memory |
| `usecols` and `dtype` in `read_csv` | read less, parse less |
| Parquet instead of CSV | much faster I/O, typed |
| Filter early, then join and aggregate | less data through every step |
| `merge` with validated keys | avoids accidental row explosions |
| `pd.eval`/`df.eval` for long arithmetic expressions | fewer temporary arrays |
| Out-of-core or parallel tools (Polars, DuckDB, Dask, Spark) | for data larger than memory |

```python
import pandas as pd

tx = pd.read_csv("transactions.csv")
before = tx.memory_usage(deep=True).sum()
slim = tx.astype({"category": "category", "payment_method": "category", "customer_id": "category"})
slim["amount"] = slim["amount"].astype("float32")
after = slim.memory_usage(deep=True).sum()
print(f"{before / 1024:.1f} KB -> {after / 1024:.1f} KB ({1 - after / before:.0%} smaller)")
```

```output
56.3 KB -> 27.6 KB (51% smaller)
```

> [!TIP]
> **Polars** and **DuckDB** are modern alternatives worth knowing. Polars is a multi-threaded DataFrame library with lazy evaluation; DuckDB is an in-process analytical SQL database that can query Pandas DataFrames and Parquet files directly. Both often handle data that is too slow or too big for Pandas, and they interoperate with it.

## Exporting datasets

```python
import pandas as pd
from pathlib import Path

out = Path("reports")
out.mkdir(exist_ok=True)
summary = (pd.read_csv("transactions.csv").drop_duplicates()
             .groupby("category", as_index=False)["amount"].agg(["count", "sum"]).round(2))

summary.to_csv(out / "summary.csv", index=False)
summary.to_json(out / "summary.json", orient="records", indent=2)
summary.to_excel(out / "summary.xlsx", index=False, sheet_name="by_category")
print(sorted(p.name for p in out.iterdir()))
print(pd.read_json(out / "summary.json").head(2))
```

```output
['summary.csv', 'summary.json', 'summary.xlsx']
   category  count      sum
0     Books     44   937.26
1  Clothing     20  1318.77
```

| Format | Method | Notes |
| --- | --- | --- |
| CSV | `to_csv(path, index=False)` | universal; loses dtypes |
| Parquet | `to_parquet(path)` | typed and compressed; the best choice for pipelines |
| Excel | `to_excel(path, sheet_name=...)` | for business users; needs openpyxl |
| JSON | `to_json(path, orient="records")` | for APIs and web apps |
| SQL | `to_sql(name, con, if_exists="append")` | write to a database |
| Markdown / HTML | `to_markdown()` / `to_html()` | reports and documentation (`to_markdown` needs the `tabulate` package) |

## End-to-end Pandas data analysis

The question: **which customer segments drive revenue, and how loyal are they?** The analysis combines both datasets and every technique from Phase 7: cleaning, a validated merge, groupby, a pivot, window functions and an export.

```python
import pandas as pd

# 1. Load and clean
tx = (pd.read_csv("transactions.csv", parse_dates=["date"])
        .drop_duplicates()
        .dropna(subset=["amount"]))
customers = (pd.read_csv("customers.csv", parse_dates=["signup_date"])
               .assign(city=lambda d: d["city"].str.strip().str.title(),
                       segment=lambda d: d["segment"].fillna("Unknown")))

# 2. Combine, with a cardinality check
df = tx.merge(customers, on="customer_id", how="left", validate="many_to_one", indicator=True)
assert (df["_merge"] == "both").all() and len(df) == len(tx)
df = df.drop(columns="_merge")

# 3. Per-customer features with window functions
df = df.sort_values(["customer_id", "date"])
df["order_no"] = df.groupby("customer_id").cumcount() + 1
df["repeat"] = df["order_no"] > 1

# 4. Segment summary
per_customer = df.groupby(["segment", "customer_id"])["amount"].agg(["count", "sum"])
segment = (
    df.groupby("segment")
      .agg(customers=("customer_id", "nunique"), orders=("transaction_id", "count"),
           revenue=("amount", "sum"), repeat_share=("repeat", "mean"))
      .assign(revenue_share=lambda d: d["revenue"] / d["revenue"].sum(),
              revenue_per_customer=lambda d: d["revenue"] / d["customers"],
              median_customer_spend=per_customer.groupby("segment")["sum"].median())
      .sort_values("revenue", ascending=False)
      .round(3)
)
print(segment.to_string())

# 5. Which categories does each segment buy? (shares within each segment)
mix = pd.crosstab(df["segment"], df["category"], values=df["amount"], aggfunc="sum", normalize="index").round(2)
print(mix)

segment.to_csv("segment_summary.csv")
```

```output
                customers  orders  revenue  repeat_share  revenue_share  revenue_per_customer  median_customer_spend
segment
Enterprise             17      86  8820.63         0.802          0.492               518.861                426.120
Small Business         11      55  4576.16         0.800          0.255               416.015                341.700
Consumer               10      44  3930.72         0.773          0.219               393.072                424.900
Unknown                 2      10   605.87         0.800          0.034               302.935                302.935
category        Books  Clothing  Electronics  Groceries  Home  Sports
segment
Consumer         0.02      0.12         0.47       0.13  0.13    0.12
Enterprise       0.06      0.06         0.46       0.05  0.17    0.20
Small Business   0.05      0.07         0.40       0.05  0.23    0.19
Unknown          0.10      0.00         0.00       0.04  0.76    0.10
```

Findings, with the caveats a careful analyst adds:

- **Enterprise** customers are 17 of 40 (43%) but bring 49% of revenue, about 519 per customer against 393 for Consumer.
- **The median tells a different story.** The median Consumer customer (424.90) spends about as much as the median Enterprise customer (426.12). Enterprise's higher average comes from a few very large accounts, such as C032 with 1,770.55. "Enterprise customers are more valuable" is true of the total, not of the typical customer.
- **Repeat behaviour is similar everywhere** (about 80% of orders are repeat orders), so loyalty does not distinguish the segments in this data.
- **Electronics** is 40–47% of spend in every known segment. The "Unknown" segment (2 customers, 10 orders) is mostly Home, but it is far too small to generalise from.
- **The pipeline is safe to re-run.** The `validate=` and the `assert` guarantee that the merge neither dropped nor duplicated transactions.

## Examples

### Basic: wide sales to long and back

```python
import pandas as pd

wide = pd.DataFrame({"region": ["North", "South"], "Q1": [120, 95], "Q2": [130, 101], "Q3": [125, 99], "Q4": [160, 120]})
long = wide.melt(id_vars="region", var_name="quarter", value_name="sales")
long["share_of_region"] = (long["sales"] / long.groupby("region")["sales"].transform("sum")).round(3)
print(long.sort_values(["region", "quarter"]).head(4))
print(long.pivot(index="quarter", columns="region", values="sales"))
```

```output
  region quarter  sales  share_of_region
0  North      Q1    120            0.224
2  North      Q2    130            0.243
4  North      Q3    125            0.234
6  North      Q4    160            0.299
region   North  South
quarter
Q1         120     95
Q2         130    101
Q3         125     99
Q4         160    120
```

### Intermediate: checking a join before trusting it

A small helper that performs a merge **and** reports what happened. Run it on every join in a pipeline. The second call shows the classic type-mismatch failure, in which nothing matches:

```python
import pandas as pd

def checked_merge(left, right, on, how="left", validate="many_to_one"):
    out = left.merge(right, on=on, how=how, validate=validate, indicator=True)
    counts = out["_merge"].value_counts().to_dict()
    print(f"{len(left)} x {len(right)} -> {len(out)} rows | both={counts.get('both', 0)} "
          f"left_only={counts.get('left_only', 0)} right_only={counts.get('right_only', 0)}")
    return out.drop(columns="_merge")

tx = pd.read_csv("transactions.csv").drop_duplicates()
customers = pd.read_csv("customers.csv")
ok = checked_merge(tx, customers[["customer_id", "segment"]], on="customer_id")

numeric_ids = customers.assign(customer_id=customers["customer_id"].str[1:].astype(int))   # 1, 2, ... (wrong type)
tx_numeric = tx.assign(customer_id=tx["customer_id"].str[1:])                              # "001" strings
try:
    checked_merge(tx_numeric, numeric_ids[["customer_id", "segment"]], on="customer_id")
except ValueError as e:
    print("ValueError:", str(e)[:90])
fixed = checked_merge(tx_numeric.assign(customer_id=tx_numeric["customer_id"].astype(int)),
                      numeric_ids[["customer_id", "segment"]], on="customer_id")
```

```output
200 x 40 -> 200 rows | both=200 left_only=0 right_only=0
ValueError: You are trying to merge on object and int64 columns for key 'customer_id'. If you wish to
200 x 40 -> 200 rows | both=200 left_only=0 right_only=0
```

Pandas refuses to join `object` keys with `int64` keys, which is helpful. Mismatches **within** one type, such as `"C001"` vs `"c001"` or `"001"` vs `"1"`, produce zero matches silently. The `both=` count catches those immediately.

### Real-world Data Science: a 30-day rolling customer activity feature

Churn and fraud models often use features like "how much did this customer spend in the 30 days **before** this order?". The word *before* is critical: including the current order leaks the target period into the feature.

```python
import pandas as pd

tx = (pd.read_csv("transactions.csv", parse_dates=["date"])
        .drop_duplicates().dropna(subset=["amount"])
        .sort_values(["customer_id", "date"])
        .reset_index(drop=True))

rolled = (tx.set_index("date")
            .groupby("customer_id")["amount"]
            .rolling("30D", closed="left")          # window (date - 30 days, date): excludes the current row
            .agg(["sum", "count"]))
tx["spend_prev_30d"] = rolled["sum"].fillna(0).to_numpy()
tx["orders_prev_30d"] = rolled["count"].fillna(0).astype(int).to_numpy()
tx["days_since_prev"] = tx.groupby("customer_id")["date"].diff().dt.days

print(tx[tx["customer_id"] == "C011"][["date", "amount", "spend_prev_30d", "orders_prev_30d", "days_since_prev"]])
print(tx[["spend_prev_30d", "orders_prev_30d"]].describe().loc[["mean", "max"]].round(2))
print("orders with any activity in the previous 30 days:", f"{(tx['orders_prev_30d'] > 0).mean():.1%}")
```

```output
         date  amount  spend_prev_30d  orders_prev_30d  days_since_prev
50 2024-01-14   20.81            0.00                0              NaN
51 2024-03-09   19.42            0.00                0             55.0
52 2024-04-06   12.70           19.42                1             28.0
53 2024-05-03  104.82           12.70                1             27.0
54 2024-05-14   32.74          104.82                1             11.0
55 2024-05-19   17.36          137.56                2              5.0
56 2024-06-03   34.39           50.10                2             15.0
57 2024-06-14  487.18           51.75                2             11.0
58 2024-07-25   75.14            0.00                0             41.0
59 2024-09-14   53.47            0.00                0             51.0
60 2024-10-12   12.17           53.47                1             28.0
61 2024-10-24   12.51           12.17                1             12.0
      spend_prev_30d  orders_prev_30d
mean           34.18             0.42
max           493.00             3.00
orders with any activity in the previous 30 days: 31.8%
```

Check the feature by hand on customer C011. The 14 June order (487.18) sees only the 19 May (17.36) and 3 June (34.39) orders, which sum to 51.75. Its own amount is **not** included, because `closed="left"` excludes the right edge of the window. Without that, every feature value would contain the very amount a model might be asked to predict.

Two details make the code correct:

- `.to_numpy()` assigns by position. That is safe only because `tx` is sorted by customer and date, exactly the order `groupby(...).rolling(...)` returns. With an unsorted frame, the values would land on the wrong rows.
- Missing windows (no previous order) are filled with 0 deliberately: "no spend in the last 30 days" really is zero.

## Comparisons with other languages

| Task | Pandas | SQL |
| --- | --- | --- |
| Join | `a.merge(b, on="k", how="left", validate="many_to_one")` | `a LEFT JOIN b USING (k)` |
| Union | `pd.concat([a, b], ignore_index=True)` | `UNION ALL` |
| Pivot | `pivot_table(index=, columns=, values=, aggfunc=)` | `GROUP BY` + `CASE WHEN` / `PIVOT` |
| Unpivot | `melt(id_vars=...)` | `UNPIVOT` / `UNION ALL` |
| Frequency table | `pd.crosstab(a, b)` | `GROUP BY a, b` + `COUNT(*)` |
| Moving average | `rolling(7).mean()` | `AVG(x) OVER (ROWS 6 PRECEDING)` |
| Lag | `groupby(c)[x].shift()` | `LAG(x) OVER (PARTITION BY c ...)` |
| Date bucketing | `resample("ME")` | `DATE_TRUNC('month', d)` + `GROUP BY` |

## Common mistakes

1. **Joining on a non-unique key** without `validate=`, which silently multiplies rows and inflates totals.
2. **Not checking row counts** before and after a merge, or not looking at unmatched keys (`indicator=True`).
3. **Joining keys of different types** (`"001"` vs `1`, `int` vs `str`): nothing matches, or the merge raises an error.
4. **`concat` inside a loop.** Collect a list and concatenate once.
5. **Forgetting `ignore_index=True`** after `concat`, leaving duplicate index labels.
6. **`pivot` on duplicated pairs** (`ValueError`). Use `pivot_table` with an aggregation.
7. **Row-based rolling windows on irregular dates.** Use `asfreq`, or time-based windows like `"30D"`.
8. **Window functions without sorting first**: `shift` and `cumsum` follow row order.
9. **Leakage in rolling features**: a window that includes the current or future rows when predicting the present. Shift by one.
10. **Unreadable multi-step code with many temporary variables.** Use method chains and `pipe`.

## Under the hood

- **`merge`** builds a hash table on the join keys of one side (or sorts both sides) and then gathers rows from each table, much like a database hash join. `validate=` checks key uniqueness with the same hash table, so it is cheap.
- **`concat`** allocates the output once and copies each block into it. Repeated concatenation re-copies everything, which is why it is O(n²) in a loop.
- **`pivot_table`** is `groupby([index, columns]).agg(...)` followed by `unstack()`.
- **`rolling`** with built-in aggregations uses online algorithms (sliding-window sums and Welford-style variance) in Cython: O(n), not O(n × window).
- **`resample`** is a `groupby` on time bins computed from the datetime index.

```python
import pandas as pd

tx = pd.read_csv("transactions.csv").drop_duplicates()
a = pd.pivot_table(tx, index="category", columns="payment_method", values="amount", aggfunc="sum")
b = tx.groupby(["category", "payment_method"])["amount"].sum().unstack()
print(a.equals(b))
```

```output
True
```

## Interview questions

1. **Explain inner, left, right and outer joins. How do you find rows that did not match?** Inner keeps matching keys; left/right keep all rows from one side; outer keeps all keys. Use `indicator=True` and filter on `_merge`.
2. **A left join increased your row count. Why, and how do you prevent it?** The right-side key is not unique, so each left row matched several right rows. Deduplicate or aggregate the right side, and use `validate="many_to_one"`.
3. **What is the difference between `merge`, `join` and `concat`?** `merge` joins on columns (any join type); `join` joins on the index; `concat` stacks tables along an axis without matching keys.
4. **`pivot` vs `pivot_table` vs `melt`?** `pivot` reshapes long to wide without aggregating (it requires unique pairs); `pivot_table` aggregates duplicates; `melt` reshapes wide to long.
5. **How would you compute a 7-day moving average of daily revenue with missing days?** Aggregate per day, `asfreq("D", fill_value=0)`, then `rolling(7).mean()`; or use a time-based window `rolling("7D")` on the datetime index.
6. **How do you compute days since a customer's previous order?** Sort by customer and date, then `df["date"] - df.groupby("customer_id")["date"].shift()`.
7. **How would you speed up a slow Pandas pipeline?** Vectorise, use categoricals and smaller dtypes, read fewer columns, use Parquet, filter early, avoid `apply` and loops, and move to DuckDB or Polars for larger data.

## Summary

- **`merge`** is SQL `JOIN` (`how=`, `on=`/`left_on=`/`right_on=`, `suffixes=`). Always check cardinality with `validate=` and row counts, and look for unmatched keys with `indicator=True`.
- **`join`** merges on the index; for a single lookup column, `map` is simplest. **`concat`** stacks tables (`ignore_index=True`); concatenate once.
- **Reshape**: `pivot_table` (aggregate), `crosstab` (counts and proportions), `melt` (wide → long), `pivot` (long → wide), `stack`/`unstack`. `reset_index()` flattens a MultiIndex.
- **Time windows**: `rolling(n)` or `rolling("30D")`, `asfreq` to fill missing periods, `shift`, `cumsum`, `cumcount` and `rank` per group, and `resample("ME")`.
- Write analyses as **method chains** with `assign` and `pipe`. Optimise with dtypes, Parquet and vectorisation, and export with `to_csv`/`to_parquet`/`to_excel`/`to_json`.

**Next (Phase 8):** visualising data with Matplotlib and Seaborn.
