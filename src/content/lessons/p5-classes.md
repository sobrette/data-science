## What, why and how

**What.** This chapter covers Python classes:

- defining a class and creating objects
- `self` and `__init__`
- instance attributes and class attributes
- instance methods, class methods and static methods
- properties
- Python's convention-based approach to encapsulation

**Why.** You already know object-oriented programming from C#, Java or TypeScript, and that is an advantage. But Python's object model differs in ways that cause real bugs:

- `self` is explicit.
- Attributes are created dynamically.
- There is no `private`.
- Class attributes are shared, which leads to a famous bug with mutable values.

Data Science libraries are object-oriented throughout: a DataFrame is an object, a scikit-learn model is an object with `fit` and `predict` methods, and a PyTorch network is a class you write yourself. Reading library code and writing your own transformers, data loaders and experiment configs requires fluent Python OOP.

**How.** The chapter builds one class step by step, from a bare `class` statement to a validated, documented class with properties and alternative constructors. Each step is compared with its C#/TypeScript equivalent. Inheritance, dataclasses and special methods follow in the next chapter.

## Classes and objects in Python

A class is a template for objects. An object (an *instance*) is one value built from it:

```python
class Customer:
    pass

a = Customer()
b = Customer()
print(type(a).__name__, isinstance(a, Customer))
print(a is b)

a.name = "Ada"            # attributes can be added to an instance at any time
print(a.name)
print(hasattr(b, "name"))
```

```output
Customer True
False
Ada
False
```

There is no `new` keyword: you **call** the class like a function. Note that attributes are not declared in advance. `a.name = "Ada"` creates the attribute on that one object only. That flexibility is why, in practice, all attributes are set in one place: `__init__`.

> [!COMPARE]
> A C# or TypeScript class declares its fields up front, and the compiler rejects unknown members. A Python object stores its attributes in a per-instance dict (`a.__dict__`), so assigning to a misspelled name such as `a.nmae = "x"` silently creates a new attribute. Type checkers (mypy, pyright) and `__slots__` (Under the hood) can catch this.

## The __init__ method

`__init__` initialises a new object. Python calls it automatically after creating the instance, passing along the arguments you gave the class:

```python
class Customer:
    def __init__(self, customer_id, name, segment="Consumer"):
        self.customer_id = customer_id
        self.name = name
        self.segment = segment
        self.orders = []                 # every customer gets their own list

c = Customer("C001", "Maya Brown")
print(c.customer_id, c.name, c.segment, c.orders)
print(c.__dict__)
```

```output
C001 Maya Brown Consumer []
{'customer_id': 'C001', 'name': 'Maya Brown', 'segment': 'Consumer', 'orders': []}
```

`__init__` plays the role of a constructor, but strictly speaking it is an **initialiser**: the object already exists when it runs. (The method that actually creates the object, `__new__`, is rarely needed.) `__init__` must return `None`.

Python has no constructor overloading. Use default arguments and keyword arguments, or the class methods shown later, to offer several ways of creating an object.

## Understanding self

`self` is the instance the method was called on. It is passed **automatically** as the first argument:

```python
class Counter:
    def __init__(self):
        self.count = 0

    def increment(self, by=1):
        self.count += by
        return self.count

c = Counter()
print(c.increment())
print(Counter.increment(c, 5))     # exactly what c.increment(5) does
print(c.count)
```

```output
1
6
6
```

`c.increment(5)` is translated into `Counter.increment(c, 5)`. Three consequences follow:

1. Every instance method must declare `self` as its first parameter. Forgetting it gives a confusing error: `TypeError: increment() takes 0 positional arguments but 1 was given`.
2. Inside methods, attributes and other methods are **always** accessed through `self.`. There is no implicit `this` as in C# or Java.
3. `self` is a naming convention, not a keyword. Always use it anyway.

```python
class Report:
    def __init__(self, title):
        self.title = title

    def header(self):
        return title.upper()        # forgot self.

try:
    Report("Q1 sales").header()
except NameError as e:
    print("NameError:", e)
```

