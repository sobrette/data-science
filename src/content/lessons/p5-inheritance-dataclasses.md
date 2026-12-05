## What, why and how

**What.** This chapter completes Python's object model:

- **Inheritance and `super()`**
- **Multiple inheritance** and the **method resolution order (MRO)**
- **Polymorphism and duck typing**
- **Abstract base classes** and **Protocols**
- **Dataclasses**
- **Special ("dunder") methods**, which let your objects work with `len()`, `==`, `+`, `for`, `print` and `sorted`
- **Composition**
- **Object-oriented design for Data Science**: the `fit`/`transform`/`predict` interface used by scikit-learn

**Why.** These features explain why Data Science libraries feel the way they do:

- `len(df)`, `df["col"]`, `df1 + df2` and `for x in series` work because of dunder methods.
- Every scikit-learn model is interchangeable because they share one interface (polymorphism).
- `Pipeline([("scale", StandardScaler()), ("model", LogisticRegression())])` is composition.
- PyTorch models are subclasses of `nn.Module` that call `super().__init__()`.

Dataclasses remove most of the boilerplate from configuration and record types.

**How.** Inheritance first, then Python's dynamic alternatives to interfaces (duck typing and Protocols), then dataclasses and dunder methods, and finally all of it combined into a small scikit-learn-style library.

## Inheritance

A **subclass** inherits the attributes and methods of its **base class** (also called the parent or superclass), and can add new ones or **override** existing ones:

```python
class Model:
    def __init__(self, name):
        self.name = name
        self.is_fitted = False

    def fit(self, xs, ys):
        self.is_fitted = True
        return self

    def describe(self):
        return f"{type(self).__name__}({self.name!r}, fitted={self.is_fitted})"

class MeanModel(Model):                       # MeanModel inherits from Model
    def fit(self, xs, ys):                    # override
        self.mean_ = sum(ys) / len(ys)
        return super().fit(xs, ys)            # reuse the parent's logic

    def predict(self, xs):                    # new method
        return [self.mean_ for _ in xs]

m = MeanModel("baseline").fit([1, 2, 3], [10, 20, 60])
print(m.describe())
print(m.predict([4, 5]))
print(isinstance(m, Model), issubclass(MeanModel, Model))
```

```output
MeanModel('baseline', fitted=True)
[30.0, 30.0]
True True
```

`describe` was inherited unchanged, but `type(self).__name__` reports the actual class. The parent's code works with whatever kind of object it receives.

### `super()` and `__init__`

When a subclass defines its own `__init__`, the parent's `__init__` is **not** called automatically. Call it explicitly with `super().__init__(...)`:

```python
class Model:
    def __init__(self, name):
        self.name = name

class Regularised(Model):
    def __init__(self, name, alpha=1.0):
        super().__init__(name)          # initialise the parent part
        self.alpha = alpha

class Broken(Model):
    def __init__(self, alpha=1.0):
        self.alpha = alpha              # forgot super().__init__

print(vars(Regularised("ridge", 0.5)))
try:
    print(Broken().name)
except AttributeError as e:
    print("AttributeError:", e)
```

```output
{'name': 'ridge', 'alpha': 0.5}
AttributeError: 'Broken' object has no attribute 'name'
```

> [!COMPARE]
> C# chains constructors with `: base(name)`, and the compiler forces a call when no parameterless constructor exists. TypeScript requires `super(...)` before you can use `this`. Python enforces nothing. Forgetting `super().__init__()` is a common bug, and in PyTorch it causes `AttributeError: cannot assign module before Module.__init__() call`.

## Multiple inheritance

Python allows a class to inherit from several base classes. The most common use is **mixins**: small classes that add one capability and are combined with a main base class:

```python
import json

class JsonMixin:
    def to_json(self):
        return json.dumps(vars(self), sort_keys=True)

class ReprMixin:
    def __repr__(self):
        fields = ", ".join(f"{k}={v!r}" for k, v in vars(self).items())
        return f"{type(self).__name__}({fields})"

class Config(JsonMixin, ReprMixin):
    def __init__(self, lr, epochs):
        self.lr = lr
        self.epochs = epochs

c = Config(0.01, 20)
print(c)
print(c.to_json())
```

```output
Config(lr=0.01, epochs=20)
{"epochs": 20, "lr": 0.01}
```

## Method resolution order

