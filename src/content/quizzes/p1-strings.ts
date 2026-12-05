import type { QuizQuestion } from '../../types';

const quiz: QuizQuestion[] = [
  {
    id: 'p1s-1', kind: 'output', reference: 'String slicing',
    prompt: 'Given `s = "data science"`, what is `s[0:4]`?',
    options: [
      { text: '`"data "`', why: 'The stop index 4 is excluded, so the space at index 4 is not included.' },
      { text: '`"data"`', why: 'Correct. Indexes 0, 1, 2 and 3.' },
      { text: '`"dat"`', why: 'That would be `s[0:3]`.' },
      { text: '`"d"`', why: 'That is `s[0]`.' },
    ],
    correct: 1,
    explanation: 'Slices include `start` and exclude `stop`; `len(s[a:b]) == b - a` for in-range bounds.',
  },
  {
    id: 'p1s-2', kind: 'output', reference: 'String slicing',
    prompt: 'What is `"Python"[::-1]`?',
    options: [
      { text: '`"nohtyP"`', why: 'Correct. A step of −1 walks backwards over the whole string.' },
      { text: '`"Python"`', why: 'The negative step reverses it.' },
      { text: '`"n"`', why: 'That would be `[-1]`.' },
      { text: '`IndexError`', why: 'Slices never raise IndexError.' },
    ],
    correct: 0,
    explanation: 'Reversing with `[::-1]` works on strings, lists and tuples.',
  },
  {
    id: 'p1s-3', kind: 'output', reference: 'String indexing',
    prompt: 'What happens with `"abc"[5]` versus `"abc"[1:5]`?',
    options: [
      { text: 'Both raise `IndexError`', why: 'Slices clip out-of-range bounds.' },
      { text: '`"abc"[5]` raises `IndexError`; `"abc"[1:5]` returns `"bc"`', why: 'Correct.' },
      { text: 'Both return `""`', why: 'Indexing out of range is an error.' },
      { text: '`"abc"[5]` returns `None`', why: 'Python does not return None or undefined like JavaScript.' },
    ],
    correct: 1,
    explanation: 'Indexing is strict; slicing is forgiving.',
  },
  {
    id: 'p1s-4', kind: 'debugging', reference: 'String methods',
    prompt: 'After running `name = "  Ada  "` and then `name.strip()`, `print(repr(name))` still shows spaces. Why?',
    options: [
      { text: '`strip` only removes tabs', why: 'It removes all leading and trailing whitespace.' },
      { text: 'Strings are immutable: `strip` returned a new string that was discarded', why: 'Correct. Write `name = name.strip()`.' },
      { text: '`repr` adds the spaces back', why: '`repr` shows the actual content.' },
      { text: 'You need `strip(" ")` with an argument', why: 'The default already strips spaces.' },
    ],
    correct: 1,
    explanation: 'Every string method returns a new value. Assign the result.',
  },
  {
    id: 'p1s-5', kind: 'syntax', reference: 'Splitting and joining',
    prompt: 'How do you combine `["a", "b", "c"]` into `"a-b-c"`?',
    options: [
      { text: '`["a", "b", "c"].join("-")`', why: 'Lists have no `join` method (that is JavaScript).' },
      { text: '`"-".join(["a", "b", "c"])`', why: 'Correct. `join` is a method of the separator string.' },
      { text: '`join("-", ["a", "b", "c"])`', why: 'There is no built-in `join` function.' },
      { text: '`"-" + ["a", "b", "c"]`', why: 'You cannot add a list to a string.' },
    ],
    correct: 1,
    explanation: 'Every item must be a string; use `"-".join(str(x) for x in items)` for numbers.',
  },
  {
    id: 'p1s-6', kind: 'output', reference: 'Format specifiers',
    prompt: 'What does `f"{1234567.891:,.2f}"` produce?',
    options: [
      { text: '`1234567.89`', why: 'The `,` adds thousands separators.' },
      { text: '`1,234,567.89`', why: 'Correct.' },
      { text: '`1,234,567.891`', why: '`.2f` rounds to 2 decimal places.' },
      { text: '`1.23e+06`', why: 'That would use the `e` type.' },
    ],
    correct: 1,
    explanation: 'Format spec: `,` = thousands separator, `.2` = precision, `f` = fixed-point.',
  },
  {
    id: 'p1s-7', kind: 'output', reference: 'Format specifiers',
    prompt: 'What does `f"{0.256:.1%}"` produce?',
    options: [
      { text: '`0.3%`', why: 'The `%` type multiplies by 100 first.' },
      { text: '`25.6%`', why: 'Correct.' },
      { text: '`26%`', why: '`.1` keeps one decimal place.' },
      { text: '`0.256%`', why: 'The value is multiplied by 100.' },
    ],
    correct: 1,
    explanation: 'Store proportions as 0–1 values and format them as percentages only for display.',
  },
  {
    id: 'p1s-8', kind: 'concept', reference: 'User input',
    prompt: 'The user types `42` at `x = input()`. What is `x + 1`?',
    options: [
      { text: '`43`', why: '`input()` returns a string.' },
      { text: '`"421"`', why: 'Python does not convert 1 to a string implicitly either.' },
      { text: '`TypeError`', why: 'Correct: `"42" + 1` mixes str and int. Use `int(x) + 1`.' },
      { text: '`None`', why: 'The expression raises an error.' },
    ],
    correct: 2,
    explanation: '`input()` always returns `str`. Convert explicitly and handle `ValueError` for invalid input.',
  },
  {
    id: 'p1s-9', kind: 'output', reference: 'Raw strings',
    prompt: 'Why does `print("C:\\new\\data")` print on two lines?',
    options: [
      { text: 'Windows paths always print on two lines', why: 'The problem is escape processing.' },
      { text: '`\\n` inside a normal string literal is a newline escape', why: 'Correct. Use `r"C:\\new\\data"`, forward slashes, or pathlib.' },
      { text: '`print` splits on backslashes', why: '`print` does not split strings.' },
      { text: 'The string is too long', why: 'Length is irrelevant.' },
    ],
    correct: 1,
    explanation: 'Raw strings (`r"..."`) disable escapes, which is essential for Windows paths and regular expressions.',
  },
  {
    id: 'p1s-10', kind: 'output', reference: 'Whitespace and characters at the edges',
    prompt: 'What is `"access.csv".strip(".csv")`?',
    options: [
      { text: '`"access"`', why: '`strip` removes any of the characters `.`, `c`, `s`, `v` from both ends, not the exact suffix.' },
      { text: '`"acce"`', why: 'Correct. Use `removesuffix(".csv")` to remove an exact suffix.' },
      { text: '`"access.csv"`', why: 'Characters from the set are removed from the end.' },
      { text: '`""`', why: 'The `a` at the start is not in the set, so stripping stops there on the left.' },
    ],
    correct: 1,
    explanation: '`strip(chars)` treats its argument as a set of characters. `removeprefix`/`removesuffix` (3.9+) remove exact text.',
  },
  {
    id: 'p1s-11', kind: 'output', reference: 'Splitting and joining',
    prompt: 'What is `"a  b".split(" ")` compared with `"a  b".split()`?',
    options: [
      { text: 'Both are `["a", "b"]`', why: 'Splitting on a single space keeps an empty string between the two spaces.' },
      { text: '`["a", "", "b"]` and `["a", "b"]`', why: 'Correct. `split()` with no argument splits on whitespace runs and drops empty strings.' },
      { text: '`["a", "b"]` and `["a", "", "b"]`', why: 'Reversed.' },
      { text: 'Both raise errors', why: 'Both are valid.' },
    ],
    correct: 1,
    explanation: 'Use `split()` with no argument to tokenise messy whitespace.',
  },
  {
    id: 'p1s-12', kind: 'scenario', reference: 'Real-world Data Science: standardising messy product data',
    prompt: 'A column contains `" London"`, `"london "` and `"LONDON"`. What is the best single cleaning expression to make them identical?',
    options: [
      { text: '`city.upper()`', why: 'This leaves the surrounding spaces.' },
      { text: '`city.strip().title()`', why: 'Correct. It gives `"London"` for all three.' },
      { text: '`city.replace(" ", "")`', why: 'This also deletes internal spaces ("New York" → "NewYork") and leaves the case differences.' },
      { text: '`city[1:]`', why: 'That only works for one variant.' },
    ],
    correct: 1,
    explanation: 'In Pandas: `df["city"].str.strip().str.title()`.',
  },
  {
    id: 'p1s-13', kind: 'concept', reference: 'Common mistakes',
    prompt: 'What is the efficient way to build one large string from 100,000 pieces?',
    options: [
      { text: 'Repeated `result += piece` in a loop', why: 'Each `+=` may copy the growing string: quadratic in the worst case.' },
      { text: 'Collect the pieces in a list and call `"".join(pieces)` once', why: 'Correct. Linear time.' },
      { text: '`str(pieces)`', why: 'That produces the list\'s repr, with brackets and quotes.' },
      { text: '`sum(pieces)`', why: '`sum` refuses strings and suggests `"".join` instead.' },
    ],
    correct: 1,
    explanation: 'The same pattern (collect, then combine once) applies to DataFrames: collect pieces, then call `pd.concat` once.',
  },
];

export default quiz;
