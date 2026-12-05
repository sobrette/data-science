import type { QuizQuestion } from '../../types';

const quiz: QuizQuestion[] = [
  {
    id: 'p2c-1', kind: 'output', reference: 'List comprehensions',
    prompt: 'What is `[x * 2 for x in range(5) if x % 2 == 0]`?',
    options: [
      { text: '`[0, 4, 8]`', why: 'Correct. x = 0, 2, 4, each doubled.' },
      { text: '`[0, 2, 4]`', why: 'Those are the filtered x values before doubling.' },
      { text: '`[2, 6]`', why: 'That would keep the odd numbers.' },
      { text: '`[0, 2, 4, 6, 8]`', why: 'The filter drops the odd x values.' },
    ],
    correct: 0,
    explanation: 'Expression first, then the loop, then the optional filter.',
  },
  {
    id: 'p2c-2', kind: 'syntax', reference: 'Transform with a conditional expression',
    prompt: 'Which comprehension replaces negative values with 0 and keeps the others?',
    options: [
      { text: '`[v for v in xs if v >= 0 else 0]`', why: 'A filter `if` cannot take an `else`: `SyntaxError`.' },
      { text: '`[v if v >= 0 else 0 for v in xs]`', why: 'Correct. A conditional expression at the front transforms every item.' },
      { text: '`[0 for v in xs if v < 0]`', why: 'This drops the non-negative values.' },
      { text: '`[v for v in xs if v >= 0]`', why: 'This removes the negatives instead of replacing them.' },
    ],
    correct: 1,
    explanation: 'Filter → `if` at the end. Transform → `a if c else b` at the front.',
  },
  {
    id: 'p2c-3', kind: 'output', reference: 'Dictionary comprehensions',
    prompt: 'What is `{k: v for k, v in {"a": 1, "b": 2}.items() if v > 1}`?',
    options: [
      { text: '`{"b": 2}`', why: 'Correct.' },
      { text: '`{"a": 1}`', why: 'The filter keeps v > 1.' },
      { text: '`["b"]`', why: 'Braces with `k: v` build a dict.' },
      { text: '`{2}`', why: 'That would be a set comprehension.' },
    ],
    correct: 0,
    explanation: '`{key: value for ...}` builds a dict; `{value for ...}` builds a set.',
  },
  {
    id: 'p2c-4', kind: 'output', reference: 'The zip() function',
    prompt: 'What is `list(zip([1, 2, 3], ["a", "b"]))`?',
    options: [
      { text: '`[(1, "a"), (2, "b"), (3, None)]`', why: '`zip` does not pad. That is `itertools.zip_longest`.' },
      { text: '`[(1, "a"), (2, "b")]`', why: 'Correct. It stops at the shortest input.' },
      { text: '`ValueError`', why: 'Only with `strict=True`.' },
      { text: '`[1, "a", 2, "b"]`', why: 'zip yields tuples.' },
    ],
    correct: 1,
    explanation: 'Silent truncation hides bugs; use `zip(..., strict=True)` when the lengths should match.',
  },
  {
    id: 'p2c-5', kind: 'output', reference: 'The map() function',
    prompt: 'What does the second print show?',
    code: 'm = map(str.upper, ["a", "b"])\nprint(list(m))\nprint(list(m))',
    options: [
      { text: '`[\'A\', \'B\']`', why: 'A map iterator is exhausted after one pass.' },
      { text: '`[]`', why: 'Correct. Iterators are single-use.' },
      { text: '`None`', why: '`list()` of an exhausted iterator is an empty list.' },
      { text: '`StopIteration`', why: '`list()` handles StopIteration internally.' },
    ],
    correct: 1,
    explanation: '`map`, `filter`, `zip` and generator expressions are lazy, one-shot iterators. Wrap them in `list()` if you need to reuse the values.',
  },
  {
    id: 'p2c-6', kind: 'concept', reference: 'Counter: counting things',
    prompt: 'What does `Counter(["a", "b", "a"]).most_common(1)` return?',
    options: [
      { text: '`"a"`', why: 'It returns (item, count) pairs in a list.' },
      { text: '`[("a", 2)]`', why: 'Correct.' },
      { text: '`{"a": 2}`', why: '`most_common` returns a list of tuples.' },
      { text: '`2`', why: 'The item is included with its count.' },
    ],
    correct: 1,
    explanation: 'Pandas equivalent: `series.value_counts().head(1)`.',
  },
  {
    id: 'p2c-7', kind: 'code-reading', reference: 'defaultdict: dicts with automatic defaults',
    prompt: 'With `d = defaultdict(list)`, what does `d["x"].append(1)` do when "x" is missing?',
    options: [
      { text: 'Raises `KeyError`', why: '`defaultdict` creates the missing value.' },
      { text: 'Creates `d["x"] = []` by calling `list()`, then appends 1', why: 'Correct.' },
      { text: 'Appends 1 to every list', why: 'Only `d["x"]` is affected.' },
      { text: 'Returns `None`', why: 'It inserts and returns a new empty list.' },
    ],
    correct: 1,
    explanation: 'The factory (`list`, `int`, `float`, `set`, or a lambda) is called for every missing key that is accessed.',
  },
  {
    id: 'p2c-8', kind: 'concept', reference: 'Generator expressions',
    prompt: 'Why write `sum(x * x for x in range(10**7))` instead of `sum([x * x for x in range(10**7)])`?',
    options: [
      { text: 'The generator version gives a different result', why: 'The results are identical.' },
      { text: 'The generator expression does not build a 10-million-element list in memory', why: 'Correct.' },
      { text: 'Lists cannot be summed', why: 'They can.' },
      { text: 'Generators run on multiple cores', why: 'They do not.' },
    ],
    correct: 1,
    explanation: 'Generator expressions are lazy: they yield one value at a time, using constant memory.',
  },
  {
    id: 'p2c-9', kind: 'output', reference: 'The sorted() function',
    prompt: 'What does `min([("a", 3), ("b", 1)], key=lambda p: p[1])` return?',
    options: [
      { text: '`1`', why: '`min` returns the item, not its key value.' },
      { text: '`("b", 1)`', why: 'Correct.' },
      { text: '`("a", 3)`', why: 'That has the largest key.' },
      { text: '`"b"`', why: 'The whole tuple is returned.' },
    ],
    correct: 1,
    explanation: '`min`/`max`/`sorted` all accept `key=`. Use `default=` with `min`/`max` for possibly empty inputs.',
  },
  {
    id: 'p2c-10', kind: 'scenario', reference: 'deque: fast at both ends',
    prompt: 'You need the average of the last 5 sensor readings as values stream in. Which structure fits best?',
    options: [
      { text: 'A list with `insert(0, x)` and `pop()`', why: '`insert(0, ...)` is O(n).' },
      { text: '`deque(maxlen=5)`', why: 'Correct. Old readings drop off automatically, with O(1) appends.' },
      { text: 'A set', why: 'Sets lose order and duplicates.' },
      { text: 'A dict keyed by reading', why: 'Duplicate readings would collide.' },
    ],
    correct: 1,
    explanation: 'For whole series, Pandas\' `rolling(5).mean()` does this vectorised.',
  },
  {
    id: 'p2c-11', kind: 'comparison', reference: 'Comparisons with other languages',
    prompt: 'What is the Python equivalent of LINQ `items.Where(x => x.Active).Select(x => x.Name).ToList()`?',
    options: [
      { text: '`[x.name for x in items if x.active]`', why: 'Correct.' },
      { text: '`[x.name if x.active for x in items]`', why: '`SyntaxError`: a filter goes after the `for`.' },
      { text: '`items.where(active).select(name)`', why: 'Python lists have no LINQ-style methods.' },
      { text: '`filter(items, active)`', why: 'The argument order is wrong, and this does not select names.' },
    ],
    correct: 0,
    explanation: 'Select ↔ the leading expression; Where ↔ the trailing `if`.',
  },
  {
    id: 'p2c-12', kind: 'debugging', reference: 'Common mistakes',
    prompt: 'A reviewer flags `[print(row) for row in rows]`. Why?',
    options: [
      { text: 'It does not print anything', why: 'It does print, but it also builds a pointless list of `None`s.' },
      { text: 'Comprehensions are for building collections; use a plain `for` loop for side effects', why: 'Correct.' },
      { text: '`print` cannot be called in a comprehension', why: 'It can; it is just the wrong tool.' },
      { text: 'It is a `SyntaxError`', why: 'It is valid syntax.' },
    ],
    correct: 1,
    explanation: 'Readability matters: comprehensions signal "I am building a value".',
  },
  {
    id: 'p2c-13', kind: 'scenario', reference: 'Choosing the appropriate Python data structure',
    prompt: 'You have 5 million rows of numeric sensor data to transform. What is the best container?',
    options: [
      { text: 'A list of dicts', why: 'Huge memory overhead and slow Python-level loops.' },
      { text: 'A NumPy array or Pandas DataFrame', why: 'Correct. Contiguous memory and vectorised operations.' },
      { text: 'A set', why: 'Sets lose order and duplicates.' },
      { text: 'A deque', why: 'Deques are for queues, not numeric computation.' },
    ],
    correct: 1,
    explanation: 'Use built-in collections for structure and metadata, and NumPy/Pandas for the data itself.',
  },
];

export default quiz;
