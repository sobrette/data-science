export type ProjectCategory = 'Python beginner' | 'Data analysis' | 'Statistics' | 'Machine learning' | 'Production';

export interface Project {
  id: string;
  title: string;
  category: ProjectCategory;
  level: 'beginner' | 'intermediate' | 'advanced';
  summary: string;
  objectives: string[];
  prerequisites: string[]; // chapter ids
  skills: string[];
  dataset: { name: string; details: string };
  milestones: { id: string; title: string; guidance: string }[];
  hints: string[];
  evaluation: string[];
  /** 'full' = complete reference solution included; 'sketch' = solution outline with key code. */
  solutionKind: 'full' | 'sketch';
  solution: string; // markdown
  portfolio: string[];
}

const PORTFOLIO_BASE = [
  'Publish the code in a public Git repository with a README: problem, data, approach, results, how to run.',
  'Pin dependencies (requirements.txt or pyproject.toml) so a reviewer can reproduce your results.',
  'Lead with the outcome in one sentence, then show one clear chart or table that supports it.',
];

export const PROJECTS: Project[] = [
  // ───────────── Python beginner ─────────────
  {
    id: 'calculator', title: 'Command-line calculator', category: 'Python beginner', level: 'beginner',
    summary: 'A REPL-style calculator that reads expressions like `12 * 3.5`, validates input and handles errors without crashing.',
    objectives: ['Read and parse user input', 'Use if/elif or match for dispatch', 'Convert strings to numbers safely', 'Handle ZeroDivisionError and ValueError'],
    prerequisites: ['p1-control-flow', 'p1-strings'], skills: ['input()', 'match', 'float()', 'try/except', 'while loops'],
    dataset: { name: 'None', details: 'Interactive input only.' },
    milestones: [
      { id: 'm1', title: 'Parse one expression', guidance: 'Split "a op b" on whitespace into three parts; convert a and b with float().' },
      { id: 'm2', title: 'Dispatch on the operator', guidance: 'Use match op: case "+": ... Support + - * / ** and %.' },
      { id: 'm3', title: 'Loop until the user types quit', guidance: 'while True: ... break when the input is "quit" or "q".' },
      { id: 'm4', title: 'Handle bad input gracefully', guidance: 'Catch ValueError (not a number / wrong number of parts) and ZeroDivisionError; print a friendly message and continue.' },
    ],
    hints: ['`parts = line.split()` then `if len(parts) != 3:` to validate.', 'Keep the arithmetic in a function `calculate(a, op, b)` so you can test it.'],
    evaluation: ['Never crashes on bad input', 'Arithmetic is correct for all operators', '`calculate` is a pure function with at least 5 pytest tests'],
    solutionKind: 'full',
    solution: `\`\`\`python
def calculate(a: float, op: str, b: float) -> float:
    match op:
        case "+":
            return a + b
        case "-":
            return a - b
        case "*":
            return a * b
        case "/":
            return a / b          # raises ZeroDivisionError when b == 0
        case "**":
            return a ** b
        case "%":
            return a % b
        case _:
            raise ValueError(f"Unsupported operator: {op!r}")


def main() -> None:
    print("Calculator — type expressions like 3 * 4, or 'quit'.")
    while True:
        line = input("> ").strip()
        if line.lower() in {"quit", "q"}:
            break
        parts = line.split()
        if len(parts) != 3:
            print("Please enter: number operator number")
            continue
        try:
            a, op, b = float(parts[0]), parts[1], float(parts[2])
            print(calculate(a, op, b))
        except ZeroDivisionError:
            print("Cannot divide by zero.")
        except ValueError as exc:
            print(f"Invalid input: {exc}")


if __name__ == "__main__":
    main()
\`\`\`

**Test file (test_calc.py):**

\`\`\`python
import pytest
from calc import calculate

@pytest.mark.parametrize("a, op, b, expected", [(2, "+", 3, 5), (2, "*", 3, 6), (7, "%", 4, 3), (2, "**", 3, 8)])
def test_calculate(a, op, b, expected):
    assert calculate(a, op, b) == expected

def test_divide_by_zero():
    with pytest.raises(ZeroDivisionError):
        calculate(1, "/", 0)
\`\`\``,
    portfolio: ['Small, but a good place to show tests and clean structure. Mention the `if __name__ == "__main__"` guard and the pure `calculate` function.'],
  },
  {
    id: 'expense-tracker', title: 'Expense tracking program', category: 'Python beginner', level: 'beginner',
    summary: 'Record expenses (date, category, amount, note) in memory, list them, and summarise spending per category.',
    objectives: ['Model records as dictionaries', 'Aggregate with dict.get / defaultdict', 'Format output with f-strings', 'Organise code into functions'],
    prerequisites: ['p2-dicts-sets', 'p3-functions-basics'], skills: ['lists of dicts', 'functions', 'f-strings', 'sorted(key=)'],
    dataset: { name: 'Your own entries', details: 'Typed in by the user.' },
    milestones: [
      { id: 'm1', title: 'Add an expense', guidance: 'Function add_expense(expenses, date, category, amount, note="") appends a dict.' },
      { id: 'm2', title: 'List expenses sorted by date', guidance: 'sorted(expenses, key=lambda e: e["date"]).' },
      { id: 'm3', title: 'Summary by category', guidance: 'Return a dict category → total, then print largest first.' },
      { id: 'm4', title: 'Menu loop', guidance: 'Text menu: 1) add 2) list 3) summary 4) quit.' },
    ],
    hints: ['Store amounts as float but display with :.2f.', 'Validate the date with datetime.date.fromisoformat().'],
    evaluation: ['Totals are correct', 'Invalid amounts/dates are rejected', 'Functions have type hints and docstrings'],
    solutionKind: 'full',
    solution: `\`\`\`python
from collections import defaultdict
from datetime import date


def add_expense(expenses: list[dict], when: str, category: str, amount: float, note: str = "") -> None:
    """Validate and append one expense record."""
    if amount <= 0:
        raise ValueError("amount must be positive")
    expenses.append({"date": date.fromisoformat(when), "category": category.strip().title(), "amount": amount, "note": note})


def summary_by_category(expenses: list[dict]) -> dict[str, float]:
    totals: defaultdict[str, float] = defaultdict(float)
    for e in expenses:
        totals[e["category"]] += e["amount"]
    return dict(sorted(totals.items(), key=lambda kv: kv[1], reverse=True))


expenses: list[dict] = []
add_expense(expenses, "2024-03-02", "groceries", 54.20)
add_expense(expenses, "2024-03-01", "transport", 12.50, "train")
add_expense(expenses, "2024-03-05", "Groceries", 23.10)

for e in sorted(expenses, key=lambda e: e["date"]):
    print(f"{e['date']}  {e['category']:<10} {e['amount']:>8.2f}  {e['note']}")
print(summary_by_category(expenses))
\`\`\``,
    portfolio: PORTFOLIO_BASE.slice(0, 1),
  },
  {
    id: 'csv-reader', title: 'CSV transaction reader', category: 'Python beginner', level: 'beginner',
    summary: 'Read transactions.csv with the csv module, convert types, skip bad rows and report totals — without Pandas.',
    objectives: ['Use csv.DictReader and with', 'Convert strings to numbers and dates', 'Count and report invalid rows'],
    prerequisites: ['p4-files-data-formats', 'p4-exceptions-debugging'], skills: ['csv', 'pathlib', 'try/except', 'datetime'],
    dataset: { name: 'transactions.csv (synthetic)', details: 'Available in the Python Playground datasets tab; 201 rows with 5 missing amounts and a duplicate.' },
    milestones: [
      { id: 'm1', title: 'Read every row as a dict', guidance: 'with open(path, newline="", encoding="utf-8") as f: reader = csv.DictReader(f)' },
      { id: 'm2', title: 'Convert and validate', guidance: 'float(row["amount"]) inside try/except ValueError; count failures.' },
      { id: 'm3', title: 'Remove duplicates', guidance: 'Track seen transaction_ids in a set.' },
      { id: 'm4', title: 'Report', guidance: 'Valid rows, invalid rows, duplicates, total and mean amount, total per month.' },
    ],
    hints: ['A blank cell is the empty string "" — float("") raises ValueError.', 'Month key: row["date"][:7] gives "2024-03".'],
    evaluation: ['Reports 5 invalid amounts and 1 duplicate on the sample data', 'Never crashes on malformed rows'],
    solutionKind: 'full',
    solution: `\`\`\`python
import csv
from collections import defaultdict
from pathlib import Path

path = Path("transactions.csv")
seen: set[str] = set()
valid, invalid, duplicates = [], 0, 0
by_month: defaultdict[str, float] = defaultdict(float)

with path.open(newline="", encoding="utf-8") as f:
    for row in csv.DictReader(f):
        if row["transaction_id"] in seen:
            duplicates += 1
            continue
        seen.add(row["transaction_id"])
        try:
            amount = float(row["amount"])
        except ValueError:
            invalid += 1
            continue
        valid.append(amount)
        by_month[row["date"][:7]] += amount

print(f"valid={len(valid)} invalid={invalid} duplicates={duplicates}")
print(f"total={sum(valid):.2f} mean={sum(valid) / len(valid):.2f}")
for month in sorted(by_month):
    print(month, round(by_month[month], 2))
\`\`\``,
    portfolio: ['Compare your hand-written version to a 3-line Pandas version later — a nice before/after story for your README.'],
  },
  {
    id: 'customer-records', title: 'Customer record management', category: 'Python beginner', level: 'beginner',
    summary: 'A small in-memory customer store built with a dataclass and a repository class: add, find, update, delete and search.',
    objectives: ['Model entities with @dataclass', 'Encapsulate storage in a class', 'Raise custom exceptions', 'Write pytest tests'],
    prerequisites: ['p5-inheritance-dataclasses', 'p4-testing-projects'], skills: ['dataclasses', 'classes', 'custom exceptions', 'pytest'],
    dataset: { name: 'customers.csv (synthetic)', details: 'Load it to seed the store.' },
    milestones: [
      { id: 'm1', title: 'Customer dataclass', guidance: '@dataclass with id, name, city, signup_date, segment: str | None.' },
      { id: 'm2', title: 'CustomerRepository', guidance: 'Methods add, get, update, delete, search(city=..., segment=...). Store in a dict keyed by id.' },
      { id: 'm3', title: 'Errors', guidance: 'Raise CustomerNotFound(KeyError) and DuplicateCustomer(ValueError).' },
      { id: 'm4', title: 'Tests', guidance: 'One test per method plus the error cases.' },
    ],
    hints: ['Normalise city with .strip().title() when loading.', 'search can use **criteria and getattr.'],
    evaluation: ['All CRUD operations tested', 'Searching is case-insensitive', 'No duplicated ids possible'],
    solutionKind: 'full',
    solution: `\`\`\`python
from dataclasses import dataclass
from datetime import date


class CustomerNotFound(KeyError):
    pass


class DuplicateCustomer(ValueError):
    pass


@dataclass
class Customer:
    id: str
    name: str
    city: str
    signup_date: date
    segment: str | None = None


class CustomerRepository:
    def __init__(self) -> None:
        self._items: dict[str, Customer] = {}

    def add(self, c: Customer) -> None:
        if c.id in self._items:
            raise DuplicateCustomer(c.id)
        self._items[c.id] = c

    def get(self, customer_id: str) -> Customer:
        try:
            return self._items[customer_id]
        except KeyError:
            raise CustomerNotFound(customer_id) from None

    def delete(self, customer_id: str) -> None:
        self.get(customer_id)
        del self._items[customer_id]

    def search(self, **criteria: str) -> list[Customer]:
        return [c for c in self._items.values()
                if all(str(getattr(c, k, "")).lower() == v.lower() for k, v in criteria.items())]

    def __len__(self) -> int:
        return len(self._items)
\`\`\``,
    portfolio: ['Show the class design and the tests; explain why dataclasses remove boilerplate compared with C# classes.'],
  },
  {
    id: 'sales-summary', title: 'Sales summary generator', category: 'Python beginner', level: 'beginner',
    summary: 'Generate a formatted text report (top categories, best customers, monthly totals) from transactions.csv using only the standard library.',
    objectives: ['Combine csv, collections.Counter and defaultdict', 'Sort with key functions', 'Write a report file'],
    prerequisites: ['p4-files-data-formats', 'p2-comprehensions-builtins'], skills: ['Counter', 'sorted', 'f-string alignment', 'file writing'],
    dataset: { name: 'transactions.csv (synthetic)', details: 'Playground datasets tab.' },
    milestones: [
      { id: 'm1', title: 'Load and clean', guidance: 'Reuse your CSV reader: skip invalid and duplicate rows.' },
      { id: 'm2', title: 'Aggregate', guidance: 'Totals per category, per customer and per month.' },
      { id: 'm3', title: 'Format', guidance: 'Aligned columns with f"{name:<15}{value:>10.2f}".' },
      { id: 'm4', title: 'Write report.txt', guidance: 'Path("report.txt").write_text(report, encoding="utf-8").' },
    ],
    hints: ['Counter.most_common(5) gives the top 5.'],
    evaluation: ['Numbers reconcile: sum of category totals equals grand total', 'Report is readable'],
    solutionKind: 'sketch',
    solution: `\`\`\`python
from collections import Counter
spend_by_customer = Counter()
for row in clean_rows:              # from the CSV reader project
    spend_by_customer[row["customer_id"]] += float(row["amount"])
lines = ["Top customers", "-" * 25]
lines += [f"{cid:<10}{total:>12.2f}" for cid, total in spend_by_customer.most_common(5)]
Path("report.txt").write_text("\\n".join(lines), encoding="utf-8")
\`\`\``,
    portfolio: PORTFOLIO_BASE.slice(0, 1),
  },
  {
    id: 'json-processing', title: 'JSON data processing program', category: 'Python beginner', level: 'beginner',
    summary: 'Flatten nested JSON order records (as returned by a REST API) into rows, validate fields and write CSV.',
    objectives: ['Navigate nested dicts and lists', 'Use json.load / json.dump', 'Handle missing keys with .get()'],
    prerequisites: ['p4-files-data-formats', 'p2-dicts-sets'], skills: ['json', 'nested data', 'csv.DictWriter'],
    dataset: { name: 'orders.json (create it)', details: 'Write 5–10 orders: {"id", "customer": {"id", "email"}, "items": [{"sku", "qty", "price"}]}.' },
    milestones: [
      { id: 'm1', title: 'Load JSON', guidance: 'with open("orders.json") as f: orders = json.load(f)' },
      { id: 'm2', title: 'Flatten', guidance: 'One output row per order item, carrying order and customer ids.' },
      { id: 'm3', title: 'Validate', guidance: 'Skip items with qty <= 0; default missing email to None.' },
      { id: 'm4', title: 'Write CSV', guidance: 'csv.DictWriter with fieldnames.' },
    ],
    hints: ['A nested list comprehension can flatten: [ {...} for o in orders for item in o["items"] ].'],
    evaluation: ['Row count equals total valid items', 'Handles missing optional fields'],
    solutionKind: 'sketch',
    solution: `\`\`\`python
import csv, json
with open("orders.json", encoding="utf-8") as f:
    orders = json.load(f)
rows = [
    {"order_id": o["id"], "customer_id": o["customer"]["id"], "email": o["customer"].get("email"),
     "sku": it["sku"], "qty": it["qty"], "line_total": it["qty"] * it["price"]}
    for o in orders for it in o.get("items", []) if it.get("qty", 0) > 0
]
with open("order_items.csv", "w", newline="", encoding="utf-8") as f:
    writer = csv.DictWriter(f, fieldnames=list(rows[0]))
    writer.writeheader()
    writer.writerows(rows)
\`\`\``,
    portfolio: ['Mention that this mirrors real API ingestion work — a direct bridge from your SE experience.'],
  },
  // ───────────── Data analysis ─────────────
  {
    id: 'personal-expense-analysis', title: 'Personal expense analysis', category: 'Data analysis', level: 'intermediate',
    summary: 'Analyse a year of (synthetic or your own exported) bank transactions with Pandas: monthly trends, category mix, unusual spend.',
    objectives: ['Load and clean with Pandas', 'Group by month and category', 'Visualise trends', 'Write findings'],
    prerequisites: ['p7-pandas-transform', 'p8-matplotlib-seaborn'], skills: ['read_csv', 'to_datetime', 'groupby', 'resample', 'matplotlib'],
    dataset: { name: 'transactions.csv (synthetic) or your bank export', details: 'Remove personal identifiers before publishing anything.' },
    milestones: [
      { id: 'm1', title: 'Clean', guidance: 'Parse dates, drop duplicates, decide how to treat missing amounts (document it).' },
      { id: 'm2', title: 'Monthly totals', guidance: 'df.set_index("date").resample("MS")["amount"].sum()' },
      { id: 'm3', title: 'Category mix', guidance: 'pivot_table(index=month, columns="category", values="amount", aggfunc="sum")' },
      { id: 'm4', title: 'Unusual transactions', guidance: 'Flag amounts above the category 95th percentile.' },
      { id: 'm5', title: 'Write 3 findings', guidance: 'Each: observation, evidence (number/chart), so-what.' },
    ],
    hints: ['groupby("category")["amount"].transform(lambda s: s.quantile(0.95)) gives each row its category threshold.'],
    evaluation: ['Cleaning decisions are stated', 'Charts have titles, labelled axes and units', 'Findings are supported by numbers'],
    solutionKind: 'full',
    solution: `\`\`\`python
import pandas as pd
import matplotlib.pyplot as plt

df = (pd.read_csv("transactions.csv", parse_dates=["date"])
        .drop_duplicates()
        .dropna(subset=["amount"]))          # 5 rows dropped — documented in README

monthly = df.set_index("date").resample("MS")["amount"].sum()
mix = df.pivot_table(index=df["date"].dt.to_period("M"), columns="category",
                     values="amount", aggfunc="sum", fill_value=0)
df["p95"] = df.groupby("category")["amount"].transform(lambda s: s.quantile(0.95))
unusual = df[df["amount"] > df["p95"]].sort_values("amount", ascending=False)

fig, ax = plt.subplots(figsize=(8, 3))
monthly.plot(ax=ax, marker="o")
ax.set(title="Monthly spend (GBP)", xlabel="", ylabel="GBP")
print(mix.sum().sort_values(ascending=False).round(2))
print(unusual[["date", "category", "amount"]].head())
\`\`\``,
    portfolio: PORTFOLIO_BASE,
  },
  {
    id: 'ecommerce-sales', title: 'E-commerce sales analysis', category: 'Data analysis', level: 'intermediate',
    summary: 'Join transactions to customers and answer: which segments, cities and categories drive revenue, and how does it change over the year?',
    objectives: ['Merge tables and validate joins', 'Compute KPIs (revenue, AOV, customers)', 'Segment analysis'],
    prerequisites: ['p7-pandas-combine-reshape'], skills: ['merge(validate=)', 'pivot_table', 'KPIs'],
    dataset: { name: 'transactions.csv + customers.csv (synthetic)', details: 'Note: city casing and missing segments need cleaning first.' },
    milestones: [
      { id: 'm1', title: 'Clean both tables', guidance: 'Title-case cities; fill missing segment with "Unknown".' },
      { id: 'm2', title: 'Merge', guidance: 'tx.merge(customers, on="customer_id", how="left", validate="many_to_one", indicator=True)' },
      { id: 'm3', title: 'KPIs', guidance: 'Revenue, orders, unique customers, average order value per segment.' },
      { id: 'm4', title: 'Trend', guidance: 'Monthly revenue by segment.' },
    ],
    hints: ['Check `merged["_merge"].value_counts()` — every row should be "both".'],
    evaluation: ['Join validated', 'KPI definitions written down', 'At least one actionable recommendation'],
    solutionKind: 'sketch',
    solution: `\`\`\`python
customers["city"] = customers["city"].str.strip().str.title()
customers["segment"] = customers["segment"].fillna("Unknown")
m = tx.merge(customers, on="customer_id", how="left", validate="many_to_one", indicator=True)
assert (m["_merge"] == "both").all()
kpis = m.groupby("segment").agg(revenue=("amount", "sum"), orders=("transaction_id", "nunique"),
                                customers=("customer_id", "nunique"))
kpis["aov"] = kpis["revenue"] / kpis["orders"]
\`\`\``,
    portfolio: PORTFOLIO_BASE,
  },
  {
    id: 'customer-data-cleaning', title: 'Customer transaction data cleaning', category: 'Data analysis', level: 'intermediate',
    summary: 'Build a reusable, tested cleaning function that produces an analysis-ready table and a data-quality report.',
    objectives: ['Write a cleaning pipeline as functions', 'Produce a data-quality report', 'Test the pipeline'],
    prerequisites: ['p7-pandas-transform', 'p4-testing-projects'], skills: ['method chaining', 'pytest', 'assertions'],
    dataset: { name: 'transactions.csv + customers.csv (synthetic)', details: 'Contains injected quality issues.' },
    milestones: [
      { id: 'm1', title: 'Profile', guidance: 'Missing values, duplicates, invalid categories, value ranges per column.' },
      { id: 'm2', title: 'Clean function', guidance: 'def clean(df) -> pd.DataFrame using .pipe() steps.' },
      { id: 'm3', title: 'Quality report', guidance: 'Return a dict of counts before/after each step.' },
      { id: 'm4', title: 'Tests', guidance: 'Tiny hand-made DataFrames that exercise each rule.' },
    ],
    hints: ['Keep raw data immutable — never overwrite the input file.'],
    evaluation: ['Idempotent: clean(clean(df)) == clean(df)', 'Every dropped row is accounted for'],
    solutionKind: 'sketch',
    solution: `\`\`\`python
def clean(df: pd.DataFrame) -> pd.DataFrame:
    return (df.drop_duplicates()
              .assign(date=lambda d: pd.to_datetime(d["date"], errors="coerce"),
                      amount=lambda d: pd.to_numeric(d["amount"], errors="coerce"))
              .dropna(subset=["date", "amount"])
              .query("amount > 0"))

def test_clean_drops_duplicates():
    df = pd.DataFrame({"date": ["2024-01-01"] * 2, "amount": [5, 5]})
    assert len(clean(df)) == 1
\`\`\``,
    portfolio: ['Hiring managers love evidence of data-quality thinking — show the before/after report.'],
  },
  {
    id: 'salary-analysis', title: 'Employee salary analysis', category: 'Data analysis', level: 'intermediate',
    summary: 'Describe salary distributions across departments and seniority, check for pay gaps and communicate uncertainty.',
    objectives: ['Robust summaries (median, IQR)', 'Box/violin plots', 'Careful, non-causal interpretation'],
    prerequisites: ['p8-matplotlib-seaborn'], skills: ['groupby', 'quantile', 'seaborn'],
    dataset: { name: 'Synthetic: generate with NumPy', details: 'Create 500 employees with department, level, years and salary; document the generating process.' },
    milestones: [
      { id: 'm1', title: 'Generate data', guidance: 'Use np.random.default_rng(42).' },
      { id: 'm2', title: 'Distributions', guidance: 'Histogram and box plots by department.' },
      { id: 'm3', title: 'Compare like with like', guidance: 'Compare within level to avoid confounding by seniority.' },
    ],
    hints: ['Medians are more robust than means for skewed salary data.'],
    evaluation: ['Uses robust statistics', 'Does not make causal claims from observational data'],
    solutionKind: 'sketch',
    solution: '```python\nsummary = df.groupby(["department", "level"])["salary"].describe()[["count", "50%", "25%", "75%"]]\n```',
    portfolio: PORTFOLIO_BASE,
  },
  {
    id: 'retail-visualization', title: 'Retail sales visualisation', category: 'Data analysis', level: 'intermediate',
    summary: 'Create a one-page visual report (4–6 charts) that answers a clear business question about retail sales.',
    objectives: ['Choose appropriate chart types', 'Use subplots and consistent styling', 'Avoid misleading axes'],
    prerequisites: ['p8-matplotlib-seaborn'], skills: ['fig, axes = plt.subplots', 'annotations', 'storytelling'],
    dataset: { name: 'transactions.csv (synthetic)', details: '' },
    milestones: [
      { id: 'm1', title: 'Define the question', guidance: 'One sentence: “Which categories should we promote in Q4?”' },
      { id: 'm2', title: 'Draft charts', guidance: 'Trend, mix, distribution, comparison.' },
      { id: 'm3', title: 'Polish', guidance: 'Titles that state the takeaway; annotate key points.' },
    ],
    hints: ['A chart title like “Electronics drive 40% of revenue” beats “Revenue by category”.'],
    evaluation: ['Every chart answers part of the question', 'No truncated bar-chart axes'],
    solutionKind: 'sketch',
    solution: '```python\nfig, axes = plt.subplots(2, 2, figsize=(11, 7), constrained_layout=True)\nmonthly.plot(ax=axes[0, 0], title="Revenue grew in Q4")\n```',
    portfolio: PORTFOLIO_BASE,
  },
  // ───────────── Statistics ─────────────
  {
    id: 'ab-test', title: 'A/B test analysis', category: 'Statistics', level: 'intermediate',
    summary: 'Analyse ab_test.csv: conversion rates, a two-proportion z-test, a confidence interval for the lift and a decision.',
    objectives: ['State hypotheses before looking', 'Compute test statistic and p-value', 'Report effect size with a CI', 'Make a business decision'],
    prerequisites: ['p7-pandas-transform'], skills: ['groupby', 'statsmodels proportions_ztest', 'confidence intervals'],
    dataset: { name: 'ab_test.csv (synthetic)', details: '600 users; true rates 10% vs 13% (you are told so you can check your analysis).' },
    milestones: [
      { id: 'm1', title: 'Pre-register', guidance: 'H0: p_t = p_c; H1: p_t ≠ p_c; α = 0.05; primary metric = conversion.' },
      { id: 'm2', title: 'Compute rates', guidance: 'df.groupby("group")["converted"].agg(["sum", "count", "mean"])' },
      { id: 'm3', title: 'Test', guidance: 'statsmodels.stats.proportion.proportions_ztest' },
      { id: 'm4', title: 'CI for the difference', guidance: 'diff ± 1.96·sqrt(p1(1−p1)/n1 + p2(1−p2)/n2)' },
      { id: 'm5', title: 'Power check', guidance: 'Was 300 per group enough to detect a 3-point lift? (statsmodels NormalIndPower)' },
    ],
    hints: ['Low power means “not significant” is weak evidence of “no effect”.'],
    evaluation: ['Hypotheses stated first', 'p-value interpreted correctly', 'Recommendation accounts for power and CI'],
    solutionKind: 'full',
    solution: `\`\`\`python
import numpy as np
import pandas as pd
from statsmodels.stats.proportion import proportions_ztest
from statsmodels.stats.power import NormalIndPower
from statsmodels.stats.proportion import proportion_effectsize

df = pd.read_csv("ab_test.csv")
g = df.groupby("group")["converted"].agg(["sum", "count", "mean"])
print(g)

successes = g.loc[["treatment", "control"], "sum"].to_numpy()
totals = g.loc[["treatment", "control"], "count"].to_numpy()
z, p = proportions_ztest(successes, totals)
p_t, p_c = successes / totals
diff = p_t - p_c
se = np.sqrt(p_t * (1 - p_t) / totals[0] + p_c * (1 - p_c) / totals[1])
print(f"lift = {diff:.3f}, 95% CI = [{diff - 1.96 * se:.3f}, {diff + 1.96 * se:.3f}], z = {z:.2f}, p = {p:.3f}")

power = NormalIndPower().power(effect_size=proportion_effectsize(0.13, 0.10), nobs1=300, alpha=0.05)
print(f"power to detect 10% -> 13% with 300 per group: {power:.2f}")
\`\`\`

**Interpretation:** with ~300 users per group the power to detect a 3-point lift is only about 0.2, so a non-significant result here would *not* show the change is useless. In fact, in this particular sample the treatment converted slightly *less* than control (8.7% vs 9.3%) even though the true rates are 10% vs 13% — exactly the kind of misleading result an underpowered test produces. Recommend running longer to the sample size computed by \`NormalIndPower().solve_power(...)\`.`,
    portfolio: ['Write it as a one-page experiment readout: hypothesis, design, result with CI, decision, risks.'],
  },
  {
    id: 'campaign-evaluation', title: 'Marketing campaign evaluation', category: 'Statistics', level: 'advanced',
    summary: 'Estimate the effect of a campaign when assignment was not random: discuss confounding and use stratification or regression adjustment.',
    objectives: ['Identify confounders', 'Compare naive vs adjusted estimates', 'Communicate causal limits'],
    prerequisites: ['p7-pandas-combine-reshape'], skills: ['statsmodels OLS', 'stratification'],
    dataset: { name: 'Synthetic: simulate with known effect', details: 'Make high-value customers more likely to be targeted, so the naive comparison is biased.' },
    milestones: [
      { id: 'm1', title: 'Simulate', guidance: 'Known true effect lets you check estimators.' },
      { id: 'm2', title: 'Naive estimate', guidance: 'Difference in means — biased.' },
      { id: 'm3', title: 'Adjusted', guidance: 'smf.ols("spend ~ treated + prior_spend", df).fit()' },
    ],
    hints: ['Plot spend vs prior_spend coloured by treated.'],
    evaluation: ['Explains why the naive estimate is biased', 'Adjusted estimate close to the true effect'],
    solutionKind: 'sketch',
    solution: '```python\nimport statsmodels.formula.api as smf\nmodel = smf.ols("spend ~ treated + prior_spend", data=df).fit()\nprint(model.params["treated"], model.conf_int().loc["treated"])\n```',
    portfolio: PORTFOLIO_BASE,
  },
  {
    id: 'customer-behaviour', title: 'Customer behaviour analysis', category: 'Statistics', level: 'intermediate',
    summary: 'Do purchase amounts differ by payment method or category? Choose tests appropriate to the data (ANOVA vs Kruskal–Wallis, chi-square).',
    objectives: ['Check assumptions', 'Choose parametric vs non-parametric tests', 'Report effect sizes'],
    prerequisites: ['p7-pandas-transform'], skills: ['scipy.stats', 'chi2_contingency', 'kruskal'],
    dataset: { name: 'transactions.csv (synthetic)', details: '' },
    milestones: [
      { id: 'm1', title: 'Explore distributions', guidance: 'Amounts are right-skewed — look before testing.' },
      { id: 'm2', title: 'Test', guidance: 'Kruskal–Wallis for amount across payment methods; chi-square for category × payment method.' },
      { id: 'm3', title: 'Report', guidance: 'Effect sizes, not only p-values.' },
    ],
    hints: ['pd.crosstab produces the contingency table for chi2_contingency.'],
    evaluation: ['Test choice justified', 'Multiple-testing considered'],
    solutionKind: 'sketch',
    solution: '```python\nfrom scipy import stats\ngroups = [g["amount"].dropna() for _, g in df.groupby("payment_method")]\nprint(stats.kruskal(*groups))\nprint(stats.chi2_contingency(pd.crosstab(df["category"], df["payment_method"])))\n```',
    portfolio: PORTFOLIO_BASE,
  },
  {
    id: 'hypothesis-testing', title: 'Hypothesis testing workbook', category: 'Statistics', level: 'intermediate',
    summary: 'Simulate Type I error rates, power curves and the effect of peeking to build intuition you can explain in interviews.',
    objectives: ['Simulate the null', 'Draw power curves', 'Show why optional stopping inflates false positives'],
    prerequisites: ['p6-numpy-computation'], skills: ['NumPy simulation', 'scipy.stats.ttest_ind'],
    dataset: { name: 'Simulated', details: '' },
    milestones: [
      { id: 'm1', title: 'Type I error', guidance: '10,000 simulated A/A tests — fraction with p < 0.05 ≈ 0.05.' },
      { id: 'm2', title: 'Power curve', guidance: 'Vary n and effect size.' },
      { id: 'm3', title: 'Peeking', guidance: 'Test after every 50 users and stop at first p < 0.05.' },
    ],
    hints: ['Use rng = np.random.default_rng(0) for reproducibility.'],
    evaluation: ['Simulated rates match theory', 'Clear plots'],
    solutionKind: 'sketch',
    solution: '```python\nrng = np.random.default_rng(0)\np = [stats.ttest_ind(rng.normal(size=30), rng.normal(size=30)).pvalue for _ in range(10_000)]\nprint(np.mean(np.array(p) < 0.05))   # close to 0.05\n```',
    portfolio: ['Great interview material: “I simulated why peeking breaks p-values.”'],
  },
  {
    id: 'statistical-report', title: 'Statistical business report', category: 'Statistics', level: 'advanced',
    summary: 'Write a 2-page report for a non-technical stakeholder from one of your statistics projects, with uncertainty communicated honestly.',
    objectives: ['Executive summary', 'Visual evidence', 'Uncertainty and limitations'],
    prerequisites: ['p8-matplotlib-seaborn'], skills: ['writing', 'charts'],
    dataset: { name: 'Re-use a previous project', details: '' },
    milestones: [
      { id: 'm1', title: 'Executive summary', guidance: '3 bullet points: finding, size of effect, recommendation.' },
      { id: 'm2', title: 'Evidence', guidance: 'One chart, one table.' },
      { id: 'm3', title: 'Limitations', guidance: 'Data, method and generalisability caveats.' },
    ],
    hints: ['Say “we estimate a 2–5 point lift” instead of “p < 0.05”.'],
    evaluation: ['A non-technical reader can act on it'],
    solutionKind: 'sketch',
    solution: 'Structure: **Summary → Context → Method (one paragraph) → Results (chart + CI) → Recommendation → Limitations → Appendix (technical detail).**',
    portfolio: ['Link the PDF from your portfolio site next to the code.'],
  },
  // ───────────── Machine learning ─────────────
  {
    id: 'house-prices', title: 'House price prediction', category: 'Machine learning', level: 'intermediate',
    summary: 'Predict price_k from houses.csv with a leakage-free scikit-learn pipeline, compare against a baseline and interpret coefficients.',
    objectives: ['Train/test split before any fitting', 'Baseline vs linear model vs tree ensemble', 'Cross-validated evaluation', 'Interpret coefficients'],
    prerequisites: ['p7-pandas-foundations', 'p6-numpy-computation'], skills: ['train_test_split', 'Pipeline', 'StandardScaler', 'cross_val_score', 'RMSE/MAE'],
    dataset: { name: 'houses.csv (synthetic)', details: 'Generated from price = 60 + 2.4·area + 12·bedrooms − 0.9·age − 4.5·distance + noise, so you can verify your model recovers the truth.' },
    milestones: [
      { id: 'm1', title: 'Split', guidance: 'X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)' },
      { id: 'm2', title: 'Baseline', guidance: 'DummyRegressor(strategy="mean") — any model must beat this.' },
      { id: 'm3', title: 'Linear pipeline', guidance: 'make_pipeline(StandardScaler(), LinearRegression())' },
      { id: 'm4', title: 'Cross-validate and compare', guidance: 'cross_val_score with scoring="neg_root_mean_squared_error".' },
      { id: 'm5', title: 'Evaluate once on test', guidance: 'Only after choosing the model.' },
    ],
    hints: ['Coefficients of a pipeline: pipe[-1].coef_ (in scaled units) — refit without scaling to compare with the generating formula.'],
    evaluation: ['No leakage (scaler fitted inside the pipeline)', 'Beats the baseline', 'Test set used exactly once'],
    solutionKind: 'full',
    solution: `\`\`\`python
import pandas as pd
from sklearn.dummy import DummyRegressor
from sklearn.ensemble import RandomForestRegressor
from sklearn.linear_model import LinearRegression
from sklearn.metrics import mean_absolute_error, root_mean_squared_error
from sklearn.model_selection import cross_val_score, train_test_split
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler

df = pd.read_csv("houses.csv")
X = df[["area_sqm", "bedrooms", "age_years", "distance_km"]]
y = df["price_k"]
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)

models = {
    "baseline": DummyRegressor(strategy="mean"),
    "linear": make_pipeline(StandardScaler(), LinearRegression()),
    "forest": RandomForestRegressor(n_estimators=300, random_state=42),
}
for name, model in models.items():
    rmse = -cross_val_score(model, X_train, y_train, cv=5, scoring="neg_root_mean_squared_error")
    print(f"{name:<9} CV RMSE = {rmse.mean():.1f} ± {rmse.std():.1f}")

best = models["linear"].fit(X_train, y_train)
pred = best.predict(X_test)
print("test RMSE", round(root_mean_squared_error(y_test, pred), 1), "MAE", round(mean_absolute_error(y_test, pred), 1))

raw = LinearRegression().fit(X_train, y_train)
print(dict(zip(X.columns, raw.coef_.round(2))), round(raw.intercept_, 1))
\`\`\`

Expect the linear model to win (the data are linear by construction) and the raw coefficients to be close to 2.4, 12, −0.9 and −4.5. *(\`root_mean_squared_error\` requires scikit-learn ≥ 1.4.)*`,
    portfolio: ['Explain the baseline, the leakage-free pipeline and why the simpler model won.', ...PORTFOLIO_BASE.slice(1)],
  },
  {
    id: 'churn', title: 'Customer churn prediction', category: 'Machine learning', level: 'advanced',
    summary: 'Classify which customers will churn using a public telecom churn dataset; choose a threshold from business costs.',
    objectives: ['Handle categorical features with ColumnTransformer', 'Evaluate with ROC-AUC and PR-AUC', 'Pick a cost-based threshold'],
    prerequisites: ['p7-pandas-combine-reshape'], skills: ['ColumnTransformer', 'OneHotEncoder', 'LogisticRegression', 'GradientBoosting', 'precision/recall'],
    dataset: { name: 'IBM Telco Customer Churn (sample dataset)', details: 'Widely used IBM sample data available on Kaggle and IBM’s GitHub; check the licence on the page you download it from.' },
    milestones: [
      { id: 'm1', title: 'EDA and target balance', guidance: 'Churn rate ≈ 26% — note the imbalance.' },
      { id: 'm2', title: 'Preprocessing pipeline', guidance: 'Numeric: impute + scale; categorical: one-hot.' },
      { id: 'm3', title: 'Models', guidance: 'Logistic regression and gradient boosting; stratified CV.' },
      { id: 'm4', title: 'Threshold', guidance: 'Expected profit = TP·(saved value − offer cost) − FP·offer cost.' },
    ],
    hints: ['TotalCharges is stored as text with blanks — convert with pd.to_numeric(errors="coerce").'],
    evaluation: ['Stratified split', 'Threshold justified by costs', 'Feature importance discussed with caution'],
    solutionKind: 'sketch',
    solution: '```python\npre = ColumnTransformer([("num", make_pipeline(SimpleImputer(), StandardScaler()), num_cols),\n                         ("cat", OneHotEncoder(handle_unknown="ignore"), cat_cols)])\nclf = make_pipeline(pre, LogisticRegression(max_iter=1000, class_weight="balanced"))\n```',
    portfolio: PORTFOLIO_BASE,
  },
  {
    id: 'segmentation', title: 'Customer segmentation', category: 'Machine learning', level: 'intermediate',
    summary: 'Build RFM (recency, frequency, monetary) features from transactions and cluster customers with k-means; describe each segment.',
    objectives: ['Feature engineering from events', 'Scaling before distance-based methods', 'Choosing k', 'Naming segments'],
    prerequisites: ['p7-pandas-combine-reshape'], skills: ['groupby/agg', 'StandardScaler', 'KMeans', 'silhouette_score'],
    dataset: { name: 'transactions.csv (synthetic)', details: '' },
    milestones: [
      { id: 'm1', title: 'RFM table', guidance: 'One row per customer.' },
      { id: 'm2', title: 'Scale + cluster', guidance: 'Try k = 2..6; plot inertia and silhouette.' },
      { id: 'm3', title: 'Profile segments', guidance: 'Median RFM per cluster; give business names.' },
    ],
    hints: ['Log-transform monetary value before scaling — it is skewed.'],
    evaluation: ['Scaling applied', 'k justified', 'Segments are actionable'],
    solutionKind: 'sketch',
    solution: '```python\nrfm = tx.groupby("customer_id").agg(recency=("date", lambda d: (snapshot - d.max()).days),\n                                    frequency=("transaction_id", "nunique"), monetary=("amount", "sum"))\n```',
    portfolio: PORTFOLIO_BASE,
  },
  {
    id: 'fraud', title: 'Fraud detection', category: 'Machine learning', level: 'advanced',
    summary: 'Extremely imbalanced classification on the public credit-card fraud dataset: PR-AUC, resampling inside CV, cost-sensitive thresholds.',
    objectives: ['Work with <1% positive class', 'Use PR-AUC', 'Resample only inside training folds'],
    prerequisites: ['p7-pandas-transform'], skills: ['imbalanced-learn', 'average_precision_score', 'StratifiedKFold'],
    dataset: { name: 'Credit Card Fraud Detection (ULB, Kaggle)', details: 'Anonymised PCA features; Open Database licence per the dataset page — verify before use.' },
    milestones: [
      { id: 'm1', title: 'Baseline metrics', guidance: 'Show why accuracy is meaningless here.' },
      { id: 'm2', title: 'Models with class weights', guidance: 'class_weight="balanced".' },
      { id: 'm3', title: 'SMOTE inside an imblearn Pipeline', guidance: 'Never resample before splitting.' },
    ],
    hints: ['A time-based split is more realistic than a random one.'],
    evaluation: ['No resampling leakage', 'PR-AUC reported'],
    solutionKind: 'sketch',
    solution: '```python\nfrom imblearn.pipeline import make_pipeline\nfrom imblearn.over_sampling import SMOTE\npipe = make_pipeline(StandardScaler(), SMOTE(random_state=0), LogisticRegression(max_iter=1000))\n```',
    portfolio: PORTFOLIO_BASE,
  },
  {
    id: 'demand-forecasting', title: 'Demand forecasting', category: 'Machine learning', level: 'advanced',
    summary: 'Forecast weekly demand with seasonal naive, SARIMA and gradient-boosting-with-lags; validate with rolling-origin CV.',
    objectives: ['Time-aware validation', 'Lag/rolling features without leakage', 'Compare to seasonal naive'],
    prerequisites: ['p7-pandas-combine-reshape'], skills: ['statsmodels SARIMAX', 'TimeSeriesSplit', 'MAPE/MASE'],
    dataset: { name: 'Synthetic weekly demand or a public retail dataset', details: 'Generate with trend + seasonality + promotions to start.' },
    milestones: [
      { id: 'm1', title: 'Seasonal naive baseline', guidance: 'y_hat[t] = y[t − 52].' },
      { id: 'm2', title: 'SARIMA', guidance: 'Use the decomposition to choose orders.' },
      { id: 'm3', title: 'ML with lags', guidance: 'shift() features computed only from the past.' },
    ],
    hints: ['Never use shuffle=True for time-series splits.'],
    evaluation: ['Beats seasonal naive', 'No look-ahead leakage'],
    solutionKind: 'sketch',
    solution: '```python\ndf["lag_1"] = df["demand"].shift(1)\ndf["roll_4"] = df["demand"].shift(1).rolling(4).mean()\n```',
    portfolio: PORTFOLIO_BASE,
  },
  {
    id: 'sentiment', title: 'Sentiment analysis', category: 'Machine learning', level: 'advanced',
    summary: 'Classify review sentiment with TF-IDF + logistic regression, then compare to a pre-trained transformer.',
    objectives: ['Text preprocessing', 'TF-IDF features', 'Error analysis on misclassified texts'],
    prerequisites: ['p7-pandas-transform'], skills: ['TfidfVectorizer', 'LogisticRegression', 'Hugging Face pipeline'],
    dataset: { name: 'IMDb Large Movie Review Dataset (Maas et al., 2011)', details: 'Freely available for research; cite the paper.' },
    milestones: [
      { id: 'm1', title: 'TF-IDF baseline', guidance: 'Pipeline(TfidfVectorizer(ngram_range=(1,2)), LogisticRegression())' },
      { id: 'm2', title: 'Error analysis', guidance: 'Read 30 mistakes; categorise them.' },
      { id: 'm3', title: 'Transformer comparison', guidance: 'Accuracy vs latency vs cost.' },
    ],
    hints: ['Fit the vectoriser only on training text.'],
    evaluation: ['Honest comparison including inference cost'],
    solutionKind: 'sketch',
    solution: '```python\nclf = make_pipeline(TfidfVectorizer(ngram_range=(1, 2), min_df=2), LogisticRegression(max_iter=1000))\n```',
    portfolio: PORTFOLIO_BASE,
  },
  {
    id: 'recommender', title: 'Recommendation system', category: 'Machine learning', level: 'advanced',
    summary: 'Item-based collaborative filtering on MovieLens with offline evaluation (precision@k, recall@k).',
    objectives: ['User–item matrices', 'Cosine similarity', 'Ranking metrics'],
    prerequisites: ['p6-numpy-computation', 'p7-pandas-combine-reshape'], skills: ['sparse matrices', 'cosine_similarity'],
    dataset: { name: 'MovieLens 100K (GroupLens)', details: 'Free for non-commercial use under the GroupLens licence.' },
    milestones: [
      { id: 'm1', title: 'Popularity baseline', guidance: 'Recommend the most-rated items.' },
      { id: 'm2', title: 'Item-item CF', guidance: 'Cosine similarity between item vectors.' },
      { id: 'm3', title: 'Evaluate', guidance: 'Leave-last-out per user; precision@10.' },
    ],
    hints: ['Use scipy.sparse.csr_matrix for the rating matrix.'],
    evaluation: ['Beats popularity baseline', 'Correct ranking metrics'],
    solutionKind: 'sketch',
    solution: '```python\nfrom sklearn.metrics.pairwise import cosine_similarity\nsim = cosine_similarity(item_user_matrix)\n```',
    portfolio: PORTFOLIO_BASE,
  },
  // ───────────── Production ─────────────
  {
    id: 'ml-api', title: 'Machine learning REST API', category: 'Production', level: 'advanced',
    summary: 'Serve the house-price pipeline with FastAPI and Pydantic validation, containerised with Docker, with tests.',
    objectives: ['Serialise a pipeline with joblib', 'Validate requests with Pydantic', 'Test the API', 'Containerise'],
    prerequisites: ['p4-testing-projects', 'p5-inheritance-dataclasses'], skills: ['FastAPI', 'Pydantic', 'joblib', 'Docker', 'pytest'],
    dataset: { name: 'houses.csv model', details: 'Reuse the trained pipeline.' },
    milestones: [
      { id: 'm1', title: 'Save model', guidance: 'joblib.dump(pipeline, "model.joblib") with the scikit-learn version recorded.' },
      { id: 'm2', title: 'API', guidance: 'POST /predict with a Pydantic model for the four features.' },
      { id: 'm3', title: 'Tests', guidance: 'fastapi.testclient.TestClient.' },
      { id: 'm4', title: 'Docker', guidance: 'Slim Python base image; pinned requirements.' },
    ],
    hints: ['Load the model once at startup, not per request.'],
    evaluation: ['Invalid input returns 422', 'Model version exposed at /health'],
    solutionKind: 'full',
    solution: `\`\`\`python
# app.py
import joblib
import pandas as pd
from fastapi import FastAPI
from pydantic import BaseModel, Field

model = joblib.load("model.joblib")
app = FastAPI(title="House price API")


class House(BaseModel):
    area_sqm: float = Field(gt=10, lt=1000)
    bedrooms: int = Field(ge=0, le=20)
    age_years: float = Field(ge=0, le=300)
    distance_km: float = Field(ge=0, le=200)


@app.get("/health")
def health() -> dict:
    return {"status": "ok", "model": type(model).__name__}


@app.post("/predict")
def predict(house: House) -> dict:
    X = pd.DataFrame([house.model_dump()])
    return {"price_k": float(model.predict(X)[0])}
\`\`\`

Run with \`uvicorn app:app --reload\`; test with \`TestClient(app).post("/predict", json={...})\`.`,
    portfolio: ['This is where your SE background shines — show tests, typing, Docker and CI.'],
  },
  {
    id: 'prediction-pipeline', title: 'Automated prediction pipeline', category: 'Production', level: 'advanced',
    summary: 'A scheduled batch job that validates new data, scores it, writes predictions and logs run metadata.',
    objectives: ['Data validation before scoring', 'Idempotent batch runs', 'Logging and alerting'],
    prerequisites: ['p4-exceptions-debugging', 'p4-testing-projects'], skills: ['logging', 'pandera or pydantic', 'CLI with argparse'],
    dataset: { name: 'Re-use transactions or houses data', details: '' },
    milestones: [
      { id: 'm1', title: 'CLI entry point', guidance: 'python -m scorer --input new.csv --output preds.parquet' },
      { id: 'm2', title: 'Validation', guidance: 'Schema + range checks; fail loudly.' },
      { id: 'm3', title: 'Scheduling', guidance: 'cron / GitHub Actions schedule.' },
    ],
    hints: ['Write outputs to a temp file then rename — atomic writes.'],
    evaluation: ['Bad input never produces predictions', 'Runs are reproducible'],
    solutionKind: 'sketch',
    solution: '```python\nlogging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(message)s")\n```',
    portfolio: ['Diagram the pipeline in your README.'],
  },
  {
    id: 'monitoring-dashboard', title: 'Model monitoring dashboard', category: 'Production', level: 'advanced',
    summary: 'Track input drift (PSI, KS test) and prediction quality over time for a deployed model, in a small Streamlit or Plotly Dash app.',
    objectives: ['Compute drift metrics', 'Alert thresholds', 'Dashboard design'],
    prerequisites: ['p8-matplotlib-seaborn'], skills: ['scipy.stats.ks_2samp', 'PSI', 'Streamlit/Dash'],
    dataset: { name: 'Simulated production traffic with injected drift', details: '' },
    milestones: [
      { id: 'm1', title: 'Simulate drift', guidance: 'Shift a feature mean after week 6.' },
      { id: 'm2', title: 'Drift metrics', guidance: 'PSI per feature per week.' },
      { id: 'm3', title: 'Dashboard', guidance: 'One page: drift, volume, performance.' },
    ],
    hints: ['PSI > 0.2 is a common (heuristic) alert level.'],
    evaluation: ['Detects the injected drift'],
    solutionKind: 'sketch',
    solution: '```python\nfrom scipy.stats import ks_2samp\nstat, p = ks_2samp(reference["area_sqm"], current["area_sqm"])\n```',
    portfolio: PORTFOLIO_BASE,
  },
  {
    id: 'capstone', title: 'End-to-end Data Science capstone', category: 'Production', level: 'advanced',
    summary: 'Choose a real public dataset and business question; deliver EDA, a validated model or analysis, a deployed artefact and a stakeholder report.',
    objectives: ['Problem framing', 'Full DS lifecycle', 'Communication'],
    prerequisites: ['p8-matplotlib-seaborn', 'p4-testing-projects'], skills: ['Everything'],
    dataset: { name: 'Your choice of public dataset', details: 'Check the licence and cite the source.' },
    milestones: [
      { id: 'm1', title: 'Proposal', guidance: 'Question, metric, data, success criteria, risks (1 page).' },
      { id: 'm2', title: 'EDA report', guidance: '' },
      { id: 'm3', title: 'Modelling / analysis', guidance: 'Baseline first.' },
      { id: 'm4', title: 'Deployment', guidance: 'API, dashboard or scheduled job.' },
      { id: 'm5', title: 'Report & presentation', guidance: '10-minute talk.' },
    ],
    hints: ['Scope down ruthlessly; a finished small project beats an unfinished large one.'],
    evaluation: ['Clear question and metric', 'Reproducible', 'Honest limitations'],
    solutionKind: 'sketch',
    solution: 'No single solution — use the evaluation criteria and milestone checklist as your rubric.',
    portfolio: ['Make this the centrepiece of your portfolio and CV.'],
  },
];

export const projectById = (id: string) => PROJECTS.find((p) => p.id === id);
