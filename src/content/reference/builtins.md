Built-in functions are available without any import.

| Function | What it does | Example → result |
|---|---|---|
| `print(*objs, sep=" ", end="\n")` | Write to standard output | `print(1, 2, sep="-")` → `1-2` |
| `input(prompt)` | Read one line from the user as **str** | `int(input("Age: "))` |
| `len(x)` | Number of items | `len([1, 2, 3])` → `3` |
| `type(x)` | The object's class | `type(3.0)` → `<class 'float'>` |
| `isinstance(x, T)` | Is x an instance of T (or subclass)? | `isinstance(True, int)` → `True` |
| `int(x)`, `float(x)`, `str(x)`, `bool(x)` | Convert / construct | `int("42")` → `42`; `int(3.9)` → `3` |
| `list(it)`, `tuple(it)`, `set(it)`, `dict(...)` | Build a collection | `list("abc")` → `['a', 'b', 'c']` |
| `range(start, stop, step)` | Lazy sequence of ints, stop excluded | `list(range(3))` → `[0, 1, 2]` |
| `enumerate(it, start=0)` | Pairs `(index, item)` | `list(enumerate("ab"))` → `[(0, 'a'), (1, 'b')]` |
| `zip(a, b, strict=False)` | Pairs items position-wise; stops at shortest | `list(zip([1, 2], "ab"))` → `[(1, 'a'), (2, 'b')]` |
| `sorted(it, key=None, reverse=False)` | New sorted **list** | `sorted([3, 1, 2])` → `[1, 2, 3]` |
| `reversed(seq)` | Reverse iterator | `list(reversed([1, 2]))` → `[2, 1]` |
| `sum(it, start=0)` | Sum of numbers | `sum([1.5, 2.5])` → `4.0` |
| `min(it)`, `max(it)` | Smallest / largest; accept `key=` | `max(["a", "ccc"], key=len)` → `'ccc'` |
| `abs(x)` | Absolute value | `abs(-3)` → `3` |
| `round(x, n)` | Round to n digits (banker's rounding at .5) | `round(2.5)` → `2`; `round(3.14159, 2)` → `3.14` |
| `divmod(a, b)` | `(a // b, a % b)` | `divmod(17, 5)` → `(3, 2)` |
| `pow(a, b, mod)` | Power (optionally modular) | `pow(2, 10)` → `1024` |
| `any(it)`, `all(it)` | Any / all truthy? | `any([0, "", 3])` → `True` |
| `map(f, it)` | Lazy apply f to each item | `list(map(str.upper, ["a"]))` → `['A']` |
| `filter(f, it)` | Lazy keep items where f is truthy | `list(filter(None, [0, 1, 2]))` → `[1, 2]` |
| `iter(x)`, `next(it, default)` | Get iterator / next value | `next(iter([7]))` → `7` |
| `id(x)` | Identity (unique while object lives) | used by `is` |
| `hash(x)` | Hash value (TypeError if unhashable) | `hash([1])` → `TypeError` |
| `dir(x)`, `help(x)` | Inspect attributes / docs in the REPL | `help(str.split)` |
| `getattr(o, name, default)`, `setattr`, `hasattr` | Dynamic attribute access | `getattr(obj, "x", 0)` |
| `open(path, mode, encoding=)` | Open a file | `open("a.txt", "w", encoding="utf-8")` |
| `vars(o)` | `__dict__` of an object | `vars(point)` |
| `chr(n)`, `ord(c)` | Code point ↔ character | `ord("A")` → `65` |
| `bin`, `hex`, `oct` | Integer to string in base | `hex(255)` → `'0xff'` |