```output
NameError: name 'title' is not defined
```

> [!COMPARE]
> In C#, `title` inside a method silently means `this.title`. Python resolves bare names through LEGB (local, enclosing, global, built-in), and the instance is **not** one of those scopes. Python's design choice ("explicit is better than implicit") makes every attribute access visible.

## Instance attributes

Instance attributes belong to one object. They are normally created in `__init__` and can be read and changed through the instance:

```python
class Account:
    def __init__(self, owner, balance=0.0):
        self.owner = owner
        self.balance = balance

    def deposit(self, amount):
        if amount <= 0:
            raise ValueError("deposit must be positive")
        self.balance += amount

x = Account("Ada")
y = Account("Grace", 100)
x.deposit(50)
print(x.balance, y.balance)
print(vars(y))
```

```output
50.0 100
{'owner': 'Grace', 'balance': 100}
```

## Class attributes

Attributes assigned in the class body, outside any method, belong to the **class** and are shared by all instances. Lookup on an instance checks the instance first, then the class:

```python
class Model:
    framework = "custom"          # class attribute: shared
    n_created = 0

    def __init__(self, name):
        self.name = name          # instance attribute
        Model.n_created += 1      # update shared state through the class

a = Model("baseline")
b = Model("tuned")
print(a.framework, b.framework, Model.framework)
print(Model.n_created)

a.framework = "sklearn"           # creates an INSTANCE attribute that shadows the class one
print(a.framework, b.framework, Model.framework)
print("framework" in vars(a), "framework" in vars(b))
```

```output
custom custom custom
2
sklearn custom custom
True False
```

Use class attributes for constants and defaults shared by all instances, such as `DEFAULT_THRESHOLD = 0.5`.

### The shared mutable class attribute bug

This is the class-level version of the mutable default argument bug (Phase 3). A **mutable** class attribute is one object shared by every instance:

```python
class Basket:
    items = []                        # BUG: one list shared by all baskets

    def add(self, item):
        self.items.append(item)       # mutates the shared class list

b1, b2 = Basket(), Basket()
b1.add("apple")
print(b2.items)
print(b1.items is b2.items is Basket.items)
```

```output
['apple']
True
```

`self.items.append(...)` does not assign to `self.items`. It looks the name up (and finds the class attribute), then mutates that list. The fix is to create per-instance state in `__init__`:

```python
class Basket:
    def __init__(self):
        self.items = []

    def add(self, item):
        self.items.append(item)

b1, b2 = Basket(), Basket()
b1.add("apple")
print(b1.items, b2.items)
```

```output
['apple'] []
```

> [!WARNING]
> Any list, dict, set or DataFrame assigned in the class body is shared. Use class attributes only for immutable values (numbers, strings, tuples, frozensets), and create mutable state in `__init__`.

## Instance methods

Methods are functions defined in the class body that take `self`. They can read and change the instance's state, and call other methods:

```python
class RunningStats:
    """Incrementally track count, mean and max of a stream of numbers."""

    def __init__(self):
        self.n = 0
        self.total = 0.0
        self.max = None

    def add(self, x):
        self.n += 1
        self.total += x
        self.max = x if self.max is None else max(self.max, x)
        return self                    # returning self allows chaining

    def mean(self):
        return self.total / self.n if self.n else None

    def summary(self):
        return f"n={self.n}, mean={self.mean():.2f}, max={self.max}"

s = RunningStats()
s.add(10).add(30).add(20)
print(s.summary())
```

```output
n=3, mean=20.00, max=30
```

Returning `self` to allow chaining is common in Python libraries. scikit-learn's `fit` returns `self`, which allows `model.fit(X, y).predict(X_new)`.

## Class methods

A `@classmethod` receives the **class** (by convention named `cls`) instead of an instance. The main use is **alternative constructors**, because Python has no constructor overloading:

