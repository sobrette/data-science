import type { QuizQuestion } from '../../types';

const quiz: QuizQuestion[] = [
  {
    id: 'p7f-1', kind: 'concept', reference: 'DataFrames',
    prompt: 'Which description of a DataFrame is most accurate?',
    options: [
      { text: 'A 2-D NumPy array with a single dtype', why: 'Each column has its own dtype.' },
      { text: 'A dict of Series (columns) sharing one row index', why: 'Correct.' },
      { text: 'A list of row dicts', why: 'That is one way to create one, but storage is by column.' },
      { text: 'A database connection', why: 'It is an in-memory table.' },
    ],
    correct: 1,
    explanation: 'Selecting one column (`df["a"]`) returns a Series.',
  },
  {
    id: 'p7f-2', kind: 'output', reference: 'Index alignment',
    prompt: 'What is `pd.Series({"a": 1, "b": 2}) + pd.Series({"b": 10, "c": 20})`?',
    options: [
      { text: '`a 11, b 22`, matched by position', why: 'Pandas aligns by label, not position.' },
      { text: '`a NaN, b 12, c NaN`', why: 'Correct. Only "b" exists in both.' },
      { text: '`b 12` only', why: 'The union of labels is kept, with NaN where one side is missing.' },
      { text: '`ValueError`', why: 'Alignment handles different labels.' },
    ],
    correct: 1,
    explanation: 'Use `.add(other, fill_value=0)` to treat missing labels as 0.',
  },
  {
    id: 'p7f-3', kind: 'output', reference: 'Series',
    prompt: 'For `s = pd.Series({"Mon": 120.5, "Tue": 89.0})`, what is `89.0 in s`?',
    options: [
      { text: '`True`', why: '`in` checks the index labels, like a dict.' },
      { text: '`False`', why: 'Correct. Use `89.0 in s.values` for values.' },
      { text: '`KeyError`', why: '`in` never raises.' },
      { text: '`"Tue"`', why: '`in` returns a bool.' },
    ],
    correct: 1,
    explanation: 'Series behave like dicts for `in`, `[]` and iteration over `.items()`.',
  },
  {
    id: 'p7f-4', kind: 'debugging', reference: 'Reading CSV files',
    prompt: 'After `pd.read_csv`, postcode "02134" appears as `2134`. What is the fix?',
    options: [
      { text: '`.astype(str)` after loading', why: 'The leading zero is already lost by then.' },
      { text: '`pd.read_csv(path, dtype={"zip": str})`', why: 'Correct. Keep identifier columns as text from the start.' },
      { text: '`parse_dates=["zip"]`', why: 'It is not a date.' },
      { text: '`index_col="zip"`', why: 'The value would still be parsed as a number.' },
    ],
    correct: 1,
    explanation: 'IDs, postcodes and phone numbers are labels, not quantities.',
  },
  {
    id: 'p7f-5', kind: 'concept', reference: 'Reading CSV files',
    prompt: 'Why does `amount` load as `float64` when every non-missing value is a whole number?',
    options: [
      { text: 'Pandas always uses floats', why: 'Columns without missing values load as `int64`.' },
      { text: 'Missing values become `NaN`, and `NaN` is a float', why: 'Correct.' },
      { text: 'CSV files store floats', why: 'CSV stores text.' },
      { text: 'Because of the `category` column', why: 'Columns are typed independently.' },
    ],
    correct: 1,
    explanation: 'The nullable `Int64` dtype (capital I) can hold integers with `<NA>`.',
  },
  {
    id: 'p7f-6', kind: 'scenario', reference: 'Reading data from SQL databases',
    prompt: 'You need orders after a user-supplied date from PostgreSQL. What is the safest approach?',
    options: [
      { text: 'Build the SQL with an f-string containing the date', why: 'This enables SQL injection and quoting bugs.' },
      { text: '`pd.read_sql(query_with_placeholder, engine, params={...})`', why: 'Correct.' },
      { text: 'Read the whole table and filter in Pandas', why: 'This works, but transfers far more data than needed.' },
      { text: 'Export to CSV by hand first', why: 'Manual, and not reproducible.' },
    ],
    correct: 1,
    explanation: 'Parameterise values, and push filtering into the database.',
  },
  {
    id: 'p7f-7', kind: 'concept', reference: 'Reading Parquet files',
    prompt: 'Which is NOT an advantage of Parquet over CSV?',
    options: [
      { text: 'Column types are stored with the data', why: 'This is an advantage.' },
      { text: 'Files are typically much smaller', why: 'This is an advantage (compression).' },
      { text: 'Reading only some columns is fast', why: 'This is an advantage (columnar layout).' },
      { text: 'You can open and edit it in a text editor', why: 'Correct. Parquet is binary; that is CSV\'s advantage.' },
    ],
    correct: 3,
    explanation: 'Use Parquet for pipeline data and CSV for human exchange.',
  },
  {
    id: 'p7f-8', kind: 'concept', reference: 'Inspecting datasets',
    prompt: 'Which method shows each column\'s dtype and non-null count?',
    options: [
      { text: '`df.describe()`', why: 'That shows summary statistics.' },
      { text: '`df.info()`', why: 'Correct.' },
      { text: '`df.head()`', why: 'That shows the first rows.' },
      { text: '`df.shape`', why: 'That gives the dimensions only.' },
    ],
    correct: 1,
    explanation: 'Compare the non-null counts with the row count to find missing values.',
  },
  {
    id: 'p7f-9', kind: 'scenario', reference: 'Inspecting datasets',
    prompt: '`describe(include="object")` shows `transaction_id` with count 201 and unique 200. What does that mean?',
    options: [
      { text: 'One ID is missing', why: 'Missing values would reduce `count`, not `unique`.' },
      { text: 'One ID appears twice, so it is not yet a valid key', why: 'Correct. Investigate with `df[df.duplicated("transaction_id", keep=False)]`.' },
      { text: 'Pandas miscounted', why: 'The counts are exact.' },
      { text: 'Nothing important', why: 'Duplicate keys break joins and inflate totals.' },
    ],
    correct: 1,
    explanation: 'Always check key uniqueness before joining or aggregating.',
  },
  {
    id: 'p7f-10', kind: 'syntax', reference: 'Selecting columns',
    prompt: 'Which expression returns a DataFrame with the columns `category` and `amount`?',
    options: [
      { text: '`df["category", "amount"]`', why: 'That looks for a single column named by a tuple: `KeyError`.' },
      { text: '`df[["category", "amount"]]`', why: 'Correct. A list inside the brackets.' },
      { text: '`df.category.amount`', why: 'Attribute access cannot select two columns.' },
      { text: '`df.loc["category", "amount"]`', why: 'That treats "category" as a row label.' },
    ],
    correct: 1,
    explanation: 'Single brackets with a string → Series; with a list → DataFrame.',
  },
  {
    id: 'p7f-11', kind: 'output', reference: 'loc versus iloc',
    prompt: 'With string index labels `T0001` … `T0201`, how many rows does `df.loc["T0002":"T0004"]` return?',
    options: [
      { text: '2', why: '`.loc` slices include the end label.' },
      { text: '3', why: 'Correct. T0002, T0003 and T0004.' },
      { text: '4', why: 'It starts at T0002.' },
      { text: 'Error: slices need integers', why: '`.loc` slices by label.' },
    ],
    correct: 1,
    explanation: '`.iloc[1:4]` would also give 3 rows (positions 1, 2, 3), with an exclusive end.',
  },
  {
    id: 'p7f-12', kind: 'debugging', reference: 'Setting values safely',
    prompt: '`df[df["amount"] > 400]["flag"] = "review"` shows a warning and `df` is unchanged. What is the fix?',
    options: [
      { text: 'Ignore the warning', why: 'The assignment did not reach `df`.' },
      { text: '`df.loc[df["amount"] > 400, "flag"] = "review"`', why: 'Correct. A single `.loc` call with rows and column.' },
      { text: 'Use `df.iloc` with the mask', why: '`iloc` does not accept a boolean Series aligned by labels.' },
      { text: 'Call `pd.options.mode.chained_assignment = None`', why: 'That only hides the warning; the bug remains.' },
    ],
    correct: 1,
    explanation: 'Chained indexing may assign into a temporary copy.',
  },
  {
    id: 'p7f-13', kind: 'syntax', reference: 'Selecting rows',
    prompt: 'Which filter selects Books paid by card?',
    options: [
      { text: '`df[df.category == "Books" and df.payment_method == "card"]`', why: '`and` on Series raises "truth value is ambiguous".' },
      { text: '`df[(df["category"] == "Books") & (df["payment_method"] == "card")]`', why: 'Correct.' },
      { text: '`df[df["category"] == "Books" & df["payment_method"] == "card"]`', why: 'Without parentheses, `&` binds first and the expression fails.' },
      { text: '`df.loc["Books", "card"]`', why: 'Those are not index or column labels.' },
    ],
    correct: 1,
    explanation: 'The NumPy rules apply: `&`, `|`, `~` and parentheses.',
  },
  {
    id: 'p7f-14', kind: 'comparison', reference: 'Comparisons with other languages',
    prompt: 'What is the Pandas equivalent of `SELECT * FROM t ORDER BY amount DESC LIMIT 3`?',
    options: [
      { text: '`df.head(3)`', why: 'That gives the first three rows in file order.' },
      { text: '`df.nlargest(3, "amount")`', why: 'Correct. Equivalent to `df.sort_values("amount", ascending=False).head(3)`.' },
      { text: '`df.max(3)`', why: '`max` does not take a count.' },
      { text: '`df.loc[:3, "amount"]`', why: 'That selects by label, without sorting.' },
    ],
    correct: 1,
    explanation: 'Many SQL clauses map directly onto DataFrame methods.',
  },
];

export default quiz;
