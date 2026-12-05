import type { QuizQuestion } from '../../types';

const quiz: QuizQuestion[] = [
  {
    id: 'p6a-1', kind: 'concept', reference: 'Why Data Scientists use NumPy',
    prompt: 'Which is NOT a reason NumPy is faster than Python lists for numeric work?',
    options: [
      { text: 'Elements are stored contiguously as raw values', why: 'That is a real reason (cache-friendly memory).' },
      { text: 'All elements share one dtype, so no per-element type checks are needed', why: 'That is a real reason.' },
      { text: 'Operations run as compiled loops instead of interpreted Python', why: 'That is a real reason (vectorisation).' },
      { text: 'NumPy automatically runs every operation on the GPU', why: 'Correct. It does not; that is CuPy, PyTorch and similar libraries.' },
    ],
    correct: 3,
    explanation: 'Contiguous memory, a single dtype and compiled vectorised loops.',
  },
  {
    id: 'p6a-2', kind: 'output', reference: 'Python lists versus NumPy arrays',
    prompt: 'What is `np.array([1, 2, 3]) * 2`?',
    options: [
      { text: '`[1, 2, 3, 1, 2, 3]`', why: 'That is list repetition.' },
      { text: '`array([2, 4, 6])`', why: 'Correct. Element-wise multiplication.' },
      { text: '`12`', why: 'No reduction happens.' },
      { text: '`TypeError`', why: 'Arrays support arithmetic with scalars.' },
    ],
    correct: 1,
    explanation: '`+`, `*` and `==` are element-wise for arrays.',
  },
  {
    id: 'p6a-3', kind: 'output', reference: 'Shape, size and dtype',
    prompt: 'What is the dtype of `np.array([1, 2.5, 3])`?',
    options: [
      { text: '`int64`', why: 'One float makes the whole array float.' },
      { text: '`float64`', why: 'Correct.' },
      { text: '`object`', why: 'Ints and floats have a common numeric type.' },
      { text: 'mixed', why: 'Arrays have a single dtype.' },
    ],
    correct: 1,
    explanation: 'NumPy upcasts to the most general type required. A string would make everything a string.',
  },
  {
    id: 'p6a-4', kind: 'output', reference: 'Indexing and slicing',
    prompt: 'For `m = np.arange(12).reshape(3, 4)`, what is `m[:, 1]`?',
    options: [
      { text: '`[4 5 6 7]`', why: 'That is row 1, `m[1]`.' },
      { text: '`[1 5 9]`', why: 'Correct. Column 1 of every row.' },
      { text: '`[[1], [5], [9]]`', why: 'A plain integer index drops the dimension; `m[:, [1]]` would keep it.' },
      { text: '`1`', why: 'That is `m[0, 1]`.' },
    ],
    correct: 1,
    explanation: 'Use one index per axis, separated by commas.',
  },
  {
    id: 'p6a-5', kind: 'debugging', reference: 'Indexing and slicing',
    prompt: '`w = a[2:5]; w[0] = 999` changed `a` too. Why?',
    options: [
      { text: 'A NumPy bug', why: 'It is by design.' },
      { text: 'Basic slices are views that share memory with the original', why: 'Correct. Use `.copy()` for an independent array.' },
      { text: '`w` is a Python list', why: 'It is an ndarray view.' },
      { text: 'Assignment always broadcasts to the parent', why: 'Only views share memory.' },
    ],
    correct: 1,
    explanation: 'Lists copy when sliced; NumPy arrays do not.',
  },
  {
    id: 'p6a-6', kind: 'syntax', reference: 'Boolean indexing',
    prompt: 'Which expression selects values strictly between 10 and 100?',
    options: [
      { text: '`a[a > 10 and a < 100]`', why: '`and` raises "truth value of an array is ambiguous".' },
      { text: '`a[(a > 10) & (a < 100)]`', why: 'Correct.' },
      { text: '`a[a > 10 & a < 100]`', why: '`&` binds more tightly than `>`; parentheses are required.' },
      { text: '`a[10 < a < 100]`', why: 'Chained comparison uses `and` internally, so it raises too.' },
    ],
    correct: 1,
    explanation: 'Use `&`, `|`, `~` with each comparison in parentheses. The same applies in Pandas.',
  },
  {
    id: 'p6a-7', kind: 'output', reference: 'Boolean indexing',
    prompt: 'For `mask = np.array([True, False, True, True])`, what is `mask.mean()`?',
    options: [
      { text: '`3`', why: 'That is `mask.sum()`.' },
      { text: '`0.75`', why: 'Correct. True counts as 1.' },
      { text: '`True`', why: 'The mean is numeric.' },
      { text: '`TypeError`', why: 'Booleans behave as 0 and 1.' },
    ],
    correct: 1,
    explanation: '`mask.mean()` is the fraction satisfying the condition: a very common idiom.',
  },
  {
    id: 'p6a-8', kind: 'output', reference: 'Advanced indexing',
    prompt: 'For `m = np.arange(12).reshape(3, 4)`, what does `m[[0, 2], [1, 3]]` return?',
    options: [
      { text: 'A 2×2 sub-grid of rows {0,2} × columns {1,3}', why: 'That needs `np.ix_`.' },
      { text: '`[1 11]`: the elements at (0,1) and (2,3)', why: 'Correct. Index arrays are paired up element by element.' },
      { text: 'Rows 0 and 2', why: 'That would be `m[[0, 2]]`.' },
      { text: '`IndexError`', why: 'All indices are in range.' },
    ],
    correct: 1,
    explanation: 'Use `m[np.ix_(rows, cols)]` for the cross-product sub-grid.',
  },
  {
    id: 'p6a-9', kind: 'scenario', reference: 'Reshaping arrays',
    prompt: 'scikit-learn says "Expected 2D array, got 1D array instead" for your single feature `x` of shape `(100,)`. What is the fix?',
    options: [
      { text: '`x.reshape(1, -1)`', why: 'That gives one sample with 100 features.' },
      { text: '`x.reshape(-1, 1)`', why: 'Correct. 100 samples, 1 feature.' },
      { text: '`x.flatten()`', why: 'It is already 1-D.' },
      { text: '`x.T`', why: 'Transposing a 1-D array does nothing.' },
    ],
    correct: 1,
    explanation: 'X must have the shape (n_samples, n_features).',
  },
  {
    id: 'p6a-10', kind: 'output', reference: 'Understanding axes',
    prompt: '`sales` has shape `(3, 4)`: 3 stores × 4 quarters. What is the shape of `sales.sum(axis=0)`?',
    options: [
      { text: '`(3,)`: one total per store', why: 'That is `axis=1`.' },
      { text: '`(4,)`: one total per quarter', why: 'Correct. Axis 0 (the rows) disappears.' },
      { text: '`(3, 4)`', why: 'Summing collapses an axis.' },
      { text: '`()`', why: 'That is a sum with no axis.' },
    ],
    correct: 1,
    explanation: 'The axis you pass is the axis that disappears.',
  },
  {
    id: 'p6a-11', kind: 'concept', reference: 'Combining and splitting arrays',
    prompt: 'What is the difference between `np.concatenate([x, y])` and `np.stack([x, y])` for two arrays of shape `(3,)`?',
    options: [
      { text: 'None', why: 'They give different shapes.' },
      { text: '`concatenate` gives `(6,)` along the existing axis; `stack` creates a new axis, giving `(2, 3)`', why: 'Correct.' },
      { text: '`stack` gives `(6,)`; `concatenate` gives `(2, 3)`', why: 'The other way around.' },
      { text: 'Both give `(3, 2)`', why: 'That would be `stack(..., axis=1)` or `column_stack`.' },
    ],
    correct: 1,
    explanation: 'Use `column_stack` to build a feature matrix from 1-D columns.',
  },
  {
    id: 'p6a-12', kind: 'debugging', reference: 'Combining and splitting arrays',
    prompt: 'A loop runs `arr = np.append(arr, x)` a million times and is extremely slow. Why?',
    options: [
      { text: '`np.append` is single-threaded', why: 'That is not the problem.' },
      { text: 'Each call allocates a new array and copies everything, which is O(n²) in total', why: 'Correct. Collect in a list and convert once.' },
      { text: 'Arrays have a maximum size', why: 'Not at this scale.' },
      { text: 'The dtype changes each time', why: 'The copying is the cost.' },
    ],
    correct: 1,
    explanation: 'Arrays have a fixed size; "appending" always creates a new one.',
  },
  {
    id: 'p6a-13', kind: 'output', reference: 'Shape, size and dtype',
    prompt: 'What is `np.array([1.9, -1.9]).astype(int)`?',
    options: [
      { text: '`[2, -2]`', why: '`astype(int)` does not round.' },
      { text: '`[1, -1]`', why: 'Correct. It truncates towards zero.' },
      { text: '`[1, -2]`', why: 'That would be flooring.' },
      { text: '`ValueError`', why: 'NumPy casts silently.' },
    ],
    correct: 1,
    explanation: 'Use `np.round(a).astype(int)` to round first.',
  },
  {
    id: 'p6a-14', kind: 'comparison', reference: 'Comparisons with other languages',
    prompt: 'Which is the closest equivalent of `a[a > 0]` in C# or JavaScript?',
    options: [
      { text: '`a.Where(x => x > 0)` / `a.filter(x => x > 0)`', why: 'Correct, although NumPy does it vectorised in C.' },
      { text: '`a.Select(x => x > 0)` / `a.map(x => x > 0)`', why: 'That produces the boolean mask itself.' },
      { text: '`a.Any(x => x > 0)`', why: 'That returns one boolean.' },
      { text: '`a.Sort()`', why: 'Unrelated.' },
    ],
    correct: 0,
    explanation: '`a > 0` is the mask (like `map`); indexing with it filters.',
  },
];

export default quiz;
