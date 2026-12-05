import type { QuizQuestion } from '../../types';

const quiz: QuizQuestion[] = [
  {
    id: 'p5c-1', kind: 'concept', reference: 'Understanding self',
    prompt: 'What is `c.increment(5)` translated into?',
    options: [
      { text: '`increment(5)`', why: 'The instance must be passed somehow.' },
      { text: '`Counter.increment(c, 5)`', why: 'Correct. The instance becomes `self`.' },
      { text: '`Counter.increment(5)`', why: '`self` would be missing.' },
      { text: '`c.increment(self, 5)`', why: 'You never pass `self` explicitly at the call.' },
    ],
    correct: 1,
    explanation: 'Accessing `c.increment` creates a bound method that remembers `c`.',
  },
  {
    id: 'p5c-2', kind: 'debugging', reference: 'Understanding self',
    prompt: 'Calling `r.header()` on `def header(): return self.title.upper()` raises what?',
    options: [
      { text: '`NameError: self`', why: 'The call fails before the body runs.' },
      { text: '`TypeError: header() takes 0 positional arguments but 1 was given`', why: 'Correct. The instance is passed automatically, but there is no parameter to receive it.' },
      { text: 'It works', why: '`self` must be declared.' },
      { text: '`AttributeError`', why: 'The error is about the argument count.' },
    ],
    correct: 1,
    explanation: 'Every instance method declares `self` as its first parameter.',
  },
  {
    id: 'p5c-3', kind: 'output', reference: 'The shared mutable class attribute bug',
    prompt: 'What does this print?',
    code: 'class Basket:\n    items = []\n    def add(self, x):\n        self.items.append(x)\n\nb1, b2 = Basket(), Basket()\nb1.add("apple")\nprint(b2.items)',
    options: [
      { text: '`[]`', why: 'The list is a class attribute, shared by all instances.' },
      { text: '`[\'apple\']`', why: 'Correct.' },
      { text: '`AttributeError`', why: 'The lookup finds the class attribute.' },
      { text: '`None`', why: '`items` is the shared list.' },
    ],
    correct: 1,
    explanation: 'Create mutable state in `__init__`: `self.items = []`.',
  },
  {
    id: 'p5c-4', kind: 'output', reference: 'Class attributes',
    prompt: 'After `a.framework = "sklearn"` (where `framework` was a class attribute), what is `Model.framework`?',
    options: [
      { text: '`"sklearn"`', why: 'Assignment through an instance creates an instance attribute.' },
      { text: 'Unchanged (the original class value)', why: 'Correct. `a` now shadows it.' },
      { text: '`None`', why: 'The class attribute still exists.' },
      { text: '`AttributeError`', why: 'Assignment to instances is allowed.' },
    ],
    correct: 1,
    explanation: 'To change shared state, assign through the class: `Model.framework = ...`.',
  },
  {
    id: 'p5c-5', kind: 'concept', reference: 'The __init__ method',
    prompt: 'Which statement about `__init__` is true?',
    options: [
      { text: 'It creates and returns the new object', why: '`__new__` creates it; `__init__` initialises it and returns `None`.' },
      { text: 'It initialises an object that already exists and must return `None`', why: 'Correct.' },
      { text: 'A class can define several overloads of it', why: 'A later `def` replaces an earlier one; use defaults or class methods.' },
      { text: 'It must be called explicitly after creating an object', why: 'Python calls it automatically.' },
    ],
    correct: 1,
    explanation: 'Offer alternative construction paths with `@classmethod` factories.',
  },
  {
    id: 'p5c-6', kind: 'scenario', reference: 'Class methods',
    prompt: 'You want to create `Customer` objects from CSV rows as well as from keyword arguments. What is the most Pythonic approach?',
    options: [
      { text: 'Two `__init__` methods', why: 'The second would replace the first.' },
      { text: 'A `@classmethod def from_csv_row(cls, row)` that returns `cls(...)`', why: 'Correct.' },
      { text: 'A global function that sets attributes on an empty object', why: 'That bypasses `__init__` and its validation.' },
      { text: 'A `@staticmethod` that hard-codes `Customer(...)`', why: 'It works, but subclasses would get the wrong type.' },
    ],
    correct: 1,
    explanation: 'Compare `pd.DataFrame.from_dict` and `datetime.fromisoformat`.',
  },
  {
    id: 'p5c-7', kind: 'concept', reference: 'Static methods',
    prompt: 'What does a `@staticmethod` receive automatically?',
    options: [
      { text: 'The instance', why: 'That is a regular method.' },
      { text: 'The class', why: 'That is a class method.' },
      { text: 'Nothing', why: 'Correct.' },
      { text: 'The module', why: 'No method receives the module.' },
    ],
    correct: 2,
    explanation: 'A module-level function is often an equally good choice.',
  },
  {
    id: 'p5c-8', kind: 'code-reading', reference: 'Properties',
    prompt: 'Why does `__init__` assign `self.price = price` rather than `self._price = price` in the `Product` example?',
    options: [
      { text: 'There is no difference', why: '`self.price` goes through the property setter.' },
      { text: 'So that the setter\'s validation also runs during construction', why: 'Correct.' },
      { text: 'Because `_price` is private and cannot be assigned', why: 'Underscore names can be assigned freely.' },
      { text: 'Properties require it', why: 'It is a design choice, not a requirement.' },
    ],
    correct: 1,
    explanation: 'Otherwise `Product("x", -5)` would bypass the check.',
  },
  {
    id: 'p5c-9', kind: 'output', reference: 'Properties',
    prompt: 'What happens on `p.price_with_vat = 1` when only a getter is defined?',
    options: [
      { text: 'It silently creates an instance attribute', why: 'Properties are data descriptors and take precedence over the instance.' },
      { text: '`AttributeError: property ... has no setter`', why: 'Correct.' },
      { text: 'The value is ignored', why: 'Python raises rather than ignoring.' },
      { text: 'The price is recalculated', why: 'There is no setter logic.' },
    ],
    correct: 1,
    explanation: 'A property with only a getter is read-only.',
  },
  {
    id: 'p5c-10', kind: 'comparison', reference: 'Properties',
    prompt: 'A C# developer writes `get_price()` and `set_price()` methods in Python. What is the idiomatic advice?',
    options: [
      { text: 'Keep them; Python requires accessors', why: 'It does not.' },
      { text: 'Use a plain attribute, and switch to `@property` only if logic is needed later; callers do not change', why: 'Correct.' },
      { text: 'Make every attribute private with `__`', why: 'Name mangling is not access control.' },
      { text: 'Use `__getattr__` for everything', why: 'Overkill and obscure.' },
    ],
    correct: 1,
    explanation: 'Properties keep attribute syntax while adding behaviour.',
  },
  {
    id: 'p5c-11', kind: 'output', reference: 'Encapsulation conventions',
    prompt: 'Inside `class Pipeline`, `self.__secret = "abc"` is set. Which access works from outside?',
    options: [
      { text: '`p.__secret`', why: 'The name was mangled.' },
      { text: '`p._Pipeline__secret`', why: 'Correct. Name mangling renames it; it does not hide it.' },
      { text: 'None: it is truly private', why: 'Python has no enforced privacy.' },
      { text: '`p.secret`', why: 'That is a different name.' },
    ],
    correct: 1,
    explanation: 'Use `_name` for internal details; `__name` only to avoid clashes in subclasses.',
  },
  {
    id: 'p5c-12', kind: 'concept', reference: 'Encapsulation conventions',
    prompt: 'In scikit-learn, what does the trailing underscore in `model.coef_` signal?',
    options: [
      { text: 'A private attribute', why: 'Private names use a leading underscore.' },
      { text: 'An attribute learned during `fit`', why: 'Correct.' },
      { text: 'A deprecated attribute', why: 'It has nothing to do with deprecation.' },
      { text: 'A class attribute', why: 'It is set on the instance by `fit`.' },
    ],
    correct: 1,
    explanation: 'Constructor parameters have no underscore; fitted state ends with `_`.',
  },
  {
    id: 'p5c-13', kind: 'scenario', reference: 'Real-world Data Science: a customer ledger built from two CSV files',
    prompt: 'You need total spend per customer for 5 million transactions. Is a `Customer` class with an `add_purchase` method the right tool?',
    options: [
      { text: 'Yes; objects always scale', why: 'Millions of Python method calls and objects are slow and memory-hungry.' },
      { text: 'No; use a vectorised Pandas `groupby` for bulk data, and objects for behaviour and structure', why: 'Correct.' },
      { text: 'Yes, but only with `@staticmethod`', why: 'The decorator does not affect the cost.' },
      { text: 'No; use global variables', why: 'Globals solve nothing here.' },
    ],
    correct: 1,
    explanation: 'Phase 7 covers `groupby`.',
  },
];

export default quiz;