```python
from datetime import date

class Customer:
    def __init__(self, customer_id, name, signup):
        self.customer_id = customer_id
        self.name = name
        self.signup = signup

    @classmethod
    def from_csv_row(cls, row):
        return cls(row["customer_id"], row["name"], date.fromisoformat(row["signup_date"]))

    @classmethod
    def from_dict(cls, d):
        return cls(**d)

import csv
with open("customers.csv", newline="", encoding="utf-8") as f:
    first = Customer.from_csv_row(next(csv.DictReader(f)))
print(first.customer_id, first.name, first.signup)

c = Customer.from_dict({"customer_id": "C999", "name": "Test", "signup": date(2024, 1, 1)})
print(type(c).__name__, c.signup.year)
```

```output
C001 Maya Brown 2023-09-05
Customer 2024
```

Calling `cls(...)` instead of hard-coding `Customer(...)` means that subclasses inherit working alternative constructors. Library examples you will use constantly: `pd.DataFrame.from_dict`, `pd.DataFrame.from_records`, `datetime.fromisoformat`, `dict.fromkeys`.

## Static methods

A `@staticmethod` receives neither the instance nor the class. It is a plain function that lives in the class's namespace because it belongs there logically:

```python
class Temperature:
    def __init__(self, celsius):
        self.celsius = celsius

    @staticmethod
    def c_to_f(c):
        return c * 9 / 5 + 32

    def fahrenheit(self):
        return self.c_to_f(self.celsius)

print(Temperature.c_to_f(100))
print(Temperature(21.5).fahrenheit())
```

```output
212.0
70.7
```

Static methods are used less often in Python than in C# or Java, because a module-level function does the same job. Python has no requirement that every function belong to a class.

| Kind | Decorator | First parameter | Typical use |
| --- | --- | --- | --- |
| Instance method | none | `self` (the instance) | behaviour that uses instance state |
| Class method | `@classmethod` | `cls` (the class) | alternative constructors, class-level configuration |
| Static method | `@staticmethod` | none | helpers related to the class that need no state |

## Properties

A **property** looks like an attribute to callers but runs code when it is read, assigned or deleted. Properties let you:

- add **validation** to an attribute,
- expose **computed values**, and
- **change implementation** without changing the public interface.

```python
class Product:
    def __init__(self, name, price, vat_rate=0.2):
        self.name = name
        self.price = price               # goes through the setter below
        self.vat_rate = vat_rate

    @property
    def price(self):
        return self._price

    @price.setter
    def price(self, value):
        if value < 0:
            raise ValueError(f"price cannot be negative: {value}")
        self._price = round(float(value), 2)

    @property
    def price_with_vat(self):            # read-only computed property
        return round(self.price * (1 + self.vat_rate), 2)

p = Product("Keyboard", 49.999)
print(p.price, p.price_with_vat)
p.price = 60
print(p.price_with_vat)

for action in (lambda: setattr(p, "price", -5), lambda: setattr(p, "price_with_vat", 1)):
    try:
        action()
    except (ValueError, AttributeError) as e:
        print(type(e).__name__ + ":", e)
```

```output
50.0 60.0
72.0
ValueError: price cannot be negative: -5
AttributeError: property 'price_with_vat' of 'Product' object has no setter
```

The value is stored in `self._price` (with an underscore), while the public name `price` is the property. Note that `__init__` assigns `self.price`, so validation runs during construction too.

> [!COMPARE]
> Python properties correspond to C# properties (`get; set;`) and TypeScript `get`/`set` accessors. The idiom differs, though. In C# you write properties from the start "in case you need logic later". In Python you start with **plain attributes** and switch to a property only when you need logic. Callers' code (`p.price`) does not change, so there is no reason to write trivial getters and setters, and Python code style discourages `get_price()` and `set_price()` methods.

> [!DS]
> Pandas uses properties everywhere: `df.shape`, `df.columns`, `df.dtypes`, `df.T` and `series.values` are properties, which is why you write them without parentheses, while `df.head()` and `df.describe()` are methods.

## Encapsulation conventions

Python has no `private`, `protected` or `public` keywords. Access control is a matter of **convention**, based on names:

