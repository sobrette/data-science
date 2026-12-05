```python
import pandas as pd
```

## Load and inspect

```python
df = pd.read_csv("file.csv", parse_dates=["date"])
pd.read_excel("f.xlsx", sheet_name="Sheet1")   # needs openpyxl
pd.read_json("f.json"); pd.read_parquet("f.parquet")   # parquet needs pyarrow
pd.read_sql("SELECT * FROM t", connection)
df.head(); df.tail(3); df.shape; df.columns; df.dtypes
df.info(); df.describe(); df["col"].value_counts(); df.isna().sum()
```

## Selecting

| Goal | Code |
|---|---|
| One column (Series) | `df["amount"]` |
| Several columns (DataFrame) | `df[["date", "amount"]]` |
| Rows by **label** | `df.loc[5]`, `df.loc[df["amount"] > 100, ["date", "amount"]]` |
| Rows by **position** | `df.iloc[0]`, `df.iloc[:5, :2]` |
| Filter | `df[(df.a > 0) & (df.b == "x")]`, `df.query("a > 0 and b == 'x'")` |
| Membership | `df[df["city"].isin(["Leeds", "London"])]` |

## Transforming

```python
df["total"] = df["price"] * df["qty"]
df = df.assign(month=lambda d: d["date"].dt.to_period("M"))
df.rename(columns={"amt": "amount"}); df.drop(columns=["tmp"])
df.sort_values(["city", "amount"], ascending=[True, False])
df["amount"] = pd.to_numeric(df["amount"], errors="coerce")
df["city"] = df["city"].str.strip().str.title()
df["segment"] = df["segment"].astype("category")
df.fillna({"amount": 0}); df.dropna(subset=["amount"]); df.drop_duplicates()
```

## Aggregating

```python
df.groupby("category")["amount"].sum()
df.groupby(["city", "category"]).agg(total=("amount", "sum"), n=("amount", "size"))
df["share"] = df["amount"] / df.groupby("category")["amount"].transform("sum")
df.pivot_table(index="month", columns="category", values="amount", aggfunc="sum", fill_value=0)
pd.crosstab(df["category"], df["payment_method"], normalize="index")
```

## Combining and reshaping

```python
a.merge(b, on="id", how="left", validate="one_to_many", indicator=True)
pd.concat([df1, df2], ignore_index=True)
df.melt(id_vars="id", var_name="metric", value_name="value")   # wide → long
long.pivot(index="id", columns="metric", values="value")      # long → wide
df.set_index("date").resample("W")["amount"].sum()
df["amount"].rolling(7).mean(); df["amount"].cumsum(); df["amount"].shift(1)
```

## Export

```python
df.to_csv("out.csv", index=False); df.to_parquet("out.parquet"); df.to_excel("out.xlsx", index=False)
```

## SQL ↔ Pandas

| SQL | Pandas |
|---|---|
| `SELECT a, b FROM t` | `t[["a", "b"]]` |
| `WHERE a > 5` | `t[t["a"] > 5]` |
| `ORDER BY a DESC` | `t.sort_values("a", ascending=False)` |
| `GROUP BY k` + `SUM(v)` | `t.groupby("k")["v"].sum()` |
| `HAVING SUM(v) > 10` | `g = t.groupby("k")["v"].sum(); g[g > 10]` |
| `JOIN u ON t.id = u.id` | `t.merge(u, on="id")` |
| `COUNT(DISTINCT x)` | `t["x"].nunique()` |
| `ROW_NUMBER() OVER (PARTITION BY k ORDER BY d)` | `t.sort_values("d").groupby("k").cumcount() + 1` |