When several base classes define the same method, Python searches the classes in the **method resolution order** (MRO). The MRO is computed with the C3 linearisation algorithm and can be inspected with `Class.__mro__`. In short, a class always comes before its parents, and parents keep the order in which they are listed.

```python
class Base:
    def hello(self):
        return "Base"

class Left(Base):
    def hello(self):
        return "Left -> " + super().hello()

class Right(Base):
    def hello(self):
        return "Right -> " + super().hello()

class Child(Left, Right):
    def hello(self):
        return "Child -> " + super().hello()

print([c.__name__ for c in Child.__mro__])
print(Child().hello())
```

```output
['Child', 'Left', 'Right', 'Base', 'object']
Child -> Left -> Right -> Base
```

Note that `super()` in `Left` called **`Right`**, not `Base`. `super()` means "the next class in the MRO of the actual object", not "my parent". This *cooperative* behaviour lets each class in a diamond run exactly once, but it is why multiple inheritance needs care. Prefer mixins with distinct method names, and use composition (below) when in doubt.

> [!COMPARE]
> C# and Java allow only single inheritance of classes, plus multiple interfaces. TypeScript has single inheritance with mixin functions. Python's multiple inheritance is more powerful and easier to misuse.

## Polymorphism

**Polymorphism** means code written against a common interface works with any object that implements it. Here, `evaluate` does not care which model it receives:

```python
class MeanModel:
    def fit(self, ys):
        self.value_ = sum(ys) / len(ys)
        return self
    def predict(self, n):
        return [self.value_] * n

class MedianModel:
    def fit(self, ys):
        s = sorted(ys)
        mid = len(s) // 2
        self.value_ = s[mid] if len(s) % 2 else (s[mid - 1] + s[mid]) / 2
        return self
    def predict(self, n):
        return [self.value_] * n

def evaluate(model, train, test):
    preds = model.fit(train).predict(len(test))
    mae = sum(abs(p - t) for p, t in zip(preds, test)) / len(test)
    return f"{type(model).__name__:<12} MAE={mae:.2f}"

train = [10, 12, 11, 13, 95]           # one outlier
test = [11, 12, 10]
for model in (MeanModel(), MedianModel()):
    print(evaluate(model, train, test))
```

```output
MeanModel    MAE=17.20
MedianModel  MAE=1.00
```

Note that the two classes share **no base class**. That is the next topic.

## Duck typing

"If it walks like a duck and quacks like a duck, it is a duck." Python does not check an object's **type** before calling a method; it just calls the method. Any object with `fit` and `predict` works with `evaluate`. Interfaces are implicit:

```python
class Sized:
    def __len__(self):
        return 3

def describe(obj):
    return f"{type(obj).__name__} of length {len(obj)}"

for obj in ([1, 2], "hello", {"a": 1}, range(10), Sized()):
    print(describe(obj))
```

```output
list of length 2
str of length 5
dict of length 1
range of length 10
Sized of length 3
```

This is why so many functions in the Python ecosystem accept "anything list-like" or "any file-like object": `pd.read_csv` accepts a path **or** any object with a `.read()` method, such as an open file, an `io.StringIO` or an HTTP response.

> [!COMPARE]
> Duck typing is like TypeScript's **structural typing**, except that it is checked at run time when the method is called, not at compile time. C# is **nominal**: a class must declare `: IModel` to be accepted as one. Python offers both styles: ABCs are nominal, and Protocols are structural.

## Abstract base classes

An **abstract base class** (ABC) defines an interface explicitly and refuses to be instantiated until all its abstract methods are implemented. Use one when you want subclasses to be forced to implement certain methods, failing early with a clear error:

```python
from abc import ABC, abstractmethod

class Transformer(ABC):
    @abstractmethod
    def fit(self, data): ...

    @abstractmethod
    def transform(self, data): ...

    def fit_transform(self, data):              # concrete method built on the abstract ones
        return self.fit(data).transform(data)

class Doubler(Transformer):
    def fit(self, data):
        return self
    def transform(self, data):
        return [x * 2 for x in data]

class Incomplete(Transformer):
    def fit(self, data):
        return self

print(Doubler().fit_transform([1, 2, 3]))
for cls in (Transformer, Incomplete):
    try:
        cls()
    except TypeError as e:
        print("TypeError:", e)
```

```output
[2, 4, 6]
TypeError: Can't instantiate abstract class Transformer without an implementation for abstract methods 'fit', 'transform'
TypeError: Can't instantiate abstract class Incomplete without an implementation for abstract method 'transform'
```

