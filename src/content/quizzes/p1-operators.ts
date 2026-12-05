import type { QuizQuestion } from '../../types';

const quiz: QuizQuestion[] = [
  {
    id: 'p1o-1', kind: 'output', reference: '`and` and `or` return operands, not booleans',
    prompt: 'What does `print(0 or "default")` output?',
    options: [
      { text: '`True`', why: '`or` returns one of its operands, not a bool.' },
      { text: '`default`', why: 'Correct. `0` is falsy, so `or` returns the second operand.' },
      { text: '`0`', why: '`or` returns the first operand only if it is truthy.' },
      { text: '`False`', why: 'No boolean conversion happens.' },
    ],
    correct: 1,
    explanation: '`x or y` → `x` if `x` is truthy, else `y`. This replaces legitimate zeros too; use `x if x is not None else y` to replace only `None`.',
  },
  {
    id: 'p1o-2', kind: 'concept', reference: 'Equality versus identity',
    prompt: 'Which comparison is the idiomatic way to check for a missing value?',
    options: [
      { text: '`value is None`', why: 'Correct. `None` is a singleton.' },
      { text: '`value == None`', why: 'This usually works, but `==` can be overridden. Linters flag it (E711).' },
      { text: '`value is 0`', why: 'Never use `is` with numbers, and 0 is not "missing".' },
      { text: '`value === None`', why: '`===` does not exist in Python.' },
    ],
    correct: 0,
    explanation: 'Use `is` / `is not` only for `None` (and other singletons). Use `==` for values.',
  },
  {
    id: 'p1o-3', kind: 'output', reference: 'Identity operators',
    prompt: 'What does this print?',
    code: 'a = [1, 2]\nb = [1, 2]\nprint(a == b, a is b)',
    options: [
      { text: '`True True`', why: 'Two list literals create two distinct objects.' },
      { text: '`True False`', why: 'Correct. The values are equal, but the identities differ.' },
      { text: '`False False`', why: 'The contents are equal, so `==` is True.' },
      { text: '`False True`', why: 'Objects that are identical are always equal to themselves.' },
    ],
    correct: 1,
    explanation: '`==` compares values via `__eq__`; `is` compares `id()`.',
  },
  {
    id: 'p1o-4', kind: 'debugging', reference: 'Common mistakes',
    prompt: '`if status == "open" or "pending":` is always True. Why?',
    options: [
      { text: 'String comparison is case-insensitive', why: 'It is case-sensitive. The bug is operator precedence.' },
      { text: 'It parses as `(status == "open") or "pending"`, and `"pending"` is truthy', why: 'Correct. Write `status in ("open", "pending")`.' },
      { text: '`or` always returns True', why: '`or` returns an operand; here that is the truthy string.' },
      { text: '`==` cannot be used with strings', why: 'It can.' },
    ],
    correct: 1,
    explanation: 'Comparisons bind tighter than `or`, so `"pending"` is evaluated on its own as a truthy value.',
  },
  {
    id: 'p1o-5', kind: 'output', reference: 'Chained comparisons',
    prompt: 'With `x = 5`, what is `1 < x < 10`?',
    options: [
      { text: '`True`', why: 'Correct. It means `1 < x and x < 10`.' },
      { text: '`False`', why: 'Both parts are true.' },
      { text: '`TypeError`', why: 'Chaining is valid syntax.' },
      { text: 'It compares `True < 10`', why: 'That is how C/JS evaluate it, not Python.' },
    ],
    correct: 0,
    explanation: 'Python chains comparisons mathematically and evaluates the middle term once.',
  },
  {
    id: 'p1o-6', kind: 'output', reference: 'Arithmetic operators',
    prompt: 'What is `-10 % 3` in Python?',
    options: [
      { text: '`-1`', why: 'That is the C#/JavaScript result.' },
      { text: '`2`', why: 'Correct. The result has the sign of the divisor, consistent with floor division.' },
      { text: '`1`', why: '−10 = 3 × (−4) + 2.' },
      { text: '`-3`', why: 'A remainder for division by 3 must be 0, 1 or 2 in Python.' },
    ],
    correct: 1,
    explanation: '`-10 // 3 == -4`, and `-4 * 3 + 2 == -10`.',
  },
  {
    id: 'p1o-7', kind: 'output', reference: 'Truthy and falsy values',
    prompt: 'Which value is truthy?',
    options: [
      { text: '`""`', why: 'An empty string is falsy.' },
      { text: '`[]`', why: 'An empty list is falsy.' },
      { text: '`"0"`', why: 'Correct. It is a non-empty string.' },
      { text: '`0.0`', why: 'Numeric zero is falsy.' },
    ],
    correct: 2,
    explanation: 'Falsy: None, False, numeric zeros, empty containers. Everything else, including `"0"`, `" "` and `[0]`, is truthy.',
  },
  {
    id: 'p1o-8', kind: 'concept', reference: 'Membership operators',
    prompt: 'You need to check 1 million transaction IDs against 50,000 blocked IDs. Which structure should hold the blocked IDs?',
    options: [
      { text: 'A list', why: 'Each `in` check would scan up to 50,000 items.' },
      { text: 'A set', why: 'Correct. Hash lookups are O(1) on average.' },
      { text: 'A string joined with commas', why: 'A substring search is slow and gives false matches (C1 inside C10).' },
      { text: 'It makes no difference', why: 'It is roughly a 50,000× difference in comparisons.' },
    ],
    correct: 1,
    explanation: 'Use sets (or dict keys) for membership tests inside loops.',
  },
  {
    id: 'p1o-9', kind: 'output', reference: 'Membership operators',
    prompt: 'Given `prices = {"apple": 0.5}`, what is `0.5 in prices`?',
    options: [
      { text: '`True`', why: '`in` on a dict checks keys, not values.' },
      { text: '`False`', why: 'Correct. Use `0.5 in prices.values()` to search values.' },
      { text: '`KeyError`', why: 'Membership tests never raise KeyError.' },
      { text: '`None`', why: '`in` returns a bool.' },
    ],
    correct: 1,
    explanation: 'Dict membership tests keys (fast); `.values()` is a linear scan.',
  },
  {
    id: 'p1o-10', kind: 'code-reading', reference: 'Bitwise operators (and why Pandas uses them)',
    prompt: 'Why does Pandas filtering use `(df.a > 1) & (df.b < 5)` instead of `df.a > 1 and df.b < 5`?',
    options: [
      { text: '`and` is slower', why: 'The issue is correctness, not speed.' },
      { text: '`and` cannot be overloaded and needs one truth value; `&` works element-wise. Parentheses are needed because `&` binds more tightly than comparisons', why: 'Correct.' },
      { text: 'Pandas does not support booleans', why: 'Boolean Series are central to Pandas.' },
      { text: '`&` is the only logical operator in Python 3', why: '`and` exists and is used everywhere outside arrays.' },
    ],
    correct: 1,
    explanation: 'Using `and` on a Series raises "The truth value of a Series is ambiguous". Use `&`, `|` and `~`.',
  },
  {
    id: 'p1o-11', kind: 'output', reference: 'Assignment operators',
    prompt: 'What does this print?',
    code: 'a = [1]\nb = a\na += [2]\nprint(b)',
    options: [
      { text: '`[1]`', why: '`+=` on a list mutates it in place, and `b` names the same list.' },
      { text: '`[1, 2]`', why: 'Correct. In-place extend via `__iadd__`.' },
      { text: '`[[1], [2]]`', why: '`+=` extends; it does not nest.' },
      { text: '`TypeError`', why: 'Adding lists is valid.' },
    ],
    correct: 1,
    explanation: 'With `a = a + [2]`, a new list would be created and `b` would stay `[1]`.',
  },
  {
    id: 'p1o-12', kind: 'output', reference: 'Precedence',
    prompt: 'What is `-2 ** 2`?',
    options: [
      { text: '`4`', why: 'That would be `(-2) ** 2`.' },
      { text: '`-4`', why: 'Correct. `**` binds tighter than unary minus: `-(2 ** 2)`.' },
      { text: '`0.25`', why: 'No negative exponent is involved.' },
      { text: '`SyntaxError`', why: 'It is valid.' },
    ],
    correct: 1,
    explanation: 'When in doubt, add parentheses.',
  },
  {
    id: 'p1o-13', kind: 'comparison', reference: '`and` and `or` return operands, not booleans',
    prompt: 'What is the Python equivalent of C#/TypeScript `value ?? 10` (replace only null)?',
    options: [
      { text: '`value or 10`', why: 'This also replaces 0, "" and other falsy values.' },
      { text: '`value if value is not None else 10`', why: 'Correct.' },
      { text: '`value ?? 10`', why: 'Python has no `??` operator.' },
      { text: '`value and 10`', why: 'That returns 10 when `value` is truthy, which is the opposite.' },
    ],
    correct: 1,
    explanation: 'Truthiness-based defaults are a common source of "my zeros disappeared" bugs.',
  },
];

export default quiz;
