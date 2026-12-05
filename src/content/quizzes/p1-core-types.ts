import type { QuizQuestion } from '../../types';

const quiz: QuizQuestion[] = [
  {
    id: 'p1t-1', kind: 'output', reference: 'Integers',
    prompt: 'What does `print(7 / 2, 7 // 2)` output?',
    options: [
      { text: '`3 3`', why: 'That is C#-style integer division for `/`. In Python, `/` always returns a float.' },
      { text: '`3.5 3`', why: 'Correct. `/` is true division; `//` is floor division.' },
      { text: '`3.5 3.5`', why: '`//` floors to a whole number.' },
      { text: '`3.5 4`', why: '`//` rounds down, not to the nearest.' },
    ],
    correct: 1,
    explanation: '`/` → float always. `//` → floor (toward −∞). `%` → remainder.',
  },
  {
    id: 'p1t-2', kind: 'output', reference: 'Integers',
    prompt: 'What is `-7 // 2` in Python?',
    options: [
      { text: '`-3`', why: 'That is truncation toward zero (C#, and `Math.trunc` in JS).' },
      { text: '`-4`', why: 'Correct. Floor division rounds toward negative infinity.' },
      { text: '`-3.5`', why: '`//` returns a whole number.' },
      { text: '`3`', why: 'The sign is preserved.' },
    ],
    correct: 1,
    explanation: 'Python floors: ⌊−3.5⌋ = −4. Correspondingly, `-7 % 2 == 1`, so that `(a // b) * b + a % b == a` always holds.',
  },
  {
    id: 'p1t-3', kind: 'concept', reference: 'Floating-point numbers',
    prompt: 'Why is `0.1 + 0.2 == 0.3` False?',
    options: [
      { text: 'A Python bug fixed in newer versions', why: 'Every language using IEEE-754 doubles behaves the same way.' },
      { text: '0.1 and 0.2 cannot be represented exactly in binary floating point, so the sum is slightly off', why: 'Correct.' },
      { text: '`==` compares object identity for floats', why: '`==` compares values; `is` compares identity.' },
      { text: 'The `+` operator converts to strings', why: 'It performs numeric addition.' },
    ],
    correct: 1,
    explanation: 'The sum is `0.30000000000000004`. Compare floats with `math.isclose(a, b)` or a tolerance.',
  },
  {
    id: 'p1t-4', kind: 'output', reference: 'Special float values: inf and nan',
    prompt: 'Given `x = float("nan")`, what is `x == x`?',
    options: [
      { text: '`True`', why: 'IEEE-754 defines NaN as unequal to everything, including itself.' },
      { text: '`False`', why: 'Correct. Use `math.isnan(x)` (or `pd.isna`) to detect NaN.' },
      { text: '`None`', why: 'Comparisons return booleans.' },
      { text: 'It raises `ValueError`', why: 'Comparing NaN is allowed. It just returns False.' },
    ],
    correct: 1,
    explanation: 'This is why `df[df["x"] == np.nan]` finds nothing. Use `df["x"].isna()`.',
  },
  {
    id: 'p1t-5', kind: 'output', reference: 'Boolean values',
    prompt: 'What does this print?',
    code: 'flags = [True, False, True, True]\nprint(sum(flags) / len(flags))',
    options: [
      { text: '`0.75`', why: 'Correct. `True` counts as 1, so the sum is 3 and 3/4 = 0.75.' },
      { text: '`3`', why: 'That is only the sum, before dividing.' },
      { text: '`TypeError`', why: '`bool` is a subclass of `int`, so `sum` works.' },
      { text: '`True`', why: 'The result is a float proportion.' },
    ],
    correct: 0,
    explanation: 'Summing booleans counts the Trues; their mean is a proportion (for example a conversion rate). Pandas: `(df.x > 0).mean()`.',
  },
  {
    id: 'p1t-6', kind: 'output', reference: 'Converting to bool',
    prompt: 'What is `bool("False")`?',
    options: [
      { text: '`False`', why: '`bool()` does not parse the text. Any non-empty string is truthy.' },
      { text: '`True`', why: 'Correct. Only the empty string `""` is falsy.' },
      { text: '`ValueError`', why: 'Every object can be converted to bool.' },
      { text: '`None`', why: '`bool()` always returns True or False.' },
    ],
    correct: 1,
    explanation: 'Parse text flags explicitly: `text.strip().lower() in {"true", "yes", "1"}`.',
  },
  {
    id: 'p1t-7', kind: 'debugging', reference: 'Type conversion',
    prompt: '`int("3.5")` raises `ValueError`. Which expression correctly produces the integer 3?',
    options: [
      { text: '`int("3")`', why: 'That avoids the problem by changing the input.' },
      { text: '`int(float("3.5"))`', why: 'Correct. Parse as float first, then truncate toward zero.' },
      { text: '`float(int("3.5"))`', why: 'The inner `int("3.5")` still raises.' },
      { text: '`int("3.5", 10)`', why: 'The base argument does not allow decimal points.' },
    ],
    correct: 1,
    explanation: '`int()` on a string accepts only whole-number text (whitespace allowed). `int()` on a float truncates toward zero. Use `round()` to round instead.',
  },
  {
    id: 'p1t-8', kind: 'syntax', reference: 'None and NoneType',
    prompt: 'What is the idiomatic test for a missing value stored as `None`?',
    options: [
      { text: '`if value == None:`', why: 'This works for most objects, but `==` can be overridden, and linters flag it.' },
      { text: '`if value is None:`', why: 'Correct. `None` is a singleton, so an identity check is exact.' },
      { text: '`if value === null:`', why: 'That is JavaScript.' },
      { text: '`if not value:`', why: 'That is also true for `0`, `""` and `[]`, which are not missing.' },
    ],
    correct: 1,
    explanation: 'Use `is None` / `is not None`. Do not use truthiness when 0 or "" are valid values.',
  },
  {
    id: 'p1t-9', kind: 'output', reference: 'Rounding',
    prompt: 'What does `print(round(2.5), round(3.5))` output?',
    options: [
      { text: '`3 4`', why: 'That is "round half up", which is not Python\'s rule.' },
      { text: '`2 4`', why: 'Correct. Banker\'s rounding rounds halves to the nearest even number.' },
      { text: '`2 3`', why: 'Halves go to the even neighbour: 2.5 → 2, 3.5 → 4.' },
      { text: '`2.0 4.0`', why: '`round(x)` without `ndigits` returns an int.' },
    ],
    correct: 1,
    explanation: 'Round-half-to-even avoids an upward bias when many values are rounded. Format for display instead: `f"{x:.0f}"` (which also rounds half to even).',
  },
  {
    id: 'p1t-10', kind: 'code-reading', reference: 'The type() function',
    prompt: 'Why is `isinstance(True, int)` True?',
    options: [
      { text: 'Because `bool` is a subclass of `int`', why: 'Correct. Be careful when filtering numeric values.' },
      { text: 'Because `isinstance` converts its argument', why: '`isinstance` never converts.' },
      { text: 'It is a known bug', why: 'It is by design.' },
      { text: 'Because `True` is stored as the string "1"', why: 'It is an int-like object with value 1.' },
    ],
    correct: 0,
    explanation: 'If you need "numbers but not booleans", check `type(x) is not bool` first.',
  },
  {
    id: 'p1t-11', kind: 'scenario', reference: 'Money: use integers or Decimal',
    prompt: 'You are building an invoicing feature that must total line items to the exact penny. What should you use?',
    options: [
      { text: '`float` with `round()` at the end', why: 'Accumulated float error can still produce off-by-one-penny totals.' },
      { text: 'Integer pence, or `decimal.Decimal` constructed from strings', why: 'Correct. Both are exact for decimal currency.' },
      { text: '`str` for all amounts', why: 'You cannot do arithmetic on strings.' },
      { text: 'NumPy `float32`', why: 'Even less precise than Python floats.' },
    ],
    correct: 1,
    explanation: 'Use `Decimal("0.10")`, not `Decimal(0.10)`, which copies the binary error. For analytics, floats are usually fine.',
  },
  {
    id: 'p1t-12', kind: 'comparison', reference: 'Comparisons with other languages',
    prompt: 'JavaScript\'s `parseInt("42px")` returns 42. What does Python\'s `int("42px")` do?',
    options: [
      { text: 'Returns 42', why: 'Python does not parse partial numbers.' },
      { text: 'Returns 0', why: 'Python never silently substitutes a value.' },
      { text: 'Raises `ValueError`', why: 'Correct. Python fails loudly on invalid input.' },
      { text: 'Returns `None`', why: 'Conversion either succeeds or raises.' },
    ],
    correct: 2,
    explanation: 'Clean the text first (for example `.removesuffix("px")`), or catch `ValueError` to handle bad values deliberately.',
  },
  {
    id: 'p1t-13', kind: 'concept', reference: 'Strings',
    prompt: 'Which statement about Python strings is true?',
    options: [
      { text: 'There is a separate `char` type for single characters', why: 'A single character is just a `str` of length 1.' },
      { text: 'Strings are immutable: methods return new strings', why: 'Correct. `s[0] = "X"` raises `TypeError`.' },
      { text: '`len("café")` returns the number of bytes, 5', why: '`len` counts characters (code points): 4.' },
      { text: 'Single-quoted strings cannot contain Unicode', why: 'Both quote styles are identical.' },
    ],
    correct: 1,
    explanation: '`s.upper()` returns a new string and leaves `s` unchanged. Rebind it if you want to keep the result: `s = s.upper()`.',
  },
];

export default quiz;
