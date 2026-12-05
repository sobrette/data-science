import type { QuizQuestion } from '../../types';

const quiz: QuizQuestion[] = [
  {
    id: 'p2m-1', kind: 'output', reference: 'Functions receive references',
    prompt: 'What does this print?',
    code: 'def f(xs):\n    xs.append(1)\n    xs = [0]\n\ndata = []\nf(data)\nprint(data)',
    options: [
      { text: '`[]`', why: 'The `append` mutated the caller\'s list before the parameter was rebound.' },
      { text: '`[1]`', why: 'Correct. The mutation is visible; the later rebinding is not.' },
      { text: '`[0]`', why: 'Rebinding the parameter does not affect the caller\'s name.' },
      { text: '`[1, 0]`', why: '`xs = [0]` creates a new list; it does not append.' },
    ],
    correct: 1,
    explanation: 'Call by sharing: mutation of a shared object is visible to the caller; rebinding a local name is not.',
  },
  {
    id: 'p2m-2', kind: 'output', reference: 'Shallow copies versus deep copies',
    prompt: 'What does this print?',
    code: 'a = [[1, 2], [3]]\nb = a.copy()\nb[0].append(9)\nprint(a)',
    options: [
      { text: '`[[1, 2], [3]]`', why: '`copy()` is shallow, so the inner lists are shared.' },
      { text: '`[[1, 2, 9], [3]]`', why: 'Correct. `b[0]` is the same object as `a[0]`.' },
      { text: '`[[1, 2], [3], 9]`', why: 'The append went into the inner list.' },
      { text: '`TypeError`', why: 'The code is valid.' },
    ],
    correct: 1,
    explanation: 'Use `copy.deepcopy(a)` when you will modify nested mutable objects.',
  },
  {
    id: 'p2m-3', kind: 'concept', reference: 'Hashable versus unhashable objects',
    prompt: 'Which of these can be a member of a set?',
    options: [
      { text: '`[1, 2]`', why: 'Lists are unhashable.' },
      { text: '`(1, [2])`', why: 'A tuple containing a list is unhashable.' },
      { text: '`(1, "a")`', why: 'Correct. A tuple of hashable values is hashable.' },
      { text: '`{1: 2}`', why: 'Dicts are unhashable.' },
    ],
    correct: 2,
    explanation: 'Hashable means a constant hash consistent with `==`. In practice: immutable all the way down.',
  },
  {
    id: 'p2m-4', kind: 'output', reference: 'Mutable versus immutable objects',
    prompt: 'What does this print?',
    code: 't = (1, 2)\nu = t\nt += (3,)\nprint(u)',
    options: [
      { text: '`(1, 2, 3)`', why: 'Tuples are immutable, so `+=` creates a new tuple and rebinds only `t`.' },
      { text: '`(1, 2)`', why: 'Correct. `u` still refers to the original tuple.' },
      { text: '`TypeError`', why: 'Tuples support `+` (and therefore `+=` as rebinding).' },
      { text: '`(3,)`', why: 'Concatenation keeps the existing elements.' },
    ],
    correct: 1,
    explanation: 'With a list instead, `+=` would mutate in place and `u` would see `[1, 2, 3]`.',
  },
  {
    id: 'p2m-5', kind: 'debugging', reference: 'The mutable default argument',
    prompt: '`def log(msg, history=[])` returns the history list. The second call returns two messages. Why?',
    options: [
      { text: 'Python caches function results', why: 'It does not (unless you add a cache decorator).' },
      { text: 'The default list is created once at definition time and shared by every call', why: 'Correct. Use `history=None` and create the list inside.' },
      { text: 'Lists are global by default', why: 'There is no such rule.' },
      { text: '`append` copies the list', why: '`append` mutates in place.' },
    ],
    correct: 1,
    explanation: 'Idiom: `def log(msg, history=None):` then `if history is None: history = []`.',
  },
  {
    id: 'p2m-6', kind: 'output', reference: '`is` versus `==`, revisited',
    prompt: 'After `a = [1, 2]` and `b = list(a)`, what are `a == b` and `a is b`?',
    options: [
      { text: '`True True`', why: '`list(a)` creates a new list object.' },
      { text: '`True False`', why: 'Correct. Equal values, different objects.' },
      { text: '`False False`', why: 'The contents are equal.' },
      { text: '`False True`', why: 'An object identical to another is always equal to it.' },
    ],
    correct: 1,
    explanation: '`list(a)`, `a.copy()` and `a[:]` all make shallow copies.',
  },
  {
    id: 'p2m-7', kind: 'scenario', reference: 'Intermediate: per-experiment configuration',
    prompt: 'You create 3 experiment configs from a nested `base` dict with `cfg = base.copy()` and set `cfg["params"]["depth"]`. All three end up with the last depth. What is the fix?',
    options: [
      { text: 'Use `copy.deepcopy(base)`', why: 'Correct. The nested `params` dict must be copied too.' },
      { text: 'Use `base` directly', why: 'That shares everything.' },
      { text: 'Use `dict(base)`', why: 'That is also a shallow copy.' },
      { text: 'Convert the configs to JSON strings', why: 'That works as a round-trip deep copy, but `deepcopy` is the direct tool.' },
    ],
    correct: 0,
    explanation: 'Shallow copies are fine for flat dicts; nested mutable values need `deepcopy`.',
  },
  {
    id: 'p2m-8', kind: 'concept', reference: 'Shallow copies versus deep copies',
    prompt: 'How does slicing a NumPy array differ from slicing a list?',
    options: [
      { text: 'There is no difference', why: 'A NumPy slice is a view.' },
      { text: 'A list slice is a new list; a NumPy basic slice is a view sharing memory with the original', why: 'Correct.' },
      { text: 'NumPy slices are deep copies', why: 'They are views; call `.copy()` for independence.' },
      { text: 'Lists cannot be sliced', why: 'They can.' },
    ],
    correct: 1,
    explanation: 'Writing to a NumPy view writes to the original array.',
  },
  {
    id: 'p2m-9', kind: 'code-reading', reference: 'Real-world Data Science: an accidental mutation in a cleaning step',
    prompt: 'What does `{**row, "amount": 0.0}` produce?',
    options: [
      { text: 'It modifies `row` in place', why: 'It builds a new dict.' },
      { text: 'A new dict with all of `row`\'s items, with "amount" overridden', why: 'Correct. A non-mutating update.' },
      { text: 'A `SyntaxError`', why: 'Dict unpacking with `**` is valid.' },
      { text: 'A list of keys', why: 'The braces produce a dict.' },
    ],
    correct: 1,
    explanation: 'This is like JavaScript\'s `{...row, amount: 0}`. In Python 3.9+, `row | {"amount": 0.0}` does the same.',
  },
  {
    id: 'p2m-10', kind: 'comparison', reference: 'Functions receive references',
    prompt: 'Which C# concept is closest to how Python passes a list to a function?',
    options: [
      { text: 'A `struct` passed by value (copied)', why: 'Python does not copy arguments.' },
      { text: 'A reference type passed by value (the method can mutate the object but not reassign the caller\'s variable)', why: 'Correct.' },
      { text: 'A `ref` parameter', why: 'With `ref`, the callee could rebind the caller\'s variable; Python cannot.' },
      { text: 'An `out` parameter', why: 'Python has no out parameters. Return values instead.' },
    ],
    correct: 1,
    explanation: 'Python and JavaScript both use this "call by sharing" model.',
  },
  {
    id: 'p2m-11', kind: 'output', reference: 'Object references',
    prompt: 'What does this print?',
    code: 'row = [0, 0]\ngrid = [row] * 2\ngrid[1][1] = 5\nprint(row)',
    options: [
      { text: '`[0, 0]`', why: 'Both grid rows are references to `row` itself.' },
      { text: '`[0, 5]`', why: 'Correct. `grid[1]` is `row`.' },
      { text: '`[5, 5]`', why: 'Only index 1 changed.' },
      { text: '`IndexError`', why: 'The indexes are in range.' },
    ],
    correct: 1,
    explanation: 'Containers hold references; `* 2` repeats the reference.',
  },
  {
    id: 'p2m-12', kind: 'scenario', reference: 'Hashable versus unhashable objects',
    prompt: 'You want a set of unique 2-D points currently stored as lists like `[3, 4]`. What should you do?',
    options: [
      { text: 'Put the lists in the set directly', why: 'Lists are unhashable: `TypeError`.' },
      { text: 'Convert each point to a tuple: `{tuple(p) for p in points}`', why: 'Correct.' },
      { text: 'Use a list and `in` checks', why: 'This works but is O(n²) for many points.' },
      { text: 'Convert each point to a dict', why: 'Dicts are unhashable too.' },
    ],
    correct: 1,
    explanation: 'Tuples (of hashables) and frozensets are the hashable counterparts of lists and sets.',
  },
];

export default quiz;
