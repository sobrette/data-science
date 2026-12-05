import type { QuizQuestion } from '../../types';

const quiz: QuizQuestion[] = [
  {
    id: 'p1e-1', kind: 'output', reference: 'No block scope',
    prompt: 'What does this print?',
    code: 'if True:\n    status = "ok"\nprint(status)',
    options: [
      { text: '`ok`', why: 'Correct. `if` blocks do not create a scope in Python.' },
      { text: '`NameError`', why: 'That would be true in C#, or in JavaScript with `let`, but not in Python.' },
      { text: '`None`', why: '`status` was assigned "ok".' },
      { text: '`SyntaxError`', why: 'The code is valid.' },
    ],
    correct: 0,
    explanation: 'Only functions, classes, modules and comprehensions create scopes.',
  },
  {
    id: 'p1e-2', kind: 'debugging', reference: 'Assignment makes a name local — for the whole function',
    prompt: 'Why does calling `bump()` raise `UnboundLocalError`?',
    code: 'count = 0\ndef bump():\n    count += 1\nbump()',
    options: [
      { text: '`+=` is not supported for ints', why: 'It is. The issue is scope.' },
      { text: 'Assigning to `count` makes it local to `bump`, so `count += 1` reads a local that has no value yet', why: 'Correct.' },
      { text: 'Global variables are read-only in Python', why: 'They can be rebound with `global`, and mutated freely.' },
      { text: 'Functions cannot see module-level names', why: 'They can read them, as long as they do not also assign to them.' },
    ],
    correct: 1,
    explanation: 'Prefer `def bump(count): return count + 1`. If you truly need it, use `global count`.',
  },
  {
    id: 'p1e-3', kind: 'concept', reference: 'Variable scope',
    prompt: 'In what order does Python look up a name?',
    options: [
      { text: 'Global, Local, Built-in, Enclosing', why: 'The innermost scope is searched first.' },
      { text: 'Local, Enclosing, Global, Built-in', why: 'Correct: LEGB.' },
      { text: 'Built-in, Global, Enclosing, Local', why: 'Reversed. That would make it impossible to shadow built-ins.' },
      { text: 'Only Local, then Built-in', why: 'Enclosing and Global scopes are searched too.' },
    ],
    correct: 1,
    explanation: 'This is why a global named `sum` hides the built-in `sum`: Global comes before Built-in.',
  },
  {
    id: 'p1e-4', kind: 'concept', reference: 'Mutating is not assigning',
    prompt: 'A function calls `seen.add(x)` on a module-level set without declaring `global seen`. What happens?',
    options: [
      { text: '`UnboundLocalError`', why: 'There is no assignment to `seen`, so it is not treated as local.' },
      { text: 'It works and mutates the global set', why: 'Correct. Mutation does not rebind the name.' },
      { text: 'It silently creates a local copy', why: 'Python never copies objects implicitly.' },
      { text: '`NameError`', why: 'The global is found by LEGB lookup.' },
    ],
    correct: 1,
    explanation: 'Only assignment to the name (`=`, `+=`, `for x in`, `import x`, `def x`) makes it local.',
  },
  {
    id: 'p1e-5', kind: 'code-reading', reference: 'Reading Python tracebacks',
    prompt: 'Where is the most useful information in a Python traceback?',
    options: [
      { text: 'The first line', why: '"Traceback (most recent call last):" is just a header.' },
      { text: 'At the bottom: the exception message, then the frames above it', why: 'Correct. Read bottom-up.' },
      { text: 'In the middle frames', why: 'Those are context; start at the bottom.' },
      { text: 'In the `__pycache__` folder', why: 'Tracebacks are printed, not cached.' },
    ],
    correct: 1,
    explanation: 'Python lists the most recent call last, unlike .NET and JavaScript.',
  },
  {
    id: 'p1e-6', kind: 'scenario', reference: 'Tracebacks from libraries',
    prompt: 'A 30-frame traceback ends deep inside `site-packages/pandas/...` with `KeyError: \'revnue\'`. What should you do first?',
    options: [
      { text: 'Read the Pandas source code in the bottom frame', why: 'The library is almost certainly fine.' },
      { text: 'Find the last frame from your own file and check the column name you passed', why: 'Correct. Here `revnue` is a typo for `revenue`.' },
      { text: 'Reinstall Pandas', why: 'The message points to a missing key in your data access.' },
      { text: 'Wrap everything in `try/except` and continue', why: 'That hides a real bug.' },
    ],
    correct: 1,
    explanation: 'Message (bottom) → your code\'s frame → what you passed in.',
  },
  {
    id: 'p1e-7', kind: 'debugging', reference: 'Common Python syntax errors',
    prompt: 'Which line raises `SyntaxError: expected \':\'`?',
    options: [
      { text: '`if x > 3`', why: 'Correct. The colon is missing.' },
      { text: '`if x > 3:`', why: 'This line is correct.' },
      { text: '`x = 3`', why: 'Assignments do not take colons.' },
      { text: '`print(x)`', why: 'Calls do not take colons.' },
    ],
    correct: 0,
    explanation: 'Every block-opening statement (`if`, `for`, `while`, `def`, `class`, `with`, `try`, `match`, `case`, `else`, `elif`, `except`, `finally`) ends with a colon.',
  },
  {
    id: 'p1e-8', kind: 'output', reference: '8. Missing comma between items',
    prompt: 'What does `print(["a" "b", "c"])` output?',
    options: [
      { text: '`SyntaxError`', why: 'Adjacent string literals are legal and are concatenated.' },
      { text: '`[\'ab\', \'c\']`', why: 'Correct. A missing comma silently merges the strings.' },
      { text: '`[\'a\', \'b\', \'c\']`', why: 'The comma between "a" and "b" is missing.' },
      { text: '`[\'a b\', \'c\']`', why: 'No space is inserted.' },
    ],
    correct: 1,
    explanation: 'Implicit concatenation is useful for long strings over several lines, but it hides missing commas. Linters warn about it.',
  },
  {
    id: 'p1e-9', kind: 'debugging', reference: 'Runtime errors you will meet constantly',
    prompt: 'You get `AttributeError: \'NoneType\' object has no attribute \'append\'` after `items = items.sort()` followed by `items.append(5)`. Why?',
    options: [
      { text: 'Sorted lists cannot be appended to', why: 'They can.' },
      { text: '`list.sort()` sorts in place and returns `None`, so `items` became `None`', why: 'Correct. Use `items.sort()` alone, or `items = sorted(items)`.' },
      { text: '`append` was renamed to `push`', why: '`push` is JavaScript; Python uses `append`.' },
      { text: '`5` must be a list', why: '`append` takes any object.' },
    ],
    correct: 1,
    explanation: 'In-place methods (`sort`, `append`, `reverse`, `update`) return `None`. "NoneType has no attribute" usually means an unexpected `None`.',
  },
  {
    id: 'p1e-10', kind: 'concept', reference: 'Common Python syntax errors',
    prompt: 'When is a `SyntaxError` on line 40 reported?',
    options: [
      { text: 'When execution reaches line 40', why: 'That is how runtime exceptions work, not syntax errors.' },
      { text: 'Before any line runs, when the file is parsed', why: 'Correct. Lines 1 to 39 do not execute.' },
      { text: 'Only if line 40 is inside a function that is called', why: 'Parsing covers the whole file, including function bodies.' },
      { text: 'Never: Python skips invalid lines', why: 'Python refuses to run a file containing a syntax error.' },
    ],
    correct: 1,
    explanation: 'Syntax errors are parse-time errors; exceptions are runtime errors.',
  },
  {
    id: 'p1e-11', kind: 'output', reference: 'Comprehensions have their own scope',
    prompt: 'What does this print?',
    code: 'x = "outer"\nsq = [x for x in range(3)]\nprint(x)',
    options: [
      { text: '`2`', why: 'That was Python 2 behaviour. In Python 3, comprehension variables do not leak.' },
      { text: '`outer`', why: 'Correct. Comprehensions have their own scope.' },
      { text: '`NameError`', why: 'The outer `x` still exists.' },
      { text: '`[0, 1, 2]`', why: 'That is `sq`, not `x`.' },
    ],
    correct: 1,
    explanation: 'Comprehensions are the exception to Python\'s "no block scope" rule. A regular `for` loop variable *does* leak.',
  },
  {
    id: 'p1e-12', kind: 'comparison', reference: 'Comparisons with other languages',
    prompt: 'Accessing a missing key: `d["x"]` in Python vs `obj.x` / `obj["x"]` in JavaScript. What happens in each?',
    options: [
      { text: 'Both return undefined/None', why: 'Python raises instead of returning None.' },
      { text: 'Python raises `KeyError`; JavaScript returns `undefined`', why: 'Correct. Use `d.get("x")` for a lenient lookup.' },
      { text: 'Both raise errors', why: 'JavaScript returns `undefined`.' },
      { text: 'Python returns `None`; JavaScript throws', why: 'Reversed.' },
    ],
    correct: 1,
    explanation: 'Python fails loudly at the point of the mistake, which makes bugs easier to locate.',
  },
];

export default quiz;
