import type { QuizQuestion } from '../../types';

const quiz: QuizQuestion[] = [
  {
    id: 'p5i-1', kind: 'debugging', reference: '`super()` and `__init__`',
    prompt: 'A subclass defines `__init__(self, alpha)` and sets `self.alpha`, but `obj.name` (set in the parent\'s `__init__`) raises `AttributeError`. Why?',
    options: [
      { text: 'Subclasses cannot access parent attributes', why: 'They can, once the attributes are set.' },
      { text: 'The subclass `__init__` does not call `super().__init__(...)`, so the parent\'s initialisation never ran', why: 'Correct.' },
      { text: '`name` must be declared as a class attribute', why: 'Instance attributes are set in `__init__`.' },
      { text: 'Python only runs the parent `__init__` for abstract classes', why: 'Python never runs it automatically once you override `__init__`.' },
    ],
    correct: 1,
    explanation: 'In PyTorch, forgetting `super().__init__()` in an `nn.Module` subclass raises a similar error.',
  },
  {
    id: 'p5i-2', kind: 'output', reference: 'Method resolution order',
    prompt: 'With `class Child(Left, Right)` where both inherit from `Base`, what is the MRO?',
    options: [
      { text: 'Child, Left, Base, Right, Base, object', why: 'Each class appears once in the MRO.' },
      { text: 'Child, Left, Right, Base, object', why: 'Correct. C3 linearisation puts Base after both of its subclasses.' },
      { text: 'Child, Right, Left, Base, object', why: 'The declared order of the parents is preserved.' },
      { text: 'Child, Base, Left, Right, object', why: 'A class always comes before its parents.' },
    ],
    correct: 1,
    explanation: 'Inspect it with `Child.__mro__`.',
  },
  {
    id: 'p5i-3', kind: 'concept', reference: 'Method resolution order',
    prompt: 'In that diamond, what does `super().hello()` inside `Left.hello` call for a `Child` instance?',
    options: [
      { text: '`Base.hello`', why: '`super()` follows the MRO of the actual object, not the static parent.' },
      { text: '`Right.hello`', why: 'Correct. Right is next after Left in Child\'s MRO.' },
      { text: '`Child.hello`', why: 'That comes before Left in the MRO.' },
      { text: 'It raises `TypeError`', why: 'Cooperative `super()` works fine.' },
    ],
    correct: 1,
    explanation: '`super()` means "the next class in the MRO".',
  },
  {
    id: 'p5i-4', kind: 'concept', reference: 'Duck typing',
    prompt: 'Which statement describes duck typing?',
    options: [
      { text: 'Objects must inherit from a common base class to be used interchangeably', why: 'That is nominal typing.' },
      { text: 'An object is usable wherever it provides the required methods, whatever its type', why: 'Correct.' },
      { text: 'Types are checked at compile time', why: 'Python checks only when the method is called.' },
      { text: 'Objects are converted to the expected type automatically', why: 'There is no conversion.' },
    ],
    correct: 1,
    explanation: '`pd.read_csv` accepts any object with a `.read()` method, for example.',
  },
  {
    id: 'p5i-5', kind: 'output', reference: 'Abstract base classes',
    prompt: 'What happens when you call `Incomplete()`, where `Incomplete(Transformer)` implements `fit` but not the abstract `transform`?',
    options: [
      { text: 'An object is created, and calling `transform` raises later', why: 'ABCs fail at instantiation.' },
      { text: '`TypeError: Can\'t instantiate abstract class Incomplete...`', why: 'Correct.' },
      { text: '`NotImplementedError`', why: 'That is what a manual `raise NotImplementedError` approach gives, and only when the method is called.' },
      { text: 'It silently inherits an empty `transform`', why: 'Abstract methods must be overridden.' },
    ],
    correct: 1,
    explanation: 'ABCs give early, explicit errors for incomplete implementations.',
  },
  {
    id: 'p5i-6', kind: 'comparison', reference: 'Protocols: structural interfaces for type checkers',
    prompt: 'Which kind of type relationship does `typing.Protocol` describe?',
    options: [
      { text: 'Nominal, like C# interfaces', why: 'Classes do not have to declare that they implement it.' },
      { text: 'Structural, like TypeScript interfaces', why: 'Correct.' },
      { text: 'Run-time type enforcement', why: 'Protocols are mainly for static checkers.' },
      { text: 'Generic type parameters', why: 'That is `TypeVar` and `Generic`.' },
    ],
    correct: 1,
    explanation: 'Any class with matching methods satisfies the Protocol.',
  },
  {
    id: 'p5i-7', kind: 'debugging', reference: 'Dataclasses',
    prompt: 'Why does `@dataclass class T: tags: list = []` fail at class definition?',
    options: [
      { text: 'Lists are not allowed in dataclasses', why: 'They are allowed with `default_factory`.' },
      { text: 'A mutable default would be shared by all instances, so dataclasses refuse it; use `field(default_factory=list)`', why: 'Correct.' },
      { text: 'Annotations must use `List` from typing', why: '`list` is fine in modern Python.' },
      { text: 'Defaults must come first', why: 'Defaulted fields must come after non-defaulted ones, but that is not the issue here.' },
    ],
    correct: 1,
    explanation: 'This guards against the shared mutable default bug.',
  },
  {
    id: 'p5i-8', kind: 'concept', reference: 'Dataclass options',
    prompt: 'What does `@dataclass(frozen=True)` give you?',
    options: [
      { text: 'Faster attribute access', why: 'That is `slots=True`.' },
      { text: 'Immutable instances that are also hashable (usable as dict keys and set members)', why: 'Correct.' },
      { text: 'Type validation of the fields', why: 'Dataclasses never validate types.' },
      { text: 'Automatic sorting', why: 'That is `order=True`.' },
    ],
    correct: 1,
    explanation: 'Assigning to a field raises `FrozenInstanceError`.',
  },
  {
    id: 'p5i-9', kind: 'concept', reference: 'Special methods and dunder methods',
    prompt: 'Which method makes `len(obj)` work?',
    options: [
      { text: '`length()`', why: 'Python uses special method names.' },
      { text: '`__len__`', why: 'Correct.' },
      { text: '`__size__`', why: 'There is no such special method.' },
      { text: '`count()`', why: 'That is a list method with a different meaning.' },
    ],
    correct: 1,
    explanation: '`__getitem__` → `obj[i]`, `__iter__` → `for`, `__add__` → `+`, `__eq__` → `==`.',
  },
  {
    id: 'p5i-10', kind: 'concept', reference: '`__repr__` versus `__str__`',
    prompt: 'Which method is used when a list of your objects is printed: `print([obj1, obj2])`?',
    options: [
      { text: '`__str__` of each object', why: 'Containers show their items\' `repr`.' },
      { text: '`__repr__` of each object', why: 'Correct.' },
      { text: '`__format__`', why: 'That is used by f-string format specifications.' },
      { text: 'Neither: memory addresses are always shown', why: 'Only when `__repr__` is not defined.' },
    ],
    correct: 1,
    explanation: 'Always define `__repr__`; it appears in logs, debuggers and containers.',
  },
  {
    id: 'p5i-11', kind: 'output', reference: '`__eq__` and `__hash__`',
    prompt: 'A class defines `__eq__` but not `__hash__`. What does `{Point(1, 2)}` do?',
    options: [
      { text: 'Creates a set with one point', why: 'Defining `__eq__` removes the default hash.' },
      { text: 'Raises `TypeError: unhashable type: \'Point\'`', why: 'Correct.' },
      { text: 'Creates an empty set', why: 'An error is raised.' },
      { text: 'Uses identity hashing silently', why: 'Python sets `__hash__ = None` to prevent inconsistent behaviour.' },
    ],
    correct: 1,
    explanation: 'Define `__hash__` from the same fields, or use a frozen dataclass.',
  },
  {
    id: 'p5i-12', kind: 'code-reading', reference: 'Returning `NotImplemented`',
    prompt: 'Why should `__add__` return `NotImplemented` for an unsupported operand, instead of raising `TypeError`?',
    options: [
      { text: 'Returning is faster', why: 'Speed is not the reason.' },
      { text: 'It lets Python try the other operand\'s reflected method (`__radd__`) before giving up with a proper `TypeError`', why: 'Correct.' },
      { text: 'Raising is forbidden in dunder methods', why: 'Raising is allowed; it just blocks the fallback.' },
      { text: '`NotImplemented` is converted to 0', why: 'It is a special signal value, not a number.' },
    ],
    correct: 1,
    explanation: 'This is how `10 + my_series` can work.',
  },
  {
    id: 'p5i-13', kind: 'concept', reference: 'Composition',
    prompt: 'A `Pipeline` holds a list of steps and calls each one\'s `fit` and `transform`. What design is this?',
    options: [
      { text: 'Multiple inheritance', why: 'The pipeline does not inherit from its steps.' },
      { text: 'Composition: the pipeline has steps', why: 'Correct.' },
      { text: 'Monkey patching', why: 'Nothing is modified at run time.' },
      { text: 'A metaclass', why: 'No metaclass is involved.' },
    ],
    correct: 1,
    explanation: 'scikit-learn\'s `Pipeline` uses composition, so steps can be swapped freely.',
  },
  {
    id: 'p5i-14', kind: 'scenario', reference: 'Object-oriented design for Data Science',
    prompt: 'Why must a scaler be fitted on the training split only, and then applied to the test split?',
    options: [
      { text: 'It is faster', why: 'Speed is not the point.' },
      { text: 'Fitting on all the data leaks test-set information into training and makes the evaluation optimistic', why: 'Correct.' },
      { text: 'The test set might not be numeric', why: 'Both splits have the same columns.' },
      { text: 'scikit-learn refuses to fit twice', why: 'You can refit, but it would be wrong here.' },
    ],
    correct: 1,
    explanation: '`fit` learns parameters (`mean_`, `scale_`) from training data; `transform` applies them unchanged everywhere.',
  },
];

export default quiz;
