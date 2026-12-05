import type { QuizQuestion } from '../../types';

const quiz: QuizQuestion[] = [
  {
    id: 'p2d-1', kind: 'output', reference: 'Looking up keys',
    prompt: 'Given `stock = {"pears": 0}`, what does `stock.get("plums", 5)` return?',
    options: [
      { text: '`None`', why: 'A default was supplied.' },
      { text: '`5`', why: 'Correct. The key is missing, so the default is returned.' },
      { text: '`0`', why: 'That would be `stock.get("pears", 5)`.' },
      { text: '`KeyError`', why: '`get` never raises for a missing key.' },
    ],
    correct: 1,
    explanation: '`d[k]` raises `KeyError`; `d.get(k, default)` returns the default.',
  },
  {
    id: 'p2d-2', kind: 'syntax', reference: 'Sets',
    prompt: 'How do you create an empty set?',
    options: [
      { text: '`{}`', why: 'That is an empty dict.' },
      { text: '`set()`', why: 'Correct.' },
      { text: '`[]`', why: 'That is an empty list.' },
      { text: '`()`', why: 'That is an empty tuple.' },
    ],
    correct: 1,
    explanation: 'Braces with values (`{1, 2}`) make a set, but empty braces make a dict.',
  },
  {
    id: 'p2d-3', kind: 'debugging', reference: 'Keys must be hashable',
    prompt: 'Why does `{[1, 2]: "a"}` raise `TypeError: unhashable type: \'list\'`?',
    options: [
      { text: 'Dict keys must be strings', why: 'Any hashable type works: numbers, tuples, frozensets...' },
      { text: 'Lists are mutable, so their hash could change; keys must be hashable', why: 'Correct. Use the tuple `(1, 2)` instead.' },
      { text: 'Lists cannot be stored in dicts', why: 'They can be values, just not keys.' },
      { text: 'The dict is too small', why: 'Dicts resize automatically.' },
    ],
    correct: 1,
    explanation: 'A key whose hash changed after insertion could never be found again.',
  },
  {
    id: 'p2d-4', kind: 'output', reference: 'Set operations',
    prompt: 'With `a = {1, 2, 3}` and `b = {2, 3, 4}`, what is `a - b`?',
    options: [
      { text: '`{1}`', why: 'Correct. The elements in `a` that are not in `b`.' },
      { text: '`{4}`', why: 'That is `b - a`.' },
      { text: '`{1, 4}`', why: 'That is the symmetric difference `a ^ b`.' },
      { text: '`{-1, 0, -1}`', why: 'Set difference is not element-wise subtraction.' },
    ],
    correct: 0,
    explanation: '`|` union, `&` intersection, `-` difference, `^` symmetric difference.',
  },
  {
    id: 'p2d-5', kind: 'scenario', reference: 'Set operations',
    prompt: 'You have sets of customer IDs for January and February. Which expression gives January customers who did not return in February?',
    options: [
      { text: '`january & february`', why: 'That gives customers active in both months.' },
      { text: '`january - february`', why: 'Correct. These are the churned customers.' },
      { text: '`february - january`', why: 'That gives new customers in February.' },
      { text: '`january | february`', why: 'That gives everyone active in either month.' },
    ],
    correct: 1,
    explanation: 'Retention = `len(january & february) / len(january)`.',
  },
  {
    id: 'p2d-6', kind: 'output', reference: 'Keys must be hashable',
    prompt: 'What does this print?',
    code: 'd = {1: "a"}\nd[1.0] = "b"\nprint(len(d), d[1])',
    options: [
      { text: '`2 a`', why: '`1` and `1.0` are equal and hash equally, so they are the same key.' },
      { text: '`1 b`', why: 'Correct. The value is overwritten; the original key `1` is kept.' },
      { text: '`1 a`', why: 'The assignment replaced the value.' },
      { text: '`TypeError`', why: 'Floats are hashable.' },
    ],
    correct: 1,
    explanation: 'Keys are matched by hash and `==`. `True` would collide with `1` too.',
  },
  {
    id: 'p2d-7', kind: 'code-reading', reference: 'Grouping with `setdefault`',
    prompt: 'What does `groups.setdefault(key, []).append(value)` do?',
    options: [
      { text: 'Always replaces the list with a new empty one', why: 'It inserts the default only when the key is missing.' },
      { text: 'Returns the existing list for `key`, or inserts and returns a new empty list, then appends', why: 'Correct.' },
      { text: 'Raises `KeyError` for new keys', why: '`setdefault` exists to avoid that.' },
      { text: 'Appends `key` to the list', why: 'It appends `value`.' },
    ],
    correct: 1,
    explanation: 'This is the classic grouping idiom; `collections.defaultdict(list)` makes it shorter still.',
  },
  {
    id: 'p2d-8', kind: 'output', reference: 'Merging',
    prompt: 'What is `{"a": 1, "b": 2} | {"b": 3}`?',
    options: [
      { text: '`{"a": 1, "b": 2}`', why: 'On a conflict, the right-hand side wins.' },
      { text: '`{"a": 1, "b": 3}`', why: 'Correct.' },
      { text: '`{"a": 1, "b": 5}`', why: 'Values are not added together.' },
      { text: '`TypeError`', why: 'The `|` merge operator works on dicts since Python 3.9.' },
    ],
    correct: 1,
    explanation: 'Equivalent to `{**left, **right}` (like JavaScript\'s spread).',
  },
  {
    id: 'p2d-9', kind: 'concept', reference: 'Sets',
    prompt: 'Which is the idiomatic way to remove duplicates from a list while preserving first-seen order?',
    options: [
      { text: '`list(set(items))`', why: 'This removes duplicates but loses the order.' },
      { text: '`list(dict.fromkeys(items))`', why: 'Correct. Dicts keep insertion order and unique keys.' },
      { text: '`sorted(items)`', why: 'This sorts but keeps duplicates.' },
      { text: '`items.unique()`', why: 'Lists have no `unique` method (Pandas Series do).' },
    ],
    correct: 1,
    explanation: 'In Pandas: `series.drop_duplicates()` or `series.unique()`.',
  },
  {
    id: 'p2d-10', kind: 'debugging', reference: 'Iterating over a dict',
    prompt: 'Deleting keys inside `for k in d:` raises `RuntimeError: dictionary changed size during iteration`. What is the fix?',
    options: [
      { text: 'Iterate over a snapshot: `for k in list(d):`', why: 'Correct. Or build a new dict with a comprehension.' },
      { text: 'Use `while` instead of `for`', why: 'The underlying problem is the same.' },
      { text: 'Catch and ignore the RuntimeError', why: 'The deletion would not complete correctly.' },
      { text: 'Sort the dict first', why: 'Sorting is irrelevant.' },
    ],
    correct: 0,
    explanation: 'Common pattern: `d = {k: v for k, v in d.items() if keep(k, v)}`.',
  },
  {
    id: 'p2d-11', kind: 'scenario', reference: 'Intermediate: an index for fast joins',
    prompt: 'You need to attach customer details to 1 million orders. What is the efficient plain-Python approach?',
    options: [
      { text: 'For each order, loop over all customers to find a match', why: 'O(orders × customers): very slow.' },
      { text: 'Build `by_id = {c["id"]: c for c in customers}` once, then look up each order', why: 'Correct. O(1) per lookup, like a hash join.' },
      { text: 'Convert the customers to a string and search it', why: 'Slow and error-prone.' },
      { text: 'Sort both lists, then use `index()`', why: '`index()` is still a linear scan.' },
    ],
    correct: 1,
    explanation: 'Pandas `merge` performs this kind of hash join for you.',
  },
  {
    id: 'p2d-12', kind: 'output', reference: 'Nested dictionaries',
    prompt: 'With `order = {"customer": {"id": "C1"}}`, what does `order.get("customer", {}).get("address", {}).get("city", "?")` return?',
    options: [
      { text: '`KeyError`', why: 'Every step uses `get` with a default.' },
      { text: '`"?"`', why: 'Correct. "address" is missing, so `{}` is used, and then the final default.' },
      { text: '`None`', why: 'The final `get` has the default "?".' },
      { text: '`{}`', why: 'The chain continues to the last `get`.' },
    ],
    correct: 1,
    explanation: 'Chained `get` calls make access to optional nested JSON fields safe.',
  },
  {
    id: 'p2d-13', kind: 'comparison', reference: 'Comparisons with other languages',
    prompt: 'How does reading a missing key differ between a Python dict and a JavaScript `Map`?',
    options: [
      { text: 'Both return `undefined`/`None`', why: 'Python\'s `d[k]` raises.' },
      { text: 'Python `d[k]` raises `KeyError`; JavaScript `map.get(k)` returns `undefined`', why: 'Correct.' },
      { text: 'Both raise errors', why: 'JavaScript returns `undefined`.' },
      { text: 'Python returns `0`', why: 'Python never invents a value.' },
    ],
    correct: 1,
    explanation: 'Use `d.get(k)` when absence is expected.',
  },
];

export default quiz;