| Name | Meaning | Enforced? |
| --- | --- | --- |
| `name` | public API | — |
| `_name` | internal: "do not use from outside; may change without notice" | no; it is a convention (tools and IDEs respect it, and `from m import *` skips it) |
| `__name` (two leading underscores) | name-mangled to `_ClassName__name` to avoid clashes in subclasses | partially: it is renamed, not hidden |
| `__name__` (two underscores on each side) | special "dunder" names defined by Python | do not invent your own |

```python
class Pipeline:
    def __init__(self):
        self.steps = []              # public
        self._cache = {}             # internal
        self.__secret = "abc"        # name-mangled

p = Pipeline()
print(p.steps, p._cache)             # _cache is still accessible
try:
    p.__secret
except AttributeError as e:
    print("AttributeError:", e)
print(p._Pipeline__secret)           # mangled name: still reachable
print(sorted(vars(p)))
```

```output
[] {}
AttributeError: 'Pipeline' object has no attribute '__secret'
abc
['_Pipeline__secret', '_cache', 'steps']
```

The Python community describes this as "we are all consenting adults": the single underscore communicates intent, and the language trusts developers to respect it. Use `_name` for internal details. Use `__name` only to avoid accidental name clashes in classes designed for inheritance, not for "security".

> [!DS]
> scikit-learn uses a specific naming convention: constructor parameters are public (`n_estimators`), and attributes **learned during `fit`** end with a trailing underscore (`coef_`, `classes_`, `feature_importances_`). Seeing `coef_` tells you the model has been fitted. Follow this convention in your own estimators (next chapter).

## Examples

### Basic: a bank of named thresholds

```python
class Threshold:
    """A named numeric cut-off that classifies values."""

    def __init__(self, name, value, above="high", below="low"):
        self.name = name
        self.value = value
        self.above = above
        self.below = below

    def classify(self, x):
        return self.above if x >= self.value else self.below

    def describe(self):
        return f"{self.name}: >= {self.value} -> {self.above!r}, else {self.below!r}"

risk = Threshold("risk", 0.7, above="flag", below="ok")
print(risk.describe())
print([risk.classify(p) for p in (0.15, 0.7, 0.93)])
```

```output
risk: >= 0.7 -> 'flag', else 'ok'
['ok', 'flag', 'flag']
```

### Intermediate: a validated experiment configuration

Configuration objects should fail at **construction** time, not two hours into training:

```python
class ExperimentConfig:
    VALID_MODELS = ("logistic", "random_forest", "gbm")      # immutable class constant

    def __init__(self, model, test_size=0.2, seed=42, features=None):
        if model not in self.VALID_MODELS:
            raise ValueError(f"model must be one of {self.VALID_MODELS}, got {model!r}")
        self.model = model
        self.test_size = test_size
        self.seed = seed
        self.features = list(features) if features is not None else []   # own copy

    @property
    def test_size(self):
        return self._test_size

    @test_size.setter
    def test_size(self, value):
        if not 0 < value < 1:
            raise ValueError(f"test_size must be in (0, 1), got {value}")
        self._test_size = value

    @classmethod
    def quick(cls):
        """A small, fast configuration for smoke tests."""
        return cls("logistic", test_size=0.5, features=["amount"])

    def to_dict(self):
        return {"model": self.model, "test_size": self.test_size, "seed": self.seed, "features": self.features}

cfg = ExperimentConfig("gbm", features=("amount", "category"))
print(cfg.to_dict())
print(ExperimentConfig.quick().to_dict())

for bad in [dict(model="svm"), dict(model="gbm", test_size=1.2)]:
    try:
        ExperimentConfig(**bad)
    except ValueError as e:
        print("ValueError:", e)
```

```output
{'model': 'gbm', 'test_size': 0.2, 'seed': 42, 'features': ['amount', 'category']}
{'model': 'logistic', 'test_size': 0.5, 'seed': 42, 'features': ['amount']}
ValueError: model must be one of ('logistic', 'random_forest', 'gbm'), got 'svm'
ValueError: test_size must be in (0, 1), got 1.2
```

