import type { QuizQuestion } from '../../types';

const quiz: QuizQuestion[] = [
  {
    id: 'p6c-1', kind: 'concept', reference: 'Vectorization',
    prompt: 'What does "vectorising" a computation mean?',
    options: [
      { text: 'Converting the data to a Python list', why: 'The opposite.' },
      { text: 'Expressing it as whole-array operations that run in compiled loops, instead of Python loops over elements', why: 'Correct.' },
      { text: 'Running it on multiple machines', why: 'That is distributed computing.' },
      { text: 'Storing the result in a vector database', why: 'Unrelated.' },
    ],
    correct: 1,
    explanation: 'MSE as `((y - y_hat) ** 2).mean()` instead of a `for` loop.',
  },
  {
    id: 'p6c-2', kind: 'output', reference: 'The rules',
    prompt: 'What is the shape of `np.ones((3, 1)) + np.ones((1, 4))`?',
    options: [
      { text: '`(3, 1)`', why: 'Both arrays are stretched.' },
      { text: '`(3, 4)`', why: 'Correct. Each size-1 dimension stretches to match the other.' },
      { text: '`(1, 4)`', why: 'The 3 rows are kept.' },
      { text: 'Error', why: 'Dimensions equal to 1 are always compatible.' },
    ],
    correct: 1,
    explanation: 'This "outer" broadcast is how pairwise operations work.',
  },
  {
    id: 'p6c-3', kind: 'debugging', reference: 'Broadcasting in practice',
    prompt: '`sales` has shape `(3, 4)`. `sales / sales.sum(axis=1)` raises a broadcasting error. What is the fix to divide each row by its own total?',
    options: [
      { text: '`sales / sales.sum(axis=0)`', why: 'That divides by column totals.' },
      { text: '`sales / sales.sum(axis=1, keepdims=True)`', why: 'Correct. The shape `(3, 1)` aligns with the rows.' },
      { text: '`sales / sales.sum()`', why: 'That divides by the grand total.' },
      { text: '`sales.T / sales.sum(axis=1)`', why: 'That gives the transposed result, which works but is confusing; `keepdims` states the intent directly.' },
    ],
    correct: 1,
    explanation: 'A `(3,)` vector aligns with the last axis (length 4), which is why it fails.',
  },
  {
    id: 'p6c-4', kind: 'code-reading', reference: 'Standardising features: the classic use',
    prompt: 'For `X` of shape `(100, 5)`, what does `(X - X.mean(axis=0)) / X.std(axis=0)` produce?',
    options: [
      { text: 'A `(5,)` vector of z-scores', why: 'The result keeps the shape of X.' },
      { text: 'A `(100, 5)` array whose columns each have mean 0 and std 1', why: 'Correct.' },
      { text: 'A `(100, 5)` array whose rows each have mean 0', why: 'Statistics were computed per column (axis 0).' },
      { text: 'An error, because the shapes differ', why: '`(5,)` broadcasts across the rows.' },
    ],
    correct: 1,
    explanation: 'This is `StandardScaler`. Compute the statistics on the training data only.',
  },
  {
    id: 'p6c-5', kind: 'output', reference: 'Aggregation functions',
    prompt: 'For `data = [2, 4, 4, 4, 5, 5, 7, 9]`, `np.std(data)` is `2.0`. What does `pd.Series(data).std()` return?',
    options: [
      { text: '`2.0`', why: 'Pandas uses a different default.' },
      { text: 'About `2.138`', why: 'Correct. Pandas defaults to the sample formula (`ddof=1`).' },
      { text: '`4.0`', why: 'That is the population variance.' },
      { text: '`NaN`', why: 'There are no missing values.' },
    ],
    correct: 1,
    explanation: 'Pass `ddof=1` to NumPy for the sample standard deviation.',
  },
  {
    id: 'p6c-6', kind: 'concept', reference: 'Random number generation',
    prompt: 'What is the modern, recommended way to generate reproducible random numbers in NumPy?',
    options: [
      { text: '`np.random.seed(42)` then `np.random.rand()`', why: 'That is the legacy global-state API.' },
      { text: '`rng = np.random.default_rng(42)`, then `rng.random()`, passing `rng` to functions that need it', why: 'Correct.' },
      { text: '`random.seed(42)` from the standard library', why: 'That does not seed NumPy.' },
      { text: 'Use the current time as the seed', why: 'That is not reproducible.' },
    ],
    correct: 1,
    explanation: 'Explicit generator objects avoid hidden global state.',
  },
  {
    id: 'p6c-7', kind: 'output', reference: 'Missing numerical values',
    prompt: 'What does `np.array([1.0, np.nan, 3.0]).mean()` return?',
    options: [
      { text: '`2.0`', why: 'NumPy does not skip NaN by default; that is `np.nanmean`.' },
      { text: '`nan`', why: 'Correct. NaN propagates.' },
      { text: '`1.333`', why: 'NaN is not treated as 0.' },
      { text: '`ValueError`', why: 'No exception is raised.' },
    ],
    correct: 1,
    explanation: 'Pandas, by contrast, skips NaN by default.',
  },
  {
    id: 'p6c-8', kind: 'debugging', reference: 'Missing numerical values',
    prompt: '`(x == np.nan).sum()` returns 0, but `x` has missing values. Why?',
    options: [
      { text: 'NaN is never equal to anything, including itself', why: 'Correct. Use `np.isnan(x).sum()`.' },
      { text: '`sum` ignores NaN', why: 'The comparison itself is always False.' },
      { text: 'The missing values are `None`', why: 'In a float array, they are NaN.' },
      { text: 'You need `is` instead of `==`', why: 'Use `np.isnan`.' },
    ],
    correct: 0,
    explanation: 'This is IEEE 754 behaviour, shared by every language.',
  },
  {
    id: 'p6c-9', kind: 'output', reference: 'Matrix multiplication',
    prompt: 'What is the shape of `A @ B` for `A.shape == (4, 3)` and `B.shape == (3, 2)`?',
    options: [
      { text: '`(4, 2)`', why: 'Correct. The inner dimension (3) is consumed.' },
      { text: '`(3, 3)`', why: 'The outer dimensions are kept.' },
      { text: '`(4, 3, 2)`', why: 'Matrix multiplication contracts the inner dimension.' },
      { text: 'Error', why: 'The inner dimensions match.' },
    ],
    correct: 0,
    explanation: '`(m, n) @ (n, p) → (m, p)`.',
  },
  {
    id: 'p6c-10', kind: 'concept', reference: 'Matrix multiplication',
    prompt: 'For two square matrices `A` and `B`, how do `A * B` and `A @ B` differ?',
    options: [
      { text: 'They are identical', why: 'They give different results.' },
      { text: '`*` multiplies element by element; `@` is matrix multiplication', why: 'Correct. Because both work on square matrices, a mix-up raises no error.' },
      { text: '`@` is element-wise; `*` is matrix multiplication', why: 'The other way around.' },
      { text: '`*` is not defined for 2-D arrays', why: 'It is defined, element-wise.' },
    ],
    correct: 1,
    explanation: 'Use `@` (or `np.dot`/`np.matmul`) for linear algebra.',
  },
  {
    id: 'p6c-11', kind: 'output', reference: 'Array views versus copies',
    prompt: 'Given `b = a[a > 2]`, what happens to `b` after `a += 100`?',
    options: [
      { text: 'It also increases by 100', why: 'Boolean indexing returns a copy.' },
      { text: 'Nothing; `b` is an independent copy', why: 'Correct.' },
      { text: 'It becomes empty', why: 'It keeps its values.' },
      { text: 'An error is raised', why: 'No error occurs.' },
    ],
    correct: 1,
    explanation: 'Slices are views; boolean and fancy indexing produce copies.',
  },
  {
    id: 'p6c-12', kind: 'output', reference: 'Numerical precision',
    prompt: 'What is `np.int8(127) + np.int8(1)`?',
    options: [
      { text: '`128`', why: '`int8` cannot hold 128.' },
      { text: '`-128` (with a warning)', why: 'Correct. Fixed-size integers wrap around.' },
      { text: '`OverflowError`', why: 'NumPy warns rather than raising.' },
      { text: '`127`', why: 'It does not saturate.' },
    ],
    correct: 1,
    explanation: 'Python ints never overflow; NumPy\'s fixed-size integers do.',
  },
  {
    id: 'p6c-13', kind: 'scenario', reference: 'NumPy performance optimization',
    prompt: 'You need the total amount per category for 10 million rows, where categories are integers 0–9. What is the fastest NumPy approach?',
    options: [
      { text: 'A Python loop with a dict', why: '10 million interpreted iterations are slow.' },
      { text: '`np.bincount(categories, weights=amounts)`', why: 'Correct. A vectorised group-by-sum.' },
      { text: 'Sorting both arrays first', why: 'Unnecessary.' },
      { text: '`np.append` in a loop', why: 'That is O(n²).' },
    ],
    correct: 1,
    explanation: 'Pandas\' `groupby` generalises this to arbitrary labels.',
  },
  {
    id: 'p6c-14', kind: 'concept', reference: 'Other linear algebra',
    prompt: 'Why is `np.linalg.solve(A, b)` preferred to `np.linalg.inv(A) @ b`?',
    options: [
      { text: '`inv` does not exist', why: 'It exists.' },
      { text: '`solve` is faster and numerically more stable', why: 'Correct.' },
      { text: '`solve` works only on 1-D arrays', why: '`b` may be a matrix too.' },
      { text: 'They give different answers by design', why: 'Mathematically they are equal; numerically, `solve` is better.' },
    ],
    correct: 1,
    explanation: 'For least squares, prefer `np.linalg.lstsq`.',
  },
];

export default quiz;
