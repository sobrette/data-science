import type { QuizQuestion } from '../../types';

const quiz: QuizQuestion[] = [
  {
    id: 'p7t-1', kind: 'syntax', reference: 'Filtering data',
    prompt: 'Which expression keeps rows where `amount` is between 50 and 100 inclusive?',
    options: [
      { text: '`df[50 <= df["amount"] <= 100]`', why: 'Chained comparisons use `and` internally and fail on Series.' },
      { text: '`df[df["amount"].between(50, 100)]`', why: 'Correct. `between` is inclusive by default.' },
      { text: '`df.query("amount between 50 and 100")`', why: '`query` has no `between` keyword; use `50 <= amount <= 100` inside the string.' },
      { text: '`df[df["amount"] in range(50, 101)]`', why: '`in` does not work element-wise.' },
    ],
    correct: 1,
    explanation: '`query("50 <= amount <= 100")` also works, because `query` parses its own expressions.',
  },
  {
    id: 'p7t-2', kind: 'debugging', reference: 'Conditional columns',
    prompt: '`df["size"] = np.where(df["amount"] >= 100, "large", "small")` labels rows with a missing amount as what?',
    options: [
      { text: '`NaN`', why: '`np.where` has only two outcomes.' },
      { text: '"small", because `NaN >= 100` is False', why: 'Correct. A silent misclassification.' },
      { text: '"large"', why: 'Comparisons with NaN are False.' },
      { text: 'It raises an error', why: 'No error is raised.' },
    ],
    correct: 1,
    explanation: 'Handle NaN explicitly, for example with `np.select` and an `isna()` condition, or use `pd.cut`.',
  },
  {
    id: 'p7t-3', kind: 'output', reference: 'Data types and conversion',
    prompt: 'What does `pd.to_numeric(pd.Series(["3", "x"]), errors="coerce")` return?',
    options: [
      { text: '`[3.0, NaN]`', why: 'Correct. Unparseable values become NaN.' },
      { text: '`ValueError`', why: 'That is the default `errors="raise"`.' },
      { text: '`["3", "x"]` unchanged', why: 'That was the deprecated `errors="ignore"` behaviour.' },
      { text: '`[3, 0]`', why: 'Bad values are not turned into 0.' },
    ],
    correct: 0,
    explanation: 'After coercing, count the NaNs you created so bad data is not hidden.',
  },
  {
    id: 'p7t-4', kind: 'concept', reference: 'Data types and conversion',
    prompt: 'What is the `"Int64"` dtype (capital I)?',
    options: [
      { text: 'An alias of NumPy `int64`', why: '`int64` cannot hold missing values.' },
      { text: 'Pandas\' nullable integer type, which can hold `<NA>`', why: 'Correct.' },
      { text: 'A 64-character string type', why: 'It is numeric.' },
      { text: 'A deprecated type', why: 'It is current, and recommended for integers with gaps.' },
    ],
    correct: 1,
    explanation: 'It avoids integer columns turning into floats when values are missing.',
  },
  {
    id: 'p7t-5', kind: 'output', reference: 'Missing values',
    prompt: 'For a Series with values `[1.0, NaN, 3.0]`, what does `s.mean()` return?',
    options: [
      { text: '`nan`', why: 'That is NumPy\'s behaviour; Pandas skips NaN by default.' },
      { text: '`2.0`', why: 'Correct.' },
      { text: '`1.333`', why: 'NaN is skipped, not treated as 0.' },
      { text: 'An error', why: 'No error is raised.' },
    ],
    correct: 1,
    explanation: 'Use `skipna=False` to get NumPy\'s propagation behaviour.',
  },
  {
    id: 'p7t-6', kind: 'scenario', reference: 'Strategies',
    prompt: 'Missing product prices vary a lot by category. Which imputation is most sensible?',
    options: [
      { text: 'Fill with 0', why: 'A price of 0 distorts totals and averages.' },
      { text: 'Fill with the overall mean', why: 'This ignores large differences between categories.' },
      { text: 'Fill with each category\'s median via `groupby("category")["price"].transform("median")`', why: 'Correct, and flag the imputed rows.' },
      { text: 'Forward-fill in file order', why: 'File order has no meaning here.' },
    ],
    correct: 2,
    explanation: 'Compute imputation statistics on training data only when modelling.',
  },
  {
    id: 'p7t-7', kind: 'concept', reference: 'Duplicate records',
    prompt: 'Two rows share a `transaction_id` but have different amounts. What should you do?',
    options: [
      { text: '`drop_duplicates()`: it will remove one', why: 'Rows that differ are not exact duplicates, so both remain.' },
      { text: 'Treat it as a conflict that needs a rule (for example, the latest version wins) or an investigation', why: 'Correct.' },
      { text: 'Sum the amounts', why: 'That may double-count.' },
      { text: 'Ignore it', why: 'Key conflicts corrupt joins and totals.' },
    ],
    correct: 1,
    explanation: 'Exact duplicates are easy; conflicting keys need business logic.',
  },
  {
    id: 'p7t-8', kind: 'output', reference: 'String operations',
    prompt: 'What does `pd.Series(["  ada  ", None]).str.strip().str.title()` return?',
    options: [
      { text: '`["Ada", None]`', why: 'Correct. `.str` methods skip missing values.' },
      { text: 'An `AttributeError` on None', why: 'The accessor handles missing values.' },
      { text: '`["Ada", "None"]`', why: 'None is not converted to text.' },
      { text: '`["ADA", None]`', why: '`title` capitalises only the first letter of each word.' },
    ],
    correct: 0,
    explanation: 'Use `na=False` in `str.contains` to make missing values count as "no match".',
  },
  {
    id: 'p7t-9', kind: 'concept', reference: 'Categorical data',
    prompt: 'Why convert a `payment_method` column with 3 distinct values to `category`?',
    options: [
      { text: 'It enables string methods', why: '`object` columns already support them.' },
      { text: 'It stores small integer codes plus one copy of each label: much less memory and faster group-bys', why: 'Correct. Here, 11,455 bytes became 611.' },
      { text: 'It is required for `groupby`', why: '`groupby` works on any dtype.' },
      { text: 'It sorts the values alphabetically', why: 'Ordering is optional, and defined by you.' },
    ],
    correct: 1,
    explanation: 'Ordered categoricals also make S < M < L comparisons work.',
  },
  {
    id: 'p7t-10', kind: 'debugging', reference: 'Date and time operations',
    prompt: '`df["date"].dt.month` raises `AttributeError: Can only use .dt accessor with datetimelike values`. Why?',
    options: [
      { text: 'The dates are invalid', why: 'The problem is the dtype, not the values.' },
      { text: 'The column is still text; convert it with `pd.to_datetime` or `parse_dates=`', why: 'Correct.' },
      { text: '`.dt` was removed in Pandas 2', why: 'It exists.' },
      { text: 'You need `df.date.month`', why: 'Series have no `.month` attribute.' },
    ],
    correct: 1,
    explanation: 'Check `dtypes` after loading: dates usually arrive as `object`.',
  },
  {
    id: 'p7t-11', kind: 'concept', reference: 'GroupBy',
    prompt: 'On a GroupBy, what is the difference between `size()` and `count()`?',
    options: [
      { text: 'No difference', why: 'They differ when values are missing.' },
      { text: '`size` counts rows per group; `count` counts non-null values per column', why: 'Correct.' },
      { text: '`count` includes NaN; `size` does not', why: 'The other way around.' },
      { text: '`size` returns the memory in bytes', why: 'It returns row counts.' },
    ],
    correct: 1,
    explanation: 'Books has 45 rows but 44 non-null amounts.',
  },
  {
    id: 'p7t-12', kind: 'syntax', reference: 'Aggregation',
    prompt: 'Which call produces a column named `revenue` containing the sum of `amount` per category?',
    options: [
      { text: '`df.groupby("category").agg(revenue=("amount", "sum"))`', why: 'Correct. Named aggregation.' },
      { text: '`df.groupby("category").agg("revenue": sum("amount"))`', why: 'Invalid syntax.' },
      { text: '`df.groupby("category").sum("revenue")`', why: 'There is no `revenue` column to sum.' },
      { text: '`df.groupby("category").rename(revenue="amount")`', why: 'GroupBy objects have no `rename`.' },
    ],
    correct: 0,
    explanation: 'The form is `new_name=(source_column, function)`.',
  },
  {
    id: 'p7t-13', kind: 'scenario', reference: 'Transform',
    prompt: 'You want each order\'s amount divided by its category\'s average, as a new column on the original rows. What do you use?',
    options: [
      { text: '`df["amount"] / df.groupby("category")["amount"].mean()`', why: 'The mean is indexed by category, so it does not align with the rows.' },
      { text: '`df["amount"] / df.groupby("category")["amount"].transform("mean")`', why: 'Correct. `transform` returns one value per original row.' },
      { text: '`df.groupby("category").agg(lambda g: g / g.mean())`', why: '`agg` must reduce each group to one value.' },
      { text: '`df.apply(lambda r: r.amount / df.amount.mean(), axis=1)`', why: 'That uses the overall mean, and it is slow.' },
    ],
    correct: 1,
    explanation: '`transform` is the Pandas equivalent of SQL window functions like `AVG(x) OVER (PARTITION BY g)`.',
  },
  {
    id: 'p7t-14', kind: 'scenario', reference: 'Vectorized operations',
    prompt: 'A rule implemented with `df.apply(func, axis=1)` takes 40 seconds on 5 million rows. What should you try first?',
    options: [
      { text: 'Run it overnight', why: 'The real fix is usually simple.' },
      { text: 'Rewrite it with vectorised column operations (`np.where`/`np.select`, comparisons, `.str`, `.dt`)', why: 'Correct. Typically 10–100× faster.' },
      { text: 'Use `iterrows()` instead', why: 'Even slower.' },
      { text: 'Convert the DataFrame to a list of dicts', why: 'Still a Python loop.' },
    ],
    correct: 1,
    explanation: '`apply(axis=1)` calls a Python function once per row.',
  },
];

export default quiz;
