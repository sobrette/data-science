## Query skeleton (logical order of evaluation)

```sql
SELECT   category, COUNT(*) AS n, SUM(amount) AS revenue   -- 5
FROM     transactions t                                    -- 1
JOIN     customers c ON c.customer_id = t.customer_id      -- 1
WHERE    t.date >= '2024-01-01'                            -- 2
GROUP BY category                                          -- 3
HAVING   SUM(amount) > 1000                                -- 4
ORDER BY revenue DESC                                      -- 6
LIMIT    10;                                               -- 7
```

## Joins

| Join | Keeps |
|---|---|
| `INNER JOIN` | Only matching rows |
| `LEFT JOIN` | All left rows; NULLs where no match |
| `FULL OUTER JOIN` | All rows from both |
| Anti-join | `LEFT JOIN … WHERE right.id IS NULL` |

## CTEs and window functions

```sql
WITH monthly AS (
    SELECT customer_id, DATE_TRUNC('month', date) AS month, SUM(amount) AS spend
    FROM transactions
    GROUP BY 1, 2
)
SELECT customer_id, month, spend,
       SUM(spend)   OVER (PARTITION BY customer_id ORDER BY month) AS running_spend,
       LAG(spend)   OVER (PARTITION BY customer_id ORDER BY month) AS prev_spend,
       ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY spend DESC) AS rank_in_customer,
       AVG(spend)   OVER (ORDER BY month ROWS BETWEEN 2 PRECEDING AND CURRENT ROW) AS moving_avg_3
FROM monthly;
```

## Python connection

```python
import sqlite3
import pandas as pd

with sqlite3.connect("shop.db") as conn:
    df = pd.read_sql("SELECT * FROM transactions WHERE amount > ?", conn, params=(100,))
```

Always use **parameters** (`?` / `%s` / named), never f-strings, to build SQL with user values — that prevents SQL injection.
