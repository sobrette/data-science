import type { QuizQuestion } from '../../types';

const quiz: QuizQuestion[] = [
  {
    id: 'p7c-1', kind: 'concept', reference: 'Merge',
    prompt: 'Which `how` keeps every row of the left table, adding NaN where there is no match?',
    options: [
      { text: '`"inner"`', why: 'That keeps only matching keys.' },
      { text: '`"left"`', why: 'Correct.' },
      { text: '`"outer"`', why: 'That also keeps unmatched right-side keys.' },
      { text: '`"cross"`', why: 'That produces every combination.' },
    ],
    correct: 1,
    explanation: 'Add `indicator=True` to see which rows matched.',
  },
  {
    id: 'p7c-2', kind: 'debugging', reference: 'Cardinality: the most important join check',
    prompt: 'After `orders.merge(customers, how="left")`, the row count rose from 10,000 to 10,450 and revenue increased. What is the cause?',
    options: [
      { text: 'A left join always adds rows', why: 'Only when right-side keys repeat.' },
      { text: 'Some customer IDs appear more than once in `customers`, so those orders matched several rows', why: 'Correct.' },
      { text: 'Missing values in `orders`', why: 'NaN keys do not multiply rows.' },
      { text: 'Floating-point error', why: 'Row counts are integers.' },
    ],
    correct: 1,
    explanation: 'Pass `validate="many_to_one"` to turn this silent bug into an error.',
  },
  {
    id: 'p7c-3', kind: 'syntax', reference: 'Cardinality: the most important join check',
    prompt: 'Which argument makes `merge` raise an error if the right-side keys are not unique?',
    options: [
      { text: '`unique=True`', why: 'There is no such argument.' },
      { text: '`validate="many_to_one"`', why: 'Correct.' },
      { text: '`how="unique"`', why: 'Not a join type.' },
      { text: '`indicator=True`', why: 'That labels the matches; it does not check uniqueness.' },
    ],
    correct: 1,
    explanation: 'The options are one_to_one, one_to_many, many_to_one and many_to_many.',
  },
  {
    id: 'p7c-4', kind: 'concept', reference: 'Concatenation',
    prompt: 'What does `pd.concat([jan, feb], ignore_index=True)` do when `feb` has an extra column `coupon`?',
    options: [
      { text: 'Raises an error', why: 'Columns are aligned by name.' },
      { text: 'Stacks the rows, adds `coupon` with NaN for January rows, and numbers the index 0..n-1', why: 'Correct.' },
      { text: 'Drops the `coupon` column', why: 'That needs `join="inner"`.' },
      { text: 'Joins the tables on their index', why: 'That is `axis=1`, or `merge`.' },
    ],
    correct: 1,
    explanation: 'This is SQL\'s `UNION ALL`. Concatenate once, outside loops.',
  },
  {
    id: 'p7c-5', kind: 'concept', reference: 'Pivot tables',
    prompt: 'How does `pivot_table` differ from `pivot`?',
    options: [
      { text: 'They are identical', why: '`pivot` cannot aggregate.' },
      { text: '`pivot_table` aggregates duplicate index/column pairs; `pivot` requires unique pairs', why: 'Correct.' },
      { text: '`pivot` aggregates; `pivot_table` does not', why: 'The other way around.' },
      { text: '`pivot_table` only works with dates', why: 'It works with any keys.' },
    ],
    correct: 1,
    explanation: '`margins=True` adds totals; `fill_value=0` fills empty cells.',
  },
  {
    id: 'p7c-6', kind: 'output', reference: 'Crosstab',
    prompt: 'What does `pd.crosstab(df["category"], df["payment"], normalize="index")` show?',
    options: [
      { text: 'Counts of each combination', why: 'That is the default without `normalize`.' },
      { text: 'For each category, the proportion of orders using each payment method (rows sum to 1)', why: 'Correct.' },
      { text: 'For each payment method, the share of categories (columns sum to 1)', why: 'That is `normalize="columns"`.' },
      { text: 'The sum of amounts', why: 'That needs `values=` and `aggfunc=`.' },
    ],
    correct: 1,
    explanation: 'Use `normalize="all"` for shares of the grand total.',
  },
  {
    id: 'p7c-7', kind: 'concept', reference: 'Melt and reshaping',
    prompt: 'A table has columns `store, 2024-01, 2024-02, 2024-03`. Which call makes it long (one row per store and month)?',
    options: [
      { text: '`df.pivot(index="store")`', why: '`pivot` goes from long to wide.' },
      { text: '`df.melt(id_vars="store", var_name="month", value_name="sales")`', why: 'Correct.' },
      { text: '`df.T`', why: 'Transposing swaps rows and columns, but does not create tidy rows.' },
      { text: '`df.stack(id_vars="store")`', why: '`stack` has no `id_vars` parameter.' },
    ],
    correct: 1,
    explanation: 'Long ("tidy") data suits `groupby`, plotting libraries and models.',
  },
  {
    id: 'p7c-8', kind: 'code-reading', reference: 'MultiIndex',
    prompt: '`s = df.groupby(["category", "payment"])["amount"].sum()`. How do you turn the inner level into columns?',
    options: [
      { text: '`s.unstack()`', why: 'Correct.' },
      { text: '`s.stack()`', why: '`stack` moves columns into the index.' },
      { text: '`s.melt()`', why: 'Series have no `melt`.' },
      { text: '`s.T`', why: 'A Series has no columns to transpose.' },
    ],
    correct: 0,
    explanation: '`reset_index()` instead turns all levels into ordinary columns.',
  },
  {
    id: 'p7c-9', kind: 'debugging', reference: 'Rolling operations',
    prompt: 'A 7-row rolling average of daily revenue sometimes spans 3 weeks. Why?',
    options: [
      { text: 'Rolling windows are approximate', why: 'They are exact.' },
      { text: 'Days without sales have no row, so 7 rows can cover many calendar days', why: 'Correct. Use `asfreq("D", fill_value=0)` or `rolling("7D")`.' },
      { text: '`min_periods` is too small', why: 'That only controls when the output stops being NaN.' },
      { text: 'The index is not sorted alphabetically', why: 'The rows are present; days are missing.' },
    ],
    correct: 1,
    explanation: 'Use time-based windows for irregular time series.',
  },
  {
    id: 'p7c-10', kind: 'syntax', reference: 'Window functions',
    prompt: 'What is the Pandas equivalent of SQL `LAG(date) OVER (PARTITION BY customer_id ORDER BY date)`?',
    options: [
      { text: '`df.sort_values(["customer_id", "date"]).groupby("customer_id")["date"].shift(1)`', why: 'Correct.' },
      { text: '`df["date"].shift(1)`', why: 'Without groupby, it lags across customer boundaries.' },
      { text: '`df.groupby("customer_id")["date"].diff(-1)`', why: '`diff` gives a difference, and -1 looks forward.' },
      { text: '`df["date"].rolling(1).mean()`', why: 'That is the date itself.' },
    ],
    correct: 0,
    explanation: 'Sort first: `shift` follows row order.',
  },
  {
    id: 'p7c-11', kind: 'scenario', reference: 'Real-world Data Science: a 30-day rolling customer activity feature',
    prompt: 'You build "customer spend in the last 30 days" as a feature to predict whether the current order is fraudulent. What must the window exclude?',
    options: [
      { text: 'Nothing: include all orders in the window', why: 'Including the current order leaks the target event into the feature.' },
      { text: 'The current order (and anything after it), for example `rolling("30D", closed="left")`', why: 'Correct.' },
      { text: 'Weekends', why: 'Not a leakage issue.' },
      { text: 'Orders from other customers', why: '`groupby` already handles that.' },
    ],
    correct: 1,
    explanation: 'Features may only use information available at prediction time.',
  },
  {
    id: 'p7c-12', kind: 'output', reference: 'Resampling time series',
    prompt: 'What does `s.resample("ME").sum()` compute for a Series with a daily DatetimeIndex?',
    options: [
      { text: 'A 30-day moving sum', why: 'That is `rolling("30D")`.' },
      { text: 'One total per calendar month, labelled by the month-end date', why: 'Correct.' },
      { text: 'Sums every 12 rows', why: 'Resampling uses calendar periods.' },
      { text: 'Cumulative sums', why: 'That is `cumsum`.' },
    ],
    correct: 1,
    explanation: '"ME" = month end, "QE" = quarter end, "W" = weekly.',
  },
  {
    id: 'p7c-13', kind: 'code-reading', reference: 'Method chaining',
    prompt: 'In a chain, why write `.assign(month=lambda d: d["date"].dt.to_period("M"))` instead of `.assign(month=df["date"]...)`?',
    options: [
      { text: 'Lambdas are faster', why: 'Speed is not the reason.' },
      { text: 'The lambda receives the DataFrame as it is at that step, including earlier filtering and new columns', why: 'Correct.' },
      { text: '`assign` only accepts functions', why: 'It accepts values too.' },
      { text: 'To avoid importing Pandas', why: 'Unrelated.' },
    ],
    correct: 1,
    explanation: '`df` refers to the original, unfiltered frame, which misaligns or fails.',
  },
  {
    id: 'p7c-14', kind: 'comparison', reference: 'Comparisons with other languages',
    prompt: 'Which Pandas operation corresponds to SQL `UNION ALL`?',
    options: [
      { text: '`merge(how="outer")`', why: 'That is a FULL OUTER JOIN on keys.' },
      { text: '`pd.concat([a, b], ignore_index=True)`', why: 'Correct.' },
      { text: '`a.join(b)`', why: 'That joins on the index.' },
      { text: '`pd.crosstab(a, b)`', why: 'That counts combinations.' },
    ],
    correct: 1,
    explanation: 'Add `.drop_duplicates()` for `UNION` (distinct).',
  },
];

export default quiz;