The standard library defines many ABCs in `collections.abc` (`Iterable`, `Sequence`, `Mapping`, `Callable`). Use them with `isinstance` to check for capabilities:

```python
from collections.abc import Iterable, Mapping, Sequence

for obj in ([1], (1,), "s", {"k": 1}, {1}, 5):
    print(f"{obj!r:<10} iterable={isinstance(obj, Iterable)!s:<5} sequence={isinstance(obj, Sequence)!s:<5} mapping={isinstance(obj, Mapping)}")
```

```output
[1]        iterable=True  sequence=True  mapping=False
(1,)       iterable=True  sequence=True  mapping=False
's'        iterable=True  sequence=True  mapping=False
{'k': 1}   iterable=True  sequence=False mapping=True
{1}        iterable=True  sequence=False mapping=False
5          iterable=False sequence=False mapping=False
```

### Protocols: structural interfaces for type checkers

`typing.Protocol` (Python 3.8+) describes an interface **structurally**: any class with matching methods satisfies it, without inheriting from it. This is exactly TypeScript's model, and it is how you type-hint duck typing:

```python
from typing import Protocol, runtime_checkable

@runtime_checkable
class Predictor(Protocol):
    def fit(self, ys: list[float]) -> "Predictor": ...
    def predict(self, n: int) -> list[float]: ...

class LastValue:                       # does NOT inherit from Predictor
    def fit(self, ys):
        self.last_ = ys[-1]
        return self
    def predict(self, n):
        return [self.last_] * n

def forecast(model: Predictor, history: list[float], horizon: int) -> list[float]:
    return model.fit(history).predict(horizon)

print(forecast(LastValue(), [3.0, 4.0, 5.5], 2))
print(isinstance(LastValue(), Predictor), isinstance("text", Predictor))
```

```output
[5.5, 5.5]
True False
```

A type checker (mypy, pyright) verifies that `LastValue` matches `Predictor` wherever one is passed. `@runtime_checkable` additionally allows `isinstance` checks, but those only test that the method **names** exist, not their signatures.

| | ABC | Protocol |
| --- | --- | --- |
| Subclasses must inherit | yes (nominal) | no (structural) |
| Enforced when instantiating | yes, abstract methods are required | no |
| Checked by type checkers | yes | yes |
| Best for | frameworks you own, with shared base logic | describing what your function needs from third-party objects |

## Dataclasses

Many classes are mostly data: a record, a configuration, a result. Writing `__init__`, `__repr__` and `__eq__` by hand for them is tedious. The `@dataclass` decorator generates these methods from **annotated class attributes**:

```python
from dataclasses import dataclass, field, asdict, replace

@dataclass
class Transaction:
    transaction_id: str
    amount: float
    category: str = "Unknown"
    tags: list[str] = field(default_factory=list)      # safe mutable default

t1 = Transaction("T1", 12.5, "Books")
t2 = Transaction("T1", 12.5, "Books")
print(t1)
print(t1 == t2, t1 is t2)
print(asdict(t1))
print(replace(t1, amount=99.0))
t1.tags.append("gift")
print(t1.tags, Transaction("T3", 1.0).tags)
```

```output
Transaction(transaction_id='T1', amount=12.5, category='Books', tags=[])
True False
{'transaction_id': 'T1', 'amount': 12.5, 'category': 'Books', 'tags': []}
Transaction(transaction_id='T1', amount=99.0, category='Books', tags=[])
['gift'] []
```

What `@dataclass` generated:

