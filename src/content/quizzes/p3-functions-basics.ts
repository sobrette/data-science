import type { QuizQuestion } from '../../types';

const quiz: QuizQuestion[] = [
  {
    id: 'p3f-1', kind: 'output', reference: 'Mutable default argument pitfalls',
    prompt: 'What does the second call print?',
    code: 'def add(x, xs=[]):\n    xs.append(x)\n    return xs\n\nprint(add(1))\nprint(add(2))',
    options: [
      { text: '`[2]`', why: 'The default list is created once and shared between calls.' },
      { text: '`[1, 2]`', why: 'Correct. Both calls append to the same default list.' },
      { text: '`[2, 1]`', why: '`append` adds to the end.' },
      { text: '`TypeError`', why: 'The code is valid, which is what makes the bug dangerous.' },
    ],
    correct: 1,
    explanation: 'Defaults are evaluated once, at definition time. Use `xs=None` and `if xs is None: xs = []`.',
  },
  {
    id: 'p3f-2', kind: 'output', reference: 'Functions returning None',
    prompt: 'What does this print?',
    code: 'def double(x):\n    y = x * 2\n\nprint(double(4))',
    options: [
      { text: '`8`', why: 'The value is computed but never returned.' },
      { text: '`None`', why: 'Correct. A function without `return` returns `None`.' },
      { text: '`y`', why: '`y` is a local variable; it is not returned.' },
      { text: '`NameError`', why: 'The code runs; it just returns None.' },
    ],
    correct: 1,
    explanation: 'Forgetting `return` is a common bug. Tests catch it quickly.',
  },
  {
    id: 'p3f-3', kind: 'syntax', reference: 'Default arguments',
    prompt: 'Which signature forces `overwrite` to be passed by keyword?',
    options: [
      { text: '`def save(path, overwrite=False):`', why: '`save("a.csv", True)` would still be allowed.' },
      { text: '`def save(path, *, overwrite=False):`', why: 'Correct. Parameters after a bare `*` are keyword-only.' },
      { text: '`def save(path, /, overwrite=False):`', why: '`/` marks the parameters *before* it as positional-only.' },
      { text: '`def save(path, **overwrite):`', why: 'That collects arbitrary keyword arguments into a dict.' },
    ],
    correct: 1,
    explanation: 'Keyword-only flags prevent unreadable calls like `save("a.csv", True)`.',
  },
  {
    id: 'p3f-4', kind: 'debugging', reference: 'Keyword arguments',
    prompt: 'Which call is a `SyntaxError`?',
    options: [
      { text: '`f(1, b=2)`', why: 'Positional followed by keyword is fine.' },
      { text: '`f(a=1, b=2)`', why: 'All keywords is fine.' },
      { text: '`f(a=1, 2)`', why: 'Correct. A positional argument cannot follow a keyword argument.' },
      { text: '`f(1, 2)`', why: 'All positional is fine.' },
    ],
    correct: 2,
    explanation: 'Calls list positional arguments first, then keyword arguments.',
  },
  {
    id: 'p3f-5', kind: 'output', reference: 'Returning several values',
    prompt: 'What is `type(f())` for `def f(): return 1, 2`?',
    options: [
      { text: '`list`', why: 'The commas create a tuple.' },
      { text: '`tuple`', why: 'Correct. Unpack it with `a, b = f()`.' },
      { text: '`int`', why: 'Both values are returned, packed together.' },
      { text: '`SyntaxError`', why: 'Returning several values is valid.' },
    ],
    correct: 1,
    explanation: 'For many values, return a dict, a namedtuple or a dataclass so the caller can use names.',
  },
  {
    id: 'p3f-6', kind: 'concept', reference: 'Mutable default argument pitfalls',
    prompt: 'When is the default value in `def f(at=datetime.now())` evaluated?',
    options: [
      { text: 'On every call', why: 'That is JavaScript\'s behaviour, not Python\'s.' },
      { text: 'Once, when the `def` statement executes', why: 'Correct. Every call that uses the default gets the same timestamp.' },
      { text: 'When the module is imported for the second time', why: 'Modules are imported once and then cached.' },
      { text: 'Never: defaults must be constants', why: 'Any expression is allowed, and it runs once.' },
    ],
    correct: 1,
    explanation: 'Use `at=None` and compute `datetime.now()` inside the function.',
  },
  {
    id: 'p3f-7', kind: 'output', reference: 'Positional-only arguments',
    prompt: 'Given `def clamp(v, lo, hi, /): ...`, what does `clamp(v=5, lo=0, hi=10)` do?',
    options: [
      { text: 'Works normally', why: 'Parameters before `/` cannot be passed by keyword.' },
      { text: 'Raises `TypeError`', why: 'Correct. Positional-only parameters reject keyword arguments.' },
      { text: 'Ignores the keywords', why: 'Python never silently ignores arguments.' },
      { text: 'Is a `SyntaxError`', why: 'It is a runtime `TypeError` raised at the call.' },
    ],
    correct: 1,
    explanation: 'You will see `/` in built-in signatures such as `len(obj, /)`.',
  },
  {
    id: 'p3f-8', kind: 'concept', reference: 'Function parameters and arguments',
    prompt: 'In `def area(w, h)` called as `area(3, 4)`, which are the arguments?',
    options: [
      { text: '`w` and `h`', why: 'Those are the parameters.' },
      { text: '`3` and `4`', why: 'Correct. Arguments are the values passed at the call.' },
      { text: '`area`', why: 'That is the function name.' },
      { text: 'The return value', why: 'That is the result.' },
    ],
    correct: 1,
    explanation: 'Parameters are names in the definition; arguments are values in the call.',
  },
  {
    id: 'p3f-9', kind: 'debugging', reference: '`def` is an executable statement',
    prompt: 'Line 1 of a script calls `report()`, which is defined on line 10. What happens?',
    options: [
      { text: 'It works, because Python hoists functions', why: 'Unlike JavaScript function declarations, Python does not hoist.' },
      { text: '`NameError`: the `def` on line 10 has not run yet', why: 'Correct.' },
      { text: '`SyntaxError`', why: 'The file parses fine; the error happens at runtime.' },
      { text: 'It returns `None`', why: 'The name does not exist yet.' },
    ],
    correct: 1,
    explanation: 'Put top-level code at the bottom, ideally in `main()` called under `if __name__ == "__main__":`.',
  },
  {
    id: 'p3f-10', kind: 'comparison', reference: 'Comparisons with other languages',
    prompt: 'What happens if you define two functions named `load` with different parameters in one module?',
    options: [
      { text: 'Python picks the right one by argument count, like C# overloading', why: 'Python has no signature-based overloading.' },
      { text: 'The second definition replaces the first', why: 'Correct. The name is simply rebound.' },
      { text: '`SyntaxError`', why: 'Redefinition is allowed, and silent.' },
      { text: 'Both are merged', why: 'Function objects are never merged.' },
    ],
    correct: 1,
    explanation: 'Use default arguments, keyword arguments or `functools.singledispatch` instead of overloading.',
  },
  {
    id: 'p3f-11', kind: 'scenario', reference: 'Keyword arguments',
    prompt: 'Which call is most readable and robust for `train_test_split(X, y, ...)`?',
    options: [
      { text: '`train_test_split(X, y, 0.2, None, 42)`', why: 'Positional magic numbers are unreadable and fragile.' },
      { text: '`train_test_split(X, y, test_size=0.2, random_state=42)`', why: 'Correct. Self-documenting, and robust to parameter order.' },
      { text: '`train_test_split(test_size=0.2, X, y)`', why: '`SyntaxError`: positional after keyword.' },
      { text: '`train_test_split(X=X, y=y, 0.2)`', why: 'Positional after keyword is a `SyntaxError`.' },
    ],
    correct: 1,
    explanation: 'scikit-learn makes most options keyword-only precisely to encourage this.',
  },
  {
    id: 'p3f-12', kind: 'code-reading', reference: 'The fix: use `None` as a sentinel',
    prompt: 'Why is `if orders is None: orders = []` placed inside the function body?',
    options: [
      { text: 'To make the function faster', why: 'It is about correctness.' },
      { text: 'So that a new list is created on every call that does not pass one', why: 'Correct.' },
      { text: 'Because `None` cannot be a default', why: '`None` is the standard default here.' },
      { text: 'To make `orders` global', why: 'It remains a local name.' },
    ],
    correct: 1,
    explanation: 'Use `is None` rather than `if not orders`, so a caller-supplied empty list is still used (and mutated, if that is the intent).',
  },
];

export default quiz;