`list(features)` copies the caller's sequence, so later changes to the caller's list cannot change the configuration. This is defensive copying, as in Phase 2.

### Real-world Data Science: a customer ledger built from two CSV files

This example models customers as objects, attaches their transactions, and uses properties for derived metrics. Loading is done in class methods, and the business logic in instance methods:

```python
import csv
from datetime import date

class Customer:
    def __init__(self, customer_id, name, segment, signup):
        self.customer_id = customer_id
        self.name = name
        self.segment = segment
        self.signup = signup
        self._amounts = []

    @classmethod
    def load_all(cls, path):
        with open(path, newline="", encoding="utf-8") as f:
            return {
                r["customer_id"]: cls(r["customer_id"], r["name"], r["segment"], date.fromisoformat(r["signup_date"]))
                for r in csv.DictReader(f)
            }

    def add_purchase(self, amount):
        self._amounts.append(amount)

    @property
    def n_orders(self):
        return len(self._amounts)

    @property
    def total_spend(self):
        return round(sum(self._amounts), 2)

    @property
    def avg_order(self):
        return round(self.total_spend / self.n_orders, 2) if self.n_orders else 0.0

customers = Customer.load_all("customers.csv")
with open("transactions.csv", newline="", encoding="utf-8") as f:
    for r in csv.DictReader(f):
        if r["amount"] and r["customer_id"] in customers:
            customers[r["customer_id"]].add_purchase(float(r["amount"]))

print(len(customers), "customers;", sum(c.n_orders for c in customers.values()), "orders attached")
top = sorted(customers.values(), key=lambda c: c.total_spend, reverse=True)[:3]
for c in top:
    print(f"{c.customer_id} {c.name:<16} {c.segment:<15} orders={c.n_orders:>2} spend={c.total_spend:>8.2f} avg={c.avg_order:>7.2f}")
```

```output
40 customers; 196 orders attached
C032 Ella Khan        Enterprise      orders= 8 spend= 1770.55 avg= 221.32
C036 Noah Khan        Enterprise      orders= 9 spend=  996.18 avg= 110.69
C011 Chloe Smith      Enterprise      orders=12 spend=  882.71 avg=  73.56
```

All 196 transactions with an amount matched a known customer. The top customer spends almost twice as much as the next one with fewer orders, because of a much larger average order. Customer C011 reaches third place through frequency instead.

Each customer's raw amounts are internal (`_amounts`). The public interface is the metrics, which are computed on demand as properties, so they can never be stale. For 40 customers this is a clean design. For 5 million transactions you would compute the same metrics with a Pandas `groupby` (Phase 7). Objects are best for **behaviour and structure**, and DataFrames for **bulk data**.

## Comparisons with other languages

| Concept | Python | C# | TypeScript |
| --- | --- | --- | --- |
| Define | `class Customer:` | `class Customer { }` | `class Customer { }` |
| Instantiate | `Customer("C1")` | `new Customer("C1")` | `new Customer("C1")` |
| Constructor | `def __init__(self, ...)` | `public Customer(...)` | `constructor(...)` |
| Current instance | explicit `self` parameter | implicit `this` | implicit `this` |
| Field declaration | assign in `__init__` | declared fields | declared or parameter properties |
| Overloaded constructors | defaults or `@classmethod` constructors | overloads | overload signatures |
| Static member | class attribute, `@staticmethod` | `static` | `static` |
| Property | `@property` / `@x.setter` | `get; set;` | `get x()` / `set x(v)` |
| Private | `_name` (convention), `__name` (mangling) | `private` (enforced) | `private` (compile time), `#name` (runtime) |
| Unknown attribute assignment | creates it (unless `__slots__`) | compile error | compile error |

## Common mistakes

