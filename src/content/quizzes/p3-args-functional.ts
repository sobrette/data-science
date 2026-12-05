import type { QuizQuestion } from '../../types';

const quiz: QuizQuestion[] = [
  {
    id: 'p3a-1', kind: 'output', reference: 'Understanding *args',
    prompt: 'What does this print?',
    code: 'def f(*args):\n    return args\n\nprint(f(1, 2, 3))',
    options: [
      { text: '`[1, 2, 3]`', why: '`*args` collects values into a tuple, not a list.' },
      { text: '`(1, 2, 3)`', why: 'Correct.' },
      { text: '`1`', why: 'All the positional arguments are collected.' },
      { text: '`TypeError`', why: 'Any number of positional arguments is accepted.' },
    ],
    correct: 1,
    explanation: '`*args` → tuple; `**kwargs` → dict.',
  },
  {
    id: 'p3a-2', kind: 'output', reference: 'Understanding **kwargs',
    prompt: 'What is `kwargs` inside `f(a=1, b=2)` for `def f(**kwargs)`?',
    options: [
      { text: '`{"a": 1, "b": 2}`', why: 'Correct. A dict mapping names to values.' },
      { text: '`[("a", 1), ("b", 2)]`', why: 'It is a dict, not a list of pairs.' },
      { text: '`(1, 2)`', why: 'The names are kept.' },
      { text: '`None`', why: 'The keyword arguments were collected.' },
    ],
    correct: 0,
    explanation: 'A common use is forwarding options to another function: `pd.read_csv(path, **kwargs)`.',
  },
  {
    id: 'p3a-3', kind: 'output', reference: 'Argument unpacking',
    prompt: 'Given `def add(a, b, c): return a + b + c`, what is `add(*[1, 2, 3])`?',
    options: [
      { text: '`6`', why: 'Correct. The list is unpacked into three positional arguments.' },
      { text: '`[1, 2, 3]`', why: 'The `*` spreads the list out.' },
      { text: '`TypeError`', why: 'Exactly three values match three parameters.' },
      { text: '`"123"`', why: 'The values are ints, so they are added numerically.' },
    ],
    correct: 0,
    explanation: 'In a call, `*` unpacks an iterable and `**` unpacks a dict into keyword arguments.',
  },
  {
    id: 'p3a-4', kind: 'debugging', reference: 'Common mistakes',
    prompt: '`def total(*nums): return sum(nums)` called as `total([1, 2, 3])` raises `TypeError: unsupported operand type(s) for +: \'int\' and \'list\'`. Why?',
    options: [
      { text: '`sum` does not work on tuples', why: 'It does.' },
      { text: 'The list is passed as one argument, so `nums == ([1, 2, 3],)`', why: 'Correct. Call `total(*[1, 2, 3])` instead.' },
      { text: '`*nums` requires at least two arguments', why: 'Zero or more are accepted.' },
      { text: 'Lists cannot be passed to functions', why: 'They can.' },
    ],
    correct: 1,
    explanation: '`sum` starts at 0 and tries `0 + [1, 2, 3]`.',
  },
  {
    id: 'p3a-5', kind: 'syntax', reference: 'Lambda functions',
    prompt: 'Which is a valid lambda?',
    options: [
      { text: '`lambda x: return x * 2`', why: '`return` is not allowed; the expression\'s value is returned automatically.' },
      { text: '`lambda x: x * 2`', why: 'Correct.' },
      { text: '`lambda x => x * 2`', why: 'That is the JavaScript/C# arrow.' },
      { text: '`lambda x: { y = x * 2; y }`', why: 'Lambdas cannot contain statements or blocks.' },
    ],
    correct: 1,
    explanation: 'A lambda body is one expression. Use `def` for anything more complex.',
  },
  {
    id: 'p3a-6', kind: 'output', reference: 'First-class functions',
    prompt: 'What does `print(len)` output?',
    options: [
      { text: '`0`', why: 'The function is not called (there are no parentheses).' },
      { text: '`<built-in function len>`', why: 'Correct. Functions are objects with a representation.' },
      { text: '`TypeError`', why: 'Printing a function object is fine.' },
      { text: '`None`', why: 'The function object itself is printed.' },
    ],
    correct: 1,
    explanation: '`len` is the function; `len(x)` calls it.',
  },
  {
    id: 'p3a-7', kind: 'code-reading', reference: 'Returning a function (function factories)',
    prompt: 'What is `make_scaler(3)(4)`?',
    code: 'def make_scaler(f):\n    def scale(x):\n        return x * f\n    return scale',
    options: [
      { text: '`12`', why: 'Correct. `make_scaler(3)` returns `scale` with `f == 3`, which is then called with 4.' },
      { text: '`7`', why: 'The function multiplies.' },
      { text: 'A function object', why: 'The second pair of parentheses calls the returned function.' },
      { text: '`NameError: f`', why: 'The inner function captures `f` in a closure.' },
    ],
    correct: 0,
    explanation: 'Functions that return functions are called factories; the captured variable lives in a closure.',
  },
  {
    id: 'p3a-8', kind: 'concept', reference: 'Higher-order functions',
    prompt: 'Which built-in is NOT a higher-order function?',
    options: [
      { text: '`sorted` (with `key=`)', why: 'It takes a function argument.' },
      { text: '`map`', why: 'It takes a function argument.' },
      { text: '`len`', why: 'Correct. It takes an object, not a function.' },
      { text: '`filter`', why: 'It takes a predicate function.' },
    ],
    correct: 2,
    explanation: 'Higher-order functions take functions as arguments or return them.',
  },
  {
    id: 'p3a-9', kind: 'output', reference: 'functools.partial',
    prompt: 'What does `partial(int, base=2)("101")` return?',
    options: [
      { text: '`101`', why: 'Base 2 is pre-filled.' },
      { text: '`5`', why: 'Correct. "101" in binary is 5.' },
      { text: '`"101"`', why: '`int` converts the string.' },
      { text: '`TypeError`', why: '`int` accepts `base` as a keyword.' },
    ],
    correct: 1,
    explanation: '`partial` pre-fills arguments and returns a new callable.',
  },
  {
    id: 'p3a-10', kind: 'debugging', reference: 'First-class functions',
    prompt: 'Why does `sorted(names, key=str.lower())` fail?',
    options: [
      { text: '`key` must be a lambda', why: 'Any callable works, including `str.lower`.' },
      { text: 'The parentheses call `str.lower` immediately (with no string), instead of passing the function', why: 'Correct. Use `key=str.lower`.' },
      { text: '`str.lower` does not exist', why: 'It is the unbound method.' },
      { text: '`sorted` cannot sort strings', why: 'It can.' },
    ],
    correct: 1,
    explanation: 'Pass the function itself; `sorted` calls it once per element.',
  },
  {
    id: 'p3a-11', kind: 'scenario', reference: 'Why libraries use `**kwargs`: forwarding options',
    prompt: 'Your `load(path, **options)` wrapper forwards options to `pd.read_csv`. A colleague passes `sepp=";"` by mistake. What happens?',
    options: [
      { text: 'The wrapper rejects it at the call', why: '`**options` accepts any name.' },
      { text: '`pd.read_csv` raises `TypeError` for the unexpected keyword when it is forwarded', why: 'Correct. The error surfaces one level deeper, at `read_csv`.' },
      { text: 'It is silently treated as `sep`', why: 'Python never guesses parameter names.' },
      { text: 'Python fixes the typo automatically', why: 'It does not.' },
    ],
    correct: 1,
    explanation: 'If the receiving function also took `**kwargs` and ignored unknown names, the typo could pass silently. That is the danger of overusing `**kwargs`.',
  },
  {
    id: 'p3a-12', kind: 'comparison', reference: 'Comparisons with other languages',
    prompt: 'What is the Python equivalent of JavaScript\'s `{...defaults, ...overrides}`?',
    options: [
      { text: '`{*defaults, *overrides}`', why: 'A single `*` in braces builds a set of keys.' },
      { text: '`{**defaults, **overrides}` (or `defaults | overrides`)', why: 'Correct. Later keys win.' },
      { text: '`defaults + overrides`', why: 'Dicts do not support `+`.' },
      { text: '`defaults.extend(overrides)`', why: 'Dicts have no `extend`; `update` mutates in place.' },
    ],
    correct: 1,
    explanation: '`**` in a dict literal unpacks key–value pairs.',
  },
];

export default quiz;