- `__init__` with the fields as parameters, in order, with defaults
- a readable `__repr__`
- `__eq__`, which compares field by field (value equality, like C# `record` types)

Mutable defaults must use `field(default_factory=list)`. Writing `tags: list = []` raises `ValueError` at class definition, which protects you from the shared mutable default bug.

### Dataclass options

```python
from dataclasses import dataclass, field

@dataclass(frozen=True, order=True)
class Version:
    major: int
    minor: int
    patch: int = 0

v = Version(2, 1)
print(sorted([Version(1, 9, 3), v, Version(2, 0, 5)]))
print({v: "current"}[Version(2, 1, 0)])          # frozen -> hashable -> usable as a dict key
try:
    v.major = 3
except Exception as e:
    print(type(e).__name__ + ":", e)

@dataclass
class Split:
    test_size: float = 0.2
    seed: int = 42

    def __post_init__(self):                     # validation after the generated __init__
        if not 0 < self.test_size < 1:
            raise ValueError(f"test_size must be in (0, 1), got {self.test_size}")

print(Split())
try:
    Split(test_size=2)
except ValueError as e:
    print("ValueError:", e)
```

```output
[Version(major=1, minor=9, patch=3), Version(major=2, minor=0, patch=5), Version(major=2, minor=1, patch=0)]
current
FrozenInstanceError: cannot assign to field 'major'
Split(test_size=0.2, seed=42)
ValueError: test_size must be in (0, 1), got 2
```

| Option | Effect |
| --- | --- |
| `frozen=True` | instances are immutable (and hashable) |
| `order=True` | generates `<`, `<=`, `>`, `>=`, comparing fields as tuples in order |
| `slots=True` (3.10+) | uses `__slots__`: less memory, no accidental new attributes |
| `kw_only=True` (3.10+) | all fields must be passed by keyword |
| `__post_init__` | a hook for validation or derived fields |

> [!COMPARE]
> A frozen dataclass is close to a C# `record`, or a TypeScript `readonly` interface plus a constructor. Dataclasses do **not** validate types at run time: `Transaction("T1", "not a number")` is accepted. Use `__post_init__`, or a library such as **Pydantic** (common in APIs and configuration) when you need validation from type hints.

## Special methods and dunder methods

Python's syntax and built-in functions are implemented by calling **special methods** on objects. Their names start and end with double underscores, hence "dunder methods". Defining them lets your objects work with Python's operators and built-ins:

| You write | Python calls |
| --- | --- |
| `repr(x)`, the REPL display | `x.__repr__()` |
| `str(x)`, `print(x)`, f-strings | `x.__str__()` (falls back to `__repr__`) |
| `x == y` | `x.__eq__(y)` |
| `x < y` | `x.__lt__(y)` |
| `hash(x)`, dict keys, set members | `x.__hash__()` |
| `len(x)` | `x.__len__()` |
| `x[i]` | `x.__getitem__(i)` |
| `for v in x` | `x.__iter__()` (or `__getitem__` with indices 0, 1, 2, …) |
| `v in x` | `x.__contains__(v)` |
| `x + y` | `x.__add__(y)`, or `y.__radd__(x)` if that returns `NotImplemented` |
| `x(…)` | `x.__call__(…)` |
| `with x:` | `x.__enter__()` / `x.__exit__(…)` |
| `bool(x)`, `if x:` | `x.__bool__()` (falls back to `__len__`) |

```python
class Series:
    """A tiny labelled 1-D container: a toy pandas.Series."""

    def __init__(self, values, name=None):
        self.values = list(values)
        self.name = name

    def __repr__(self):
        return f"Series({self.values!r}, name={self.name!r})"

    def __str__(self):
        return f"{self.name}: " + ", ".join(f"{v:g}" for v in self.values)

    def __len__(self):
        return len(self.values)

    def __getitem__(self, i):
        result = self.values[i]
        return Series(result, self.name) if isinstance(i, slice) else result

    def __iter__(self):
        return iter(self.values)

    def __eq__(self, other):
        if not isinstance(other, Series):
            return NotImplemented
        return self.values == other.values

    def __add__(self, other):                   # element-wise, or with a scalar
        if isinstance(other, Series):
            return Series([a + b for a, b in zip(self.values, other.values, strict=True)], self.name)
        if isinstance(other, (int, float)):
            return Series([a + other for a in self.values], self.name)
        return NotImplemented

    __radd__ = __add__                          # so 10 + s works too

    def mean(self):
        return sum(self.values) / len(self)

s = Series([1, 2, 3.5], name="x")
print(repr(s))
print(s)
print(len(s), s[0], s[1:], list(s), 2 in s)
print(s + 10, "|", 10 + s, "|", s + s)
print(s == Series([1, 2, 3.5]), s.mean())
print(sorted(s, reverse=True), sum(s), max(s))
```

```output
Series([1, 2, 3.5], name='x')
x: 1, 2, 3.5
3 1 x: 2, 3.5 [1, 2, 3.5] True
x: 11, 12, 13.5 | x: 11, 12, 13.5 | x: 2, 4, 7
True 2.1666666666666665
[3.5, 2, 1] 6.5 3.5
```

`print` calls `str()` on each argument, so the slice `s[1:]` (a new `Series`) appears in its `__str__` form, while `repr(s)` gives the developer form. Because `Series` implements `__iter__`, built-ins such as `sorted`, `sum`, `max`, `list` and `in` work without any further code. This is how NumPy arrays and Pandas objects integrate with the language: `df["col"]` is `__getitem__`, `len(df)` is `__len__`, and `a + b` on arrays is `__add__`.

### `__repr__` versus `__str__`

- `__repr__` is for **developers**: unambiguous, ideally valid Python that recreates the object. It is used by the REPL, debuggers, logs and containers (a list of objects shows each item's `repr`).
- `__str__` is for **end users**: readable. It is used by `print` and `str()`.

Always define `__repr__`. Define `__str__` only if you need a different user-facing form. The default `<__main__.Series object at 0x7f...>` is useless in logs.

### `__eq__` and `__hash__`

If you define `__eq__`, Python sets `__hash__` to `None`, making instances **unhashable**. Equal objects must have equal hashes, and the default identity-based hash would break that rule. If your objects are immutable and you want them as dict keys or set members, define `__hash__` from the same fields. A frozen dataclass does this for you.

```python
class Point:
    def __init__(self, x, y):
        self.x, self.y = x, y
    def __eq__(self, other):
        return isinstance(other, Point) and (self.x, self.y) == (other.x, other.y)

try:
    {Point(1, 2)}
except TypeError as e:
    print("TypeError:", e)
```

```output
TypeError: unhashable type: 'Point'
```

### Returning `NotImplemented`

When a binary dunder method such as `__add__` or `__eq__` cannot handle the other operand, it should **return** (not raise) the special value `NotImplemented`. Python then tries the reflected method on the other operand (`__radd__`), and raises a proper `TypeError` if that fails too. This is how `10 + s` worked above.

## Composition

**Composition** means building objects out of other objects ("has a") instead of inheriting from them ("is a"). It is usually more flexible than inheritance: parts can be swapped at run time, there are no fragile parent–child couplings, and there is no MRO puzzle.

```python
class Pipeline:
    """Runs a sequence of (name, step) pairs; each step has fit and transform."""

    def __init__(self, steps):
        self.steps = steps                      # HAS steps, rather than IS a step

    def fit_transform(self, data):
        for name, step in self.steps:
            data = step.fit(data).transform(data)
        return data

class Drop:
    def __init__(self, value):
        self.value = value
    def fit(self, data):
        return self
    def transform(self, data):
        return [x for x in data if x != self.value]

class Scale:
    def fit(self, data):
        self.max_ = max(data)
        return self
    def transform(self, data):
        return [round(x / self.max_, 3) for x in data]

p = Pipeline([("drop_missing", Drop(None)), ("scale", Scale())])
print(p.fit_transform([4, None, 2, 8]))
```

```output
[0.5, 0.25, 1.0]
```

> [!TIP]
> "Favour composition over inheritance" applies doubly in Python, because duck typing means components do not even need a common base class. Use inheritance for genuine "is-a" relationships and framework hooks (subclassing `nn.Module`, `Exception` or an ABC you own). Use composition for assembling behaviour.

## Object-oriented design for Data Science

scikit-learn's API is a small set of conventions that every estimator follows. Learn it, because you will use it daily and should follow it when you write your own components:

| Convention | Meaning |
| --- | --- |
| `__init__` only **stores** hyperparameters, unchanged | no validation, no data, no work: `StandardScaler(with_mean=True)` |
| `fit(X, y=None)` learns from data and **returns `self`** | enables `model.fit(X, y).predict(X_test)` |
| learned state ends with **`_`** | `mean_`, `coef_`, `classes_`: exists only after `fit` |
| `transform(X)` applies learned parameters | transformers (scalers, encoders, imputers) |
| `predict(X)` / `predict_proba(X)` | estimators (models) |
| `fit_transform(X)` | convenience; may be optimised |
| `get_params()` / `set_params()` | inspect and tune hyperparameters (used by grid search) |

The fit/transform separation is not bureaucracy: it is what prevents **data leakage**. Parameters such as the mean, scale or category list are learned from the **training** data only and then applied unchanged to validation, test and production data. If you scale the full dataset before splitting it, test-set information leaks into training, and your evaluation becomes optimistic.

## Examples

### Basic: a dataclass for experiment results

```python
from dataclasses import dataclass, field

@dataclass(order=True)
class Result:
    score: float
    model: str = field(compare=False)
    params: dict = field(default_factory=dict, compare=False)

results = [
    Result(0.81, "logistic", {"C": 1.0}),
    Result(0.86, "gbm", {"depth": 3}),
    Result(0.84, "random_forest", {"trees": 200}),
]
best = max(results)
print(best)
print([r.model for r in sorted(results, reverse=True)])
```

```output
Result(score=0.86, model='gbm', params={'depth': 3})
['gbm', 'random_forest', 'logistic']
```

`field(compare=False)` excludes `model` and `params` from the generated comparisons, so `order=True` compares on `score` alone and `max` returns the best result.

### Intermediate: a polymorphic family of imputers

An abstract base class defines the interface and the shared `fit_transform`. Each subclass implements only its own strategy, and the calling code treats them all the same:

```python
import csv
import statistics
from abc import ABC, abstractmethod

class Imputer(ABC):
    """Fill None values with a statistic learned from the training data."""

    def fit(self, values):
        observed = [v for v in values if v is not None]
        if not observed:
            raise ValueError("cannot fit on data with no observed values")
        self.fill_value_ = self._statistic(observed)
        return self

    def transform(self, values):
        if not hasattr(self, "fill_value_"):
            raise RuntimeError(f"{type(self).__name__} is not fitted; call fit() first")
        return [self.fill_value_ if v is None else v for v in values]

    def fit_transform(self, values):
        return self.fit(values).transform(values)

    @abstractmethod
    def _statistic(self, observed): ...

    def __repr__(self):
        fitted = f"fill_value_={self.fill_value_:.2f}" if hasattr(self, "fill_value_") else "unfitted"
        return f"{type(self).__name__}({fitted})"

class MeanImputer(Imputer):
    def _statistic(self, observed):
        return statistics.mean(observed)

class MedianImputer(Imputer):
    def _statistic(self, observed):
        return statistics.median(observed)

class ConstantImputer(Imputer):
    def __init__(self, value=0.0):
        self.value = value
    def _statistic(self, observed):
        return self.value

with open("transactions.csv", newline="", encoding="utf-8") as f:
    amounts = [float(r["amount"]) if r["amount"] else None for r in csv.DictReader(f)]

missing_at = [i for i, v in enumerate(amounts) if v is None]
print("missing positions:", missing_at)
for imputer in (MeanImputer(), MedianImputer(), ConstantImputer(0.0)):
    filled = imputer.fit_transform(amounts)
    print(f"{imputer!r:<38} total after filling = {sum(filled):,.2f}")

try:
    MedianImputer().transform(amounts)
except RuntimeError as e:
    print("RuntimeError:", e)
```

```output
missing positions: [36, 73, 110, 148, 185]
MeanImputer(fill_value_=92.19)         total after filling = 18,529.96
MedianImputer(fill_value_=64.15)       total after filling = 18,389.77
ConstantImputer(fill_value_=0.00)      total after filling = 18,069.02
RuntimeError: MedianImputer is not fitted; call fit() first
```

The loop never checks which imputer it holds: that is polymorphism. The base class implements the protocol once, including the "not fitted" check, and the subclasses differ only in `_statistic`. (Its leading underscore marks it as internal: callers use `fit` and `transform`.) Filling with the mean or the median gives noticeably different totals, because the amounts are right-skewed. The choice of imputation strategy is an analytical decision, not a technicality.

### Real-world Data Science: a scikit-learn-style scaler and model on the housing data

This example builds two components that follow the scikit-learn conventions exactly: a `StandardScaler` and a one-feature `LinearRegression`. It then uses them correctly: split first, fit on the training data only, and evaluate on the test data. (Phases 6 and 15 replace these with NumPy and the real scikit-learn.)

```python
import csv
import statistics

class StandardScaler:
    def __init__(self, with_mean=True):
        self.with_mean = with_mean               # hyperparameters only

    def fit(self, xs):
        self.mean_ = statistics.fmean(xs) if self.with_mean else 0.0
        self.scale_ = statistics.pstdev(xs)
        return self

    def transform(self, xs):
        return [(x - self.mean_) / self.scale_ for x in xs]

    def get_params(self):
        return {"with_mean": self.with_mean}

class LinearRegression:
    def fit(self, xs, ys):
        mx, my = statistics.fmean(xs), statistics.fmean(ys)
        sxy = sum((x - mx) * (y - my) for x, y in zip(xs, ys))
        sxx = sum((x - mx) ** 2 for x in xs)
        self.coef_ = sxy / sxx
        self.intercept_ = my - self.coef_ * mx
        return self

    def predict(self, xs):
        return [self.intercept_ + self.coef_ * x for x in xs]

with open("houses.csv", newline="", encoding="utf-8") as f:
    rows = list(csv.DictReader(f))
area = [float(r["area_sqm"]) for r in rows]
price = [float(r["price_k"]) for r in rows]

cut = int(len(rows) * 0.8)                       # rows are in no particular order
X_train, X_test = area[:cut], area[cut:]
y_train, y_test = price[:cut], price[cut:]

scaler = StandardScaler().fit(X_train)           # learn mean and scale from TRAIN only
model = LinearRegression().fit(scaler.transform(X_train), y_train)
preds = model.predict(scaler.transform(X_test))  # apply the SAME parameters to test

mae = statistics.fmean(abs(p - y) for p, y in zip(preds, y_test))
baseline = statistics.fmean(abs(statistics.fmean(y_train) - y) for y in y_test)
print(f"n_train={len(X_train)}, n_test={len(X_test)}")
print(f"scaler: mean_={scaler.mean_:.1f} sqm, scale_={scaler.scale_:.1f} sqm, params={scaler.get_params()}")
print(f"model: price_k = {model.intercept_:.1f} + {model.coef_:.1f} * z(area)")
print(f"test MAE = {mae:.1f}k  (predicting the training mean: {baseline:.1f}k)")
print(f"=> +1 sqm adds about {model.coef_ / scaler.scale_:.2f}k to the price")
```

```output
n_train=96, n_test=24
scaler: mean_=128.8 sqm, scale_=45.6 sqm, params={'with_mean': True}
model: price_k = 316.9 + 122.8 * z(area)
test MAE = 35.6k  (predicting the training mean: 92.4k)
=> +1 sqm adds about 2.70k to the price
```

The model is evaluated against a **baseline**: always predicting the training mean. Using area cuts the error from 92.4k to 35.6k. The coefficient is learned on the standardised feature, so it means "+122.8k per standard deviation of area (45.6 sqm)"; dividing by `scale_` converts it back to about 2.70k per square metre. Every learned quantity (`mean_`, `scale_`, `coef_`, `intercept_`) came from the 96 training rows only, so the test error is an honest estimate for unseen houses. The plain sequential split works here because the synthetic rows have no meaningful order. For real data, shuffle before splitting, or split by time when the rows are ordered in time (Phase 14).

## Comparisons with other languages

| Concept | Python | C# | TypeScript |
| --- | --- | --- | --- |
| Inherit | `class B(A):` | `class B : A` | `class B extends A` |
| Call the parent | `super().method()` | `base.Method()` | `super.method()` |
| Multiple inheritance | yes, with an MRO | no (interfaces only) | no (mixin functions) |
| Interface | ABC (nominal) / Protocol (structural) / duck typing | `interface` (nominal) | `interface` (structural) |
| Abstract method | `@abstractmethod` | `abstract` | `abstract` |
| Record type | `@dataclass` (`frozen=True`) | `record` | interface + `readonly` |
| Operator overloading | dunder methods (`__add__`) | `operator +` | not supported |
| Value equality | `__eq__` (dataclasses generate it) | `Equals` / records | manual |
| String form | `__repr__` / `__str__` | `ToString()` | `toString()` |
| Indexer | `__getitem__` | `this[int i]` | index signatures (types only) |

## Common mistakes

1. **Forgetting `super().__init__()`** in a subclass `__init__`, so the parent's attributes are never set.
2. **Deep inheritance hierarchies** for code reuse. Prefer composition and small mixins.
3. **Assuming `super()` means "my parent"** in multiple inheritance. It means the next class in the MRO.
4. **Checking types with `type(x) == list`** instead of duck typing or `isinstance(x, Sequence)`.
5. **Mutable dataclass defaults** (`tags: list = []`). Use `field(default_factory=list)`.
6. **Expecting dataclasses to validate types.** They do not; use `__post_init__` or Pydantic.
7. **Defining `__eq__` without `__hash__`** and then being surprised that the objects cannot go in sets or be used as dict keys.
8. **Raising `TypeError` instead of returning `NotImplemented`** from binary dunder methods.
9. **Doing work in `__init__` of an estimator** (validating, fitting, copying data). Store hyperparameters only, and do the work in `fit`.
10. **Fitting transformers on the full dataset** before splitting. Fit on training data only.

## Under the hood

- **The MRO** is computed once, when the class is created, using the C3 linearisation algorithm. It guarantees that every class appears before its parents and that the parents' declared order is preserved. If no consistent order exists, the class statement raises `TypeError: Cannot create a consistent method resolution order`.
- **`super()`** with no arguments is compiled to `super(__class__, self)`, using a hidden `__class__` cell. It returns a proxy that searches `type(self).__mro__` starting **after** the current class.
- **Dunder methods are looked up on the type**, not the instance. `len(x)` calls `type(x).__len__(x)`, so assigning `x.__len__ = ...` on an instance has no effect. This makes operator dispatch fast and predictable.
- **`@dataclass` generates source code** for `__init__`, `__repr__`, `__eq__` and so on, compiles it with `exec`, and attaches the functions to the class. There is no run-time cost beyond hand-written methods.
- **ABCs** use the `ABCMeta` metaclass, which records the abstract methods (`__abstractmethods__`) and blocks instantiation while any remain.

```python
from dataclasses import dataclass
import inspect

@dataclass
class P:
    x: int
    y: int = 0

print(inspect.signature(P))
print(P.__eq__.__qualname__, P.__hash__)

class S:
    def __len__(self):
        return 1

s = S()
s.__len__ = lambda: 99         # instance attribute: ignored by len()
print(len(s), s.__len__())
```

```output
(x: int, y: int = 0) -> None
P.__eq__ None
1 99
```

## Interview questions

1. **What does `super()` do in Python, and how does it behave with multiple inheritance?** It returns a proxy that delegates to the next class in the instance's MRO. With multiple inheritance, that may be a sibling class rather than the parent, which allows cooperative calls in which each class runs once.
2. **What is the MRO, and how do you see it?** The method resolution order, the order in which classes are searched for attributes, computed by C3 linearisation. See it with `Class.__mro__` or `Class.mro()`.
3. **What is duck typing? How does it relate to Protocols?** Code relies on the methods an object has, not its declared type. Protocols express such structural interfaces for static type checkers without requiring inheritance.
4. **ABC or Protocol: when would you use each?** Use an ABC when you own the hierarchy and want instantiation-time enforcement and shared base logic. Use a Protocol to describe what a function needs from arbitrary (including third-party) objects.
5. **What does `@dataclass` generate? How do you handle mutable defaults and validation?** `__init__`, `__repr__` and `__eq__`, plus ordering, hashing and slots on request. Mutable defaults need `field(default_factory=...)`; validation goes in `__post_init__`.
6. **What is the difference between `__repr__` and `__str__`?** `__repr__` is the unambiguous developer representation (REPL, logs, containers); `__str__` is the user-facing form (`print`). `__str__` falls back to `__repr__`.
7. **Why does defining `__eq__` make objects unhashable?** Equal objects must have equal hashes. Python cannot guarantee that with the default identity hash, so it sets `__hash__ = None` unless you define one.
8. **Describe the scikit-learn estimator interface, and why `fit` and `transform` are separate.** `__init__` stores hyperparameters, `fit` learns parameters (attributes ending with `_`) and returns `self`, and `transform` or `predict` applies them. Separating them ensures parameters are learned from training data only, preventing leakage.

## Summary

- **Inheritance**: `class B(A)`, override methods, and reuse parent logic with `super()`. Always call `super().__init__()` when you override `__init__`.
- **Multiple inheritance** follows the **MRO** (C3). `super()` is cooperative, so prefer small mixins, or composition.
- **Duck typing** makes interfaces implicit. **ABCs** enforce them by inheritance; **Protocols** describe them structurally for type checkers.
- **`@dataclass`** generates `__init__`, `__repr__` and `__eq__`. Use `field(default_factory=...)`, `frozen=True`, `order=True` and `__post_init__`.
- **Dunder methods** integrate objects with Python syntax (`len`, `[]`, `for`, `+`, `==`, `print`). Return `NotImplemented` for unsupported operands, and pair `__eq__` with `__hash__`.
- **Composition** assembles behaviour from parts. scikit-learn's **fit/transform/predict** interface is the core OOP design in Data Science, and it is how leakage is prevented.

**Next (Phase 6):** NumPy, the foundation of numerical computing in Python.
