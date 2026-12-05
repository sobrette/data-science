import type { QuizQuestion } from '../../types';

const quiz: QuizQuestion[] = [
  {
    id: 'p3i-1', kind: 'concept', reference: 'Iterables and iterators',
    prompt: 'Which statement is true?',
    options: [
      { text: 'A list is an iterator', why: 'A list is iterable; `iter(list)` returns a separate iterator.' },
      { text: 'Every iterator is iterable, but not every iterable is an iterator', why: 'Correct. An iterator\'s `__iter__` returns itself.' },
      { text: 'Iterators can be rewound with `reset()`', why: 'There is no rewind; create a new iterator.' },
      { text: 'Only lists and tuples are iterable', why: 'Strings, dicts, sets, files, ranges and generators are iterable too.' },
    ],
    correct: 1,
    explanation: 'Iterable → has `__iter__`. Iterator → has `__next__` too, and keeps a position.',
  },
  {
    id: 'p3i-2', kind: 'output', reference: 'Iterators are single-use',
    prompt: 'What does this print?',
    code: 'pairs = zip([1, 2], ["a", "b"])\nprint(len(list(pairs)), len(list(pairs)))',
    options: [
      { text: '`2 2`', why: '`zip` returns a one-shot iterator.' },
      { text: '`2 0`', why: 'Correct. The second `list()` gets an exhausted iterator.' },
      { text: '`TypeError`', why: '`list()` of a zip is fine.' },
      { text: '`0 0`', why: 'The first pass sees both pairs.' },
    ],
    correct: 1,
    explanation: 'Materialise once (`pairs = list(zip(...))`) if you need the values twice.',
  },
  {
    id: 'p3i-3', kind: 'output', reference: 'Generators',
    prompt: 'What does this print?',
    code: 'def gen():\n    print("A")\n    yield 1\n\ng = gen()\nprint("B")\nprint(next(g))',
    options: [
      { text: '`A`, `B`, `1`', why: 'Calling `gen()` does not run its body.' },
      { text: '`B`, `A`, `1`', why: 'Correct. The body starts at the first `next()`.' },
      { text: '`B`, `1`', why: '`print("A")` runs when the body starts.' },
      { text: '`A`, `1`, `B`', why: 'The body has not started when "B" is printed.' },
    ],
    correct: 1,
    explanation: 'Generator functions return a paused generator object; nothing executes until it is iterated.',
  },
  {
    id: 'p3i-4', kind: 'concept', reference: 'The yield keyword',
    prompt: 'How does `yield` differ from `return`?',
    options: [
      { text: '`yield` ends the function faster', why: 'It pauses the function; it does not end it.' },
      { text: '`yield` pauses the function, keeping its local state, and produces one value per `next()`', why: 'Correct.' },
      { text: '`yield` returns a list of all values', why: 'Values arrive one at a time.' },
      { text: 'There is no difference', why: 'Any `yield` turns the function into a generator function.' },
    ],
    correct: 1,
    explanation: 'Use `yield from iterable` to delegate to another iterable.',
  },
  {
    id: 'p3i-5', kind: 'scenario', reference: 'Why generators matter: constant memory',
    prompt: 'You must sum a column in a 40 GB CSV on a laptop with 16 GB RAM using plain Python. What do you do?',
    options: [
      { text: 'Read all lines with `f.readlines()` and then sum', why: 'That loads the whole file into memory.' },
      { text: 'Iterate the file lazily (line by line or through a generator pipeline) and accumulate the total', why: 'Correct. Memory use stays constant.' },
      { text: 'Convert the file to a list of dicts first', why: 'Even bigger than the raw file.' },
      { text: 'Use recursion', why: 'Recursion does not help and would hit the depth limit.' },
    ],
    correct: 1,
    explanation: 'In Pandas, the same idea is `pd.read_csv(path, chunksize=...)`.',
  },
  {
    id: 'p3i-6', kind: 'debugging', reference: 'Common mistakes',
    prompt: '`len(x * 2 for x in data)` raises `TypeError`. Why?',
    options: [
      { text: 'Generators have no length; they are lazy and may be infinite', why: 'Correct.' },
      { text: '`data` is empty', why: 'An empty generator still has no `len`.' },
      { text: 'Generator expressions need square brackets', why: 'Square brackets make a list comprehension, which would work, but it is a different object.' },
      { text: '`len` only works on strings', why: 'It works on any sized container.' },
    ],
    correct: 0,
    explanation: 'Use a list if you need the length, or `sum(1 for _ in gen)` to count (which consumes the generator).',
  },
  {
    id: 'p3i-7', kind: 'output', reference: 'The itertools toolbox',
    prompt: 'What does `[(k, len(list(g))) for k, g in groupby("aabaa")]` return?',
    options: [
      { text: '`[("a", 4), ("b", 1)]`', why: 'groupby groups only consecutive equal keys.' },
      { text: '`[("a", 2), ("b", 1), ("a", 2)]`', why: 'Correct.' },
      { text: '`[("a", 2), ("b", 1)]`', why: 'The second run of "a" forms its own group.' },
      { text: '`TypeError`', why: 'Strings are iterable.' },
    ],
    correct: 1,
    explanation: 'Sort by the key first, or use a dict, `Counter` or Pandas for SQL-style grouping.',
  },
  {
    id: 'p3i-8', kind: 'concept', reference: 'Decorators',
    prompt: 'What is `@timer` above `def train(): ...` equivalent to?',
    options: [
      { text: '`train = timer(train)` after the `def`', why: 'Correct.' },
      { text: '`timer()` is called every time `train` runs, instead of `train`', why: '`timer` runs once, at definition time; its returned wrapper runs on each call.' },
      { text: 'Adding metadata only, like a C# attribute', why: 'Python decorators replace the function with whatever they return.' },
      { text: '`train.timer = True`', why: 'Nothing is set on the function automatically.' },
    ],
    correct: 0,
    explanation: 'Decorators run when the module is imported, which is how `@app.get(...)` registers routes.',
  },
  {
    id: 'p3i-9', kind: 'debugging', reference: 'Preserving metadata with `functools.wraps`',
    prompt: 'After decorating `clean` with your decorator, `clean.__name__` is `"wrapper"` and pytest output is confusing. What is the fix?',
    options: [
      { text: 'Rename `wrapper` to `clean`', why: 'That fixes only one function, and the docstring is still lost.' },
      { text: 'Decorate the inner function with `@functools.wraps(func)`', why: 'Correct.' },
      { text: 'Use a lambda as the wrapper', why: 'Its name would be `<lambda>`.' },
      { text: 'Remove `*args, **kwargs`', why: 'The parameters do not affect the name.' },
    ],
    correct: 1,
    explanation: '`wraps` copies `__name__`, `__doc__`, `__qualname__` and adds `__wrapped__`.',
  },
  {
    id: 'p3i-10', kind: 'code-reading', reference: 'Decorators with arguments',
    prompt: 'How many levels of nested functions does a decorator used as `@retry(times=3)` need?',
    options: [
      { text: 'One', why: 'One level would be a function whose result is used directly as the decorator.' },
      { text: 'Two: `retry(func)` returning a wrapper', why: 'That is the form for `@retry` without arguments.' },
      { text: 'Three: a factory taking `times`, returning a decorator, which returns the wrapper', why: 'Correct.' },
      { text: 'Decorators cannot take arguments', why: 'They can, via a factory.' },
    ],
    correct: 2,
    explanation: '`@retry(times=3)` first calls `retry(times=3)`; the returned decorator is then applied to the function.',
  },
  {
    id: 'p3i-11', kind: 'concept', reference: 'Context managers',
    prompt: 'What does a `with` block guarantee?',
    options: [
      { text: 'The block cannot raise exceptions', why: 'Exceptions still happen and, by default, propagate.' },
      { text: 'The context manager\'s cleanup (`__exit__`) runs even if the block raises', why: 'Correct.' },
      { text: 'The block runs in a separate thread', why: '`with` has nothing to do with threads.' },
      { text: 'Variables defined inside are deleted afterwards', why: 'There is no block scope; they remain.' },
    ],
    correct: 1,
    explanation: 'It is the Python equivalent of C#\'s `using` or a `try/finally`.',
  },
  {
    id: 'p3i-12', kind: 'code-reading', reference: 'Writing one with `contextlib.contextmanager`',
    prompt: 'In a `@contextmanager` generator, why is `yield` wrapped in `try/finally`?',
    options: [
      { text: 'Generators require `try` blocks', why: 'They do not.' },
      { text: 'So that the cleanup after `yield` still runs when the `with` body raises', why: 'Correct. The exception is re-raised at the `yield`.' },
      { text: 'To suppress all exceptions', why: '`finally` does not suppress anything.' },
      { text: 'To make it faster', why: 'It is about correctness.' },
    ],
    correct: 1,
    explanation: 'Without `finally`, an exception in the body would skip the cleanup code.',
  },
  {
    id: 'p3i-13', kind: 'comparison', reference: 'Comparisons with other languages',
    prompt: 'Which C# feature corresponds most closely to a Python generator function?',
    options: [
      { text: 'A method using `yield return`', why: 'Correct. Both produce lazy sequences.' },
      { text: 'An `async` method', why: 'That is for asynchronous code, not lazy sequences.' },
      { text: 'A `[Serializable]` attribute', why: 'That is metadata.' },
      { text: 'A `using` statement', why: 'That corresponds to `with`.' },
    ],
    correct: 0,
    explanation: 'JavaScript\'s equivalent is `function*` with `yield`.',
  },
];

export default quiz;