1. **Forgetting `self`** as the first method parameter (`TypeError: takes 0 positional arguments but 1 was given`), or forgetting `self.` when accessing attributes (`NameError`).
2. **Mutable class attributes** (`items = []` in the class body) shared across all instances.
3. **Assigning to a class attribute through `self`** (`self.count += 1`), which creates an instance attribute instead of updating the shared value. Use `ClassName.count` or `type(self).count`.
4. **Writing Java-style getters and setters** (`get_price()`). Use plain attributes, and switch to `@property` only when you need logic.
5. **Typos that silently create new attributes** (`self.balnce = 0`).
6. **Treating `__name` as security.** It only renames the attribute.
7. **Doing heavy work in `__init__`** (loading files, training models). Keep construction cheap and predictable; put the work in methods such as `fit()` or in class-method constructors.
8. **Using classes where a function or a dict would do.** A class with only `__init__` and one method is often just a function (or a closure).

## Under the hood

- **Attribute lookup.** `obj.attr` checks `type(obj).__mro__` for a *data descriptor* (such as a property), then the instance's `__dict__`, then the class hierarchy. This is why a property on the class takes precedence over an instance attribute with the same name, and why instance attributes shadow plain class attributes.
- **Methods are descriptors.** Functions defined in a class have a `__get__` method. Accessing `obj.method` calls it, which produces a **bound method** that remembers `obj`. That is how `self` gets passed. `@classmethod`, `@staticmethod` and `@property` are descriptor classes built on the same mechanism.
- **Class creation.** The `class` statement executes the class body as code, collects the resulting names into a namespace, and calls the metaclass (`type`) to build the class object. Classes are created at run time, like functions.
- **`__slots__`.** Declaring `__slots__ = ("a", "b")` replaces the per-instance `__dict__` with fixed slots. Objects then use less memory, and assigning an undeclared attribute raises `AttributeError`.

```python
class P:
    def __init__(self, x):
        self.x = x
    def show(self):
        return self.x

class S:
    __slots__ = ("x",)
    def __init__(self, x):
        self.x = x

p = P(1)
print(type(P.__dict__["show"]).__name__, type(p.show).__name__, p.show.__self__ is p)
print(hasattr(p, "__dict__"), hasattr(S(1), "__dict__"))
try:
    S(1).y = 2
except AttributeError as e:
    print("AttributeError:", e)
print(type(P).__name__)
```

```output
function method True
True False
AttributeError: 'S' object has no attribute 'y'
type
```

## Interview questions

1. **What is `self`?** The instance a method was called on, passed automatically as the first argument: `obj.m(x)` is `Class.m(obj, x)`.
2. **What is the difference between `__init__` and a constructor?** `__init__` initialises an object that already exists (created by `__new__`); it must return `None`.
3. **What is the difference between class attributes and instance attributes? What goes wrong with `items = []` in the class body?** Class attributes are shared by all instances; instance attributes belong to one object. A mutable class attribute is one object shared by all instances, so mutating it through any instance affects them all.
4. **When do you use `@classmethod` versus `@staticmethod`?** `@classmethod` receives the class and is used for alternative constructors and class-level logic that subclasses should inherit. `@staticmethod` receives nothing and is a namespaced helper function.
5. **What are properties for, and why don't Python developers write getters and setters?** Properties add validation or computation behind attribute syntax. Because a plain attribute can later become a property without changing callers, trivial accessors add nothing.
6. **How does Python implement private members?** It does not enforce them. A single underscore is a convention for "internal", and a double underscore triggers name mangling (`_Class__name`) to avoid clashes in subclasses.

## Summary

- Define classes with `class`, create instances by calling the class, and initialise state in `__init__(self, ...)`.
- `self` is explicit: declare it in every instance method and use `self.attr` for all instance state.
- Instance attributes belong to one object; class attributes are shared. **Never put mutable values in class attributes.**
- Instance methods use `self`; `@classmethod` methods use `cls` (alternative constructors); `@staticmethod` methods use neither.
- Use plain attributes first, and `@property` when you need validation or computed values. Avoid Java-style getters.
- Encapsulation is by convention: `_internal`, and `__mangled` for inheritance clashes. Follow library conventions such as scikit-learn's trailing `_` for fitted attributes.

**Next:** inheritance, protocols, dataclasses and special (dunder) methods.
