## Program structure

| Concept | Python | C# / TypeScript equivalent |
|---|---|---|
| Block | `:` then indented lines (4 spaces) | `{ … }` |
| Statement end | newline | `;` |
| Comment | `# comment` | `// comment` |
| Docstring | `"""Explains the function."""` | `/// <summary>` / JSDoc |
| Line continuation | inside `()`, `[]`, `{}` lines can wrap freely | — |

## Variables and types

```python
count = 10            # int
price = 19.99         # float
name = "Ada"          # str
active = True         # bool  (capital T/F)
nothing = None        # NoneType
x: int = 5            # optional type hint (not enforced)
a, b = 1, 2           # multiple assignment / tuple unpacking
a, b = b, a           # swap
```

## Operators

| Kind | Operators | Notes |
|---|---|---|
| Arithmetic | `+ - * / // % **` | `/` always returns float; `//` floors; `**` is power |
| Comparison | `== != < <= > >=` | can chain: `0 <= x < 10` |
| Logical | `and or not` | return one of the operands, short-circuit |
| Membership | `in`, `not in` | `"a" in "cat"`, `key in my_dict` |
| Identity | `is`, `is not` | same object? use for `None` |
| Augmented | `+= -= *= /= //= %= **=` | no `++` / `--` in Python |

## Control flow

```python
if score >= 85:
    grade = "A"
elif score >= 70:
    grade = "B"
else:
    grade = "C"

label = "big" if n > 100 else "small"     # conditional expression

for item in items:          # iterate values
    ...
for i, item in enumerate(items):
    ...
for i in range(0, 10, 2):   # 0, 2, 4, 6, 8
    ...
while condition:
    ...
    if done:
        break               # leave loop
    continue                # next iteration

match command:
    case "start" | "go":
        ...
    case {"action": action, "id": int(item_id)}:
        ...
    case _:
        ...
```

## Functions

```python
def greet(name: str, greeting: str = "Hello", *, shout: bool = False) -> str:
    """Return a greeting."""
    text = f"{greeting}, {name}!"
    return text.upper() if shout else text

def total(*args, **kwargs): ...     # extra positional → tuple, keyword → dict
square = lambda x: x * x
```

## Collections

```python
nums = [3, 1, 2]                 # list (mutable, ordered)
point = (4, 5)                   # tuple (immutable)
user = {"id": 1, "name": "Ada"}  # dict
ids = {1, 2, 3}                  # set (unique, unordered)
empty_set = set()                # {} is an empty DICT

nums[0], nums[-1], nums[1:3], nums[::-1]
[x * 2 for x in nums if x > 1]
{k: v for k, v in user.items()}
```

## Classes

```python
from dataclasses import dataclass

class Account:
    interest = 0.02                      # class attribute (shared)

    def __init__(self, owner: str):      # constructor
        self.owner = owner               # instance attribute
        self._balance = 0.0              # "_" = internal by convention

    @property
    def balance(self) -> float:
        return self._balance

    def __repr__(self) -> str:
        return f"Account({self.owner!r})"

@dataclass
class Point:
    x: float
    y: float = 0.0
```

## Exceptions

```python
try:
    value = int(text)
except ValueError as exc:
    print(f"bad number: {exc}")
else:
    print("parsed!")       # runs only if no exception
finally:
    print("always runs")

raise ValueError("amount must be positive")
```

## Imports and files

```python
import math
import numpy as np
from pathlib import Path
from collections import Counter, defaultdict

with open("data.txt", encoding="utf-8") as f:
    for line in f:
        ...

if __name__ == "__main__":
    main()
```
