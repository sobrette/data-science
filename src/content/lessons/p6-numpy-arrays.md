## What, why and how

**What.** **NumPy** (Numerical Python) provides the `ndarray`: a fast, fixed-type, multi-dimensional array, plus hundreds of functions that operate on whole arrays at once. This chapter covers:

- what an array is: dimensions, `shape`, `size`, `dtype`
- creating arrays
- indexing and slicing, including boolean and fancy indexing
- reshaping and flattening
- **axes**, the concept that unlocks most of NumPy and Pandas
- combining and splitting arrays

**Why.** NumPy is the foundation of the scientific Python stack:

- A Pandas column is a NumPy array (or similar) underneath.
- scikit-learn takes NumPy arrays as `X` and `y`.
- Images are 3-D arrays, and Matplotlib plots arrays.
- PyTorch tensors deliberately mimic its API.

Code written with NumPy is typically **10–100× faster** than the equivalent Python loops, and much shorter. You cannot read Data Science code without it.

**How.** Compare lists with arrays to see why NumPy exists, then learn the array object, then indexing (the part with the most surprises), then shapes and axes. The next chapter covers computation: vectorisation, broadcasting and linear algebra.

> [!NOTE]
> The outputs here were produced with NumPy 1.26 on 64-bit Linux, where the default integer type is `int64`. In the browser playground (32-bit WebAssembly), and with NumPy 1.x on Windows, the default integer is **`int32`**, so outputs that show a dtype or a byte count may differ. The values are the same.

## What is NumPy?

NumPy is a third-party library, written mostly in C, that adds one core type, `numpy.ndarray` (n-dimensional array), plus:

- **vectorised** maths functions that run over whole arrays in compiled code
- linear algebra, random number generation, Fourier transforms and sorting/searching
- a memory layout that other libraries (Pandas, SciPy, scikit-learn, OpenCV, PyTorch) can share without copying

## Why Data Scientists use NumPy

Here is the same computation done with a list and with an array:

```python
import time
import numpy as np

n = 1_000_000
prices = list(range(n))
arr = np.arange(n)

t0 = time.perf_counter()
with_vat_list = [p * 1.2 for p in prices]
t1 = time.perf_counter()
with_vat_arr = arr * 1.2
t2 = time.perf_counter()

print(with_vat_list[:3], with_vat_arr[:3])
print(f"list comprehension is ~{(t1 - t0) / (t2 - t1):.0f}x slower")
```

```output
[0.0, 1.2, 2.4] [0.  1.2 2.4]
list comprehension is ~...x slower
```

(The exact factor depends on the machine; 20–100× is typical.) The speed comes from three things:

1. **Contiguous memory.** An array of a million `float64` values is one block of 8 MB of raw numbers. A list of a million floats is a million pointers to a million separate Python objects, each about 24 bytes.
2. **One type for all elements.** NumPy knows every element is a `float64`, so it can loop in C without checking types.
3. **Vectorisation.** `arr * 1.2` runs a single compiled loop, often using SIMD CPU instructions. There is no Python interpreter overhead per element.

> [!COMPARE]
> There is no exact C# or JavaScript equivalent built into the language. NumPy arrays resemble `double[]` / `Float64Array` (typed, contiguous) combined with a LINQ-like library of whole-array operations, plus multi-dimensional shapes. Math.NET (C#) and TensorFlow.js are the closest libraries.

## Installing and importing NumPy

NumPy comes with Anaconda and with the browser playground. Elsewhere, install it into your virtual environment:

```text
python -m pip install numpy
```

## Understanding import numpy as np

```python
import numpy as np

print(np.__version__)
print(type(np.array([1, 2, 3])))
```

```output
1.26.4
<class 'numpy.ndarray'>
```

`np` is a universal convention (Phase 4). Write `np.mean`, never `from numpy import *`, which would shadow the built-ins `sum`, `min`, `max`, `round`, `abs` and `all` with NumPy versions that behave differently.

## Python lists versus NumPy arrays

| | Python `list` | NumPy `ndarray` |
| --- | --- | --- |
| Element types | any mix | **one** dtype for all elements |
| Size | grows (`append`) | fixed; "appending" creates a new array |
| Memory | pointers to separate objects | one contiguous buffer of raw values |
| `a + b` | concatenation | **element-wise addition** |
| `a * 3` | repetition | **element-wise multiplication** |
| `a == b` | one `bool` | **an array of bools** |
| Slicing | creates a copy | creates a **view** (shares memory) |
| Dimensions | nested lists | true n-D with a `shape` |
| Speed for maths | slow (interpreted loops) | fast (compiled, vectorised) |

The operators are where list habits cause bugs:

```python
import numpy as np

lst = [1, 2, 3]
arr = np.array([1, 2, 3])

print(lst + lst, arr + arr)
print(lst * 2, arr * 2)
print(lst == [1, 2, 3], arr == np.array([1, 5, 3]))
```

```output
[1, 2, 3, 1, 2, 3] [2 4 6]
[1, 2, 3, 1, 2, 3] [2 4 6]
True [ True False  True]
```

Note how arrays print: **no commas** (`[2 4 6]`), unlike lists. `repr(arr)` shows `array([2, 4, 6])`.

## Understanding ndarray

An `ndarray` has:

- a **data buffer**: raw bytes in memory
- a **dtype**: how to interpret each element's bytes (`int64`, `float64`, `bool`, …)
- a **shape**: the size of each dimension, as a tuple
- **strides**: how many bytes to step to move along each dimension

```python
import numpy as np

a = np.array([[1.5, 2.0, 3.0],
              [4.0, 5.0, 6.5]])
print(repr(a))
print("ndim:", a.ndim, "| shape:", a.shape, "| size:", a.size)
print("dtype:", a.dtype, "| itemsize:", a.itemsize, "| nbytes:", a.nbytes)
print("strides:", a.strides)
```

```output
array([[1.5, 2. , 3. ],
       [4. , 5. , 6.5]])
ndim: 2 | shape: (2, 3) | size: 6
dtype: float64 | itemsize: 8 | nbytes: 48
strides: (24, 8)
```

The strides `(24, 8)` mean: move 24 bytes (3 floats × 8 bytes) to reach the next **row**, and 8 bytes to reach the next **column**. Strides are how NumPy creates transposes and slices without copying data (Under the hood).

## Array dimensions

| ndim | Name | Shape example | Data Science example |
| --- | --- | --- | --- |
| 0 | scalar | `()` | a single metric |
| 1 | vector | `(5,)` | one column, a target `y`, a time series |
| 2 | matrix | `(100, 4)` | a dataset: rows = samples, columns = features (`X`) |
| 3 | tensor | `(28, 28, 3)` | a colour image: height × width × RGB channels |
| 4 | tensor | `(32, 28, 28, 3)` | a batch of 32 images |

```python
import numpy as np

scalar = np.array(3.5)
vector = np.array([1, 2, 3])
matrix = np.array([[1, 2, 3], [4, 5, 6]])
image = np.zeros((4, 6, 3))
for name, x in [("scalar", scalar), ("vector", vector), ("matrix", matrix), ("image", image)]:
    print(f"{name:<7} ndim={x.ndim} shape={x.shape}")
```

```output
scalar  ndim=0 shape=()
vector  ndim=1 shape=(3,)
matrix  ndim=2 shape=(2, 3)
image   ndim=3 shape=(4, 6, 3)
```

> [!WARNING]
> `(3,)` and `(3, 1)` and `(1, 3)` are **different shapes**: a 1-D vector, a column matrix and a row matrix. Many shape errors in NumPy, Pandas and scikit-learn come from mixing them up. scikit-learn's message "Expected 2D array, got 1D array instead" is the most famous example.

## Shape, size and dtype

`dtype` determines memory use, precision and which operations make sense:

| dtype | Bytes | Range / precision | Use |
| --- | --- | --- | --- |
| `bool` | 1 | True / False | masks |
| `int8` / `int16` / `int32` / `int64` | 1 / 2 / 4 / 8 | ±127 … ±9.2×10¹⁸ | counts, IDs, labels |
| `uint8` | 1 | 0–255 | image pixels |
| `float32` | 4 | about 7 significant digits | deep learning, large arrays |
| `float64` | 8 | about 15–16 significant digits | the default for statistics |
| `complex128` | 16 | | signal processing |
| `<U10` | 40 | Unicode strings of up to 10 characters | rarely: Pandas handles text better |
| `object` | 8 (pointer) | any Python object | avoid: loses all the speed |

NumPy infers the dtype from the data, choosing the most general type needed:

```python
import numpy as np

print(np.array([1, 2, 3]).dtype)
print(np.array([1, 2.5]).dtype)              # one float makes everything float
print(np.array([1, "2"]).dtype)              # one string makes everything a string!
print(np.array([True, 2]).dtype)
print(np.array([1, None]).dtype)             # None forces object dtype

a = np.array([1.9, -1.9, 300.7])
print(a.astype(int), a.astype(np.uint8))     # truncation, then overflow wrap-around
```

```output
int64
float64
<U21
int64
object
[  1  -1 300] [  1 255  44]
```

`astype(int)` **truncates** towards zero, and it does not round. Casting 300 to `uint8` silently wraps around (300 − 256 = 44), and −1 becomes 255. NumPy rarely warns about lossy casts. Choose dtypes deliberately.

> [!DS]
> Missing numeric values are represented by `np.nan`, which is a **float**. That is why an integer column with one missing value becomes `float64` in Pandas. Choosing `float32` instead of `float64` halves the memory of a large feature matrix, which often matters in deep learning and rarely hurts accuracy.

## Creating NumPy arrays

```python
import numpy as np

print(np.array([[1, 2], [3, 4]]))           # from (nested) lists
print(np.zeros(3), np.ones((2, 2), dtype=int).tolist())
print(np.full(3, 7.5), np.empty(0))          # np.empty: uninitialised memory (fast, contents arbitrary)
print(np.arange(0, 10, 3))                   # like range(): start, stop (exclusive), step
print(np.linspace(0, 1, 5))                  # 5 evenly spaced points, stop INCLUDED
print(np.eye(3, dtype=int))                  # identity matrix
print(np.zeros_like(np.array([[1, 2, 3]])))  # same shape and dtype as another array
```

```output
[[1 2]
 [3 4]]
[0. 0. 0.] [[1, 1], [1, 1]]
[7.5 7.5 7.5] []
[0 3 6 9]
[0.   0.25 0.5  0.75 1.  ]
[[1 0 0]
 [0 1 0]
 [0 0 1]]
[[0 0 0]]
```

Use `linspace` rather than `arange` for float ranges: `np.arange(0, 1, 0.1)` can include or exclude the end point unexpectedly because of floating-point rounding.

Random arrays use a **generator** object (the next chapter covers random numbers in depth):

```python
import numpy as np

rng = np.random.default_rng(seed=0)
print(rng.integers(0, 10, size=5))
print(rng.normal(loc=100, scale=15, size=3).round(1))
```

```output
[8 6 5 2 3]
[101.6  92.  105.4]
```

### Loading arrays from files

For mixed-type data with headers, use Pandas. For purely numeric files, NumPy can read them directly:

```python
import numpy as np

data = np.loadtxt("houses.csv", delimiter=",", skiprows=1, usecols=(1, 2, 3, 4, 5))
print(data.shape, data.dtype)
print(data[:3])
```

```output
(120, 5) float64
[[ 87.    3.   43.   18.3 157. ]
 [ 62.    2.   54.   10.2 123. ]
 [ 85.    2.   37.   20.1 157. ]]
```

## Indexing and slicing

### 1-D: exactly like lists

```python
import numpy as np

a = np.array([10, 20, 30, 40, 50])
print(a[0], a[-1], a[1:4], a[::2], a[::-1])
```

```output
10 50 [20 30 40] [10 30 50] [50 40 30 20 10]
```

### 2-D: one index per axis, separated by commas

```python
import numpy as np

m = np.array([[ 1,  2,  3,  4],
              [ 5,  6,  7,  8],
              [ 9, 10, 11, 12]])

print(m[1, 2])          # row 1, column 2
print(m[0])             # first row (shape (4,))
print(m[:, 1])          # second column (shape (3,))
print(m[:2, 1:3])       # rows 0-1, columns 1-2
print(m[-1, ::-1])      # last row reversed
print(m[:, [1]].shape, m[:, 1].shape)   # keep the dimension vs drop it
```

```output
7
[1 2 3 4]
[ 2  6 10]
[[2 3]
 [6 7]]
[12 11 10  9]
(3, 1) (3,)
```

`m[1, 2]` is the NumPy way to index. `m[1][2]` also works, but it is slower: it creates the row array first, then indexes it. Use the comma form.

> [!WARNING]
> **Slices are views, not copies.** Modifying a slice modifies the original array. This is the opposite of Python lists:

```python
import numpy as np

a = np.arange(6)
window = a[2:5]
window[0] = 999
print(a)

safe = a[2:5].copy()
safe[0] = -1
print(a)
print(np.shares_memory(a, window), np.shares_memory(a, safe))
```

```output
[  0   1 999   3   4   5]
[  0   1 999   3   4   5]
True False
```

Call `.copy()` when you need an independent array. (Pandas' `SettingWithCopyWarning` is a consequence of the same view/copy question.)

## Boolean indexing

A comparison on an array produces a **boolean array** (a *mask*). Indexing with a mask selects the elements where it is `True`. This is the most important NumPy idiom for data analysis, and Pandas filtering uses exactly the same syntax:

```python
import numpy as np

amounts = np.array([12.5, 250.0, 33.1, 8.9, 410.0, 75.0])
mask = amounts > 50
print(mask)
print(amounts[mask])
print(amounts[(amounts > 10) & (amounts < 100)])    # combine with & | ~
print(amounts[~mask])                               # NOT
print(mask.sum(), mask.mean())                      # count and fraction of True

clipped = amounts.copy()
clipped[clipped > 200] = 200                        # assign through a mask
print(clipped)
```

```output
[False  True False False  True  True]
[250. 410.  75.]
[12.5 33.1 75. ]
[12.5 33.1  8.9]
3 0.5
[ 12.5 200.   33.1   8.9 200.   75. ]
```

Combining conditions has two rules that catch everyone:

1. Use **`&`, `|` and `~`**, not `and`, `or` and `not`. The keywords try to convert the whole array to a single `True`/`False`, which raises `ValueError: The truth value of an array with more than one element is ambiguous`.
2. **Parenthesise each comparison.** `&` binds more tightly than `>`, so `a > 10 & a < 100` is parsed as `a > (10 & a) < 100`.

```python
import numpy as np

a = np.array([5, 50, 500])
try:
    a[a > 10 and a < 100]
except ValueError as e:
    print("ValueError:", e)
print(a[(a > 10) & (a < 100)])
```

```output
ValueError: The truth value of an array with more than one element is ambiguous. Use a.any() or a.all()
[50]
```

Boolean indexing always returns a **copy**, unlike slicing.

```widget
dataframe-filter
```

## Advanced indexing

"Fancy" indexing selects elements with an array of **integer positions**:

```python
import numpy as np

a = np.array([10, 20, 30, 40, 50])
print(a[[0, 3, 3, 1]])                 # any order, repeats allowed

m = np.arange(12).reshape(3, 4)
print(m[[0, 2]])                       # rows 0 and 2
print(m[[0, 2], [1, 3]])               # PAIRS: (0,1) and (2,3), not a sub-grid!
print(m[np.ix_([0, 2], [1, 3])])       # the sub-grid: rows {0,2} x cols {1,3}

order = np.argsort(a)[::-1]            # indices that would sort a, descending
print(order, a[order])
```

```output
[10 40 40 20]
[[ 0  1  2  3]
 [ 8  9 10 11]]
[ 1 11]
[[ 1  3]
 [ 9 11]]
[4 3 2 1 0] [50 40 30 20 10]
```

`argsort` combined with fancy indexing is the standard way to sort one array by another, for example sorting names by score, or ranking model predictions.

## Reshaping arrays

`reshape` changes the shape without changing the data, so the total size must stay the same. One dimension can be `-1`, meaning "work it out":

```python
import numpy as np

a = np.arange(12)
print(a.reshape(3, 4))
print(a.reshape(2, -1).shape, a.reshape(-1, 3).shape)
try:
    a.reshape(5, 2)
except ValueError as e:
    print("ValueError:", e)

x = np.array([3.0, 1.5, 2.2])
print(x.reshape(-1, 1).shape, x[:, np.newaxis].shape, x[np.newaxis, :].shape)
```

```output
[[ 0  1  2  3]
 [ 4  5  6  7]
 [ 8  9 10 11]]
(2, 6) (4, 3)
ValueError: cannot reshape array of size 12 into shape (5,2)
(3, 1) (3, 1) (1, 3)
```

> [!DS]
> `x.reshape(-1, 1)` is the standard fix for scikit-learn's "Expected 2D array, got 1D array instead" error. It turns a single feature of shape `(n,)` into a one-column matrix of shape `(n, 1)`.

Reshaping fills **row by row** (C order) by default: the last axis changes fastest.

### Transposing

`.T` swaps the axes: rows become columns. It is a view, with no data copied:

```python
import numpy as np

m = np.array([[1, 2, 3], [4, 5, 6]])
print(m.T)
print(m.shape, m.T.shape, np.shares_memory(m, m.T))
```

```output
[[1 4]
 [2 5]
 [3 6]]
(2, 3) (3, 2) True
```

## Flattening arrays

```python
import numpy as np

m = np.array([[1, 2], [3, 4]])
flat_copy = m.flatten()        # always a copy
flat_view = m.ravel()          # a view when possible (faster, shares memory)
flat_view[0] = 100
print(flat_copy, flat_view, m[0, 0])
print(m.reshape(-1))
```

```output
[1 2 3 4] [100   2   3   4] 100
[100   2   3   4]
```

## Understanding axes

An **axis** is one dimension of an array. For a 2-D array:

- **axis 0** runs **down** the rows (its length is the number of rows)
- **axis 1** runs **across** the columns (its length is the number of columns)

The rule that makes aggregation intuitive: **the axis you pass is the axis that disappears.** `sum(axis=0)` collapses the rows, leaving one value per column. `sum(axis=1)` collapses the columns, leaving one value per row.

```python
import numpy as np

# rows = 3 stores, columns = 4 quarters (sales in £k)
sales = np.array([[10, 12, 15, 20],
                  [ 8,  9, 11, 10],
                  [20, 18, 25, 30]])

print(sales.shape)
print("total:", sales.sum())
print("per quarter (axis=0):", sales.sum(axis=0), sales.sum(axis=0).shape)
print("per store   (axis=1):", sales.sum(axis=1), sales.sum(axis=1).shape)
print("best quarter per store:", sales.argmax(axis=1))
print("keepdims:", sales.sum(axis=1, keepdims=True).shape)
```

```output
(3, 4)
total: 188
per quarter (axis=0): [38 39 51 60] (4,)
per store   (axis=1): [57 38 93] (3,)
best quarter per store: [3 2 3]
keepdims: (3, 1)
```

```widget
numpy-axes
```

The same rule applies to every aggregation: `mean`, `std`, `min`, `max`, `argmax`, `any`, `all`, `cumsum`. It also applies in **Pandas**: `df.mean()` defaults to `axis=0` and gives one value per column, while `df.mean(axis=1)` gives one per row. For higher dimensions the rule still holds. In an image batch of shape `(32, 28, 28, 3)`, `mean(axis=(1, 2))` averages over height and width, leaving shape `(32, 3)`: the mean colour of each image.

`keepdims=True` keeps the collapsed axis with length 1. That is useful for broadcasting the result back against the original array, for example to compute each store's share of its own total (next chapter).

## Combining and splitting arrays

```python
import numpy as np

a = np.array([[1, 2], [3, 4]])
b = np.array([[5, 6]])

print(np.concatenate([a, b], axis=0))        # stack rows: shapes (2,2)+(1,2) -> (3,2)
print(np.concatenate([a, a], axis=1))        # side by side: (2,2)+(2,2) -> (2,4)
print(np.vstack([a, b]).shape, np.hstack([a, a]).shape)

x, y = np.array([1, 2, 3]), np.array([10, 20, 30])
print(np.stack([x, y]).shape, np.stack([x, y], axis=1).shape)   # NEW axis
print(np.column_stack([x, y]))

parts = np.split(np.arange(9), 3)
print(parts)
left, right = np.hsplit(np.arange(8).reshape(2, 4), 2)
print(left.tolist(), right.tolist())
```

```output
[[1 2]
 [3 4]
 [5 6]]
[[1 2 1 2]
 [3 4 3 4]]
(3, 2) (2, 4)
(2, 3) (3, 2)
[[ 1 10]
 [ 2 20]
 [ 3 30]]
[array([0, 1, 2]), array([3, 4, 5]), array([6, 7, 8])]
[[0, 1], [4, 5]] [[2, 3], [6, 7]]
```

- `concatenate` joins along an **existing** axis. All other dimensions must match.
- `stack` creates a **new** axis. All inputs must have the same shape.
- `column_stack` turns 1-D arrays into the columns of a 2-D array: a common way to build a feature matrix.

> [!WARNING]
> Every concatenation allocates a new array and copies the data. **Never grow an array inside a loop** (`arr = np.append(arr, x)`): that is O(n²). Collect the pieces in a Python list, then call `np.concatenate` or `np.array` once at the end.

## Examples

### Basic: summarising exam scores

```python
import numpy as np

# rows = students, columns = 3 exams
scores = np.array([[72, 85, 90],
                   [55, 61, 58],
                   [88, 92, 95],
                   [40, 75, 66]])

print("mean per exam:", scores.mean(axis=0).round(1))
print("mean per student:", scores.mean(axis=1).round(1))
passed_all = (scores >= 60).all(axis=1)
print("passed every exam:", passed_all, "->", passed_all.sum(), "students")
print("best student:", scores.mean(axis=1).argmax())
```

```output
mean per exam: [63.8 78.2 77.2]
mean per student: [82.3 58.  91.7 60.3]
passed every exam: [ True False  True False] -> 2 students
best student: 2
```

### Intermediate: masks on two columns

Which houses are both large and close to the centre, and how do their prices compare with the rest?

```python
import numpy as np

data = np.loadtxt("houses.csv", delimiter=",", skiprows=1, usecols=(1, 2, 3, 4, 5))
area, bedrooms, age, distance, price = data.T          # unpack the columns (views)

big_and_central = (bedrooms >= 3) & (distance < 10)
print(f"{big_and_central.sum()} of {len(price)} houses match")
print(f"mean price: matching {price[big_and_central].mean():.1f}k vs others {price[~big_and_central].mean():.1f}k")

label = np.where(big_and_central, "target", "other")    # vectorised if/else
print(label[:6])
print(np.unique(label, return_counts=True))
```

```output
27 of 120 houses match
mean price: matching 402.5k vs others 292.8k
['other' 'other' 'other' 'other' 'other' 'other']
(array(['other', 'target'], dtype='<U6'), array([93, 27]))
```

The matching houses cost about 110k more on average. That does **not** show that being central adds 110k: houses with more bedrooms are also bigger, and size drives price. Separating such effects needs a model that adjusts for several variables at once (regression, Phase 15). `data.T` turns the `(120, 5)` matrix into 5 rows, so tuple unpacking hands out one column each, all as views with no copying. `np.where(cond, a, b)` is the vectorised form of `a if cond else b`.

### Real-world Data Science: exploring the housing data as arrays

A first look at a numeric dataset, using only this chapter's tools: per-column summaries with `axis=0`, ranking with `argsort`, element-wise arithmetic, and a group comparison with masks.

```python
import numpy as np

cols = ["area_sqm", "bedrooms", "age_years", "distance_km", "price_k"]
X = np.loadtxt("houses.csv", delimiter=",", skiprows=1, usecols=(1, 2, 3, 4, 5))
ids = np.loadtxt("houses.csv", delimiter=",", skiprows=1, usecols=0, dtype=str)
print("shape:", X.shape)

# 1. Column summaries: axis=0 collapses the 120 rows -> one value per column
stats = np.vstack([X.mean(axis=0), X.std(axis=0), X.min(axis=0), X.max(axis=0)])
print(f"{'':<12}{'mean':>8}{'std':>8}{'min':>8}{'max':>8}")
for name, (mean, std, lo, hi) in zip(cols, stats.T):
    print(f"{name:<12}{mean:>8.1f}{std:>8.1f}{lo:>8.1f}{hi:>8.1f}")

# 2. Price per square metre (element-wise) and the 3 most expensive houses per sqm
area, price = X[:, 0], X[:, 4]
ppsqm = price * 1000 / area
top = np.argsort(ppsqm)[::-1][:3]
for i in top:
    print(f"{ids[i]}: {ppsqm[i]:,.0f} per sqm (area {area[i]:.0f}, price {price[i]:.0f}k, {X[i, 3]:.1f} km out)")

# 3. Group comparison: median price by number of bedrooms
for b in np.unique(X[:, 1]).astype(int):
    in_group = X[:, 1] == b
    print(f"{b} bedrooms: n={in_group.sum():>3}, median price {np.median(price[in_group]):.0f}k")
```

```output
shape: (120, 5)
                mean     std     min     max
area_sqm       128.1    44.9    50.0   205.0
bedrooms         3.7     1.4     1.0     6.0
age_years       35.8    22.4     0.0    79.0
distance_km     13.9     6.9     1.5    25.8
price_k        317.5   126.6    38.0   572.0
H65: 3,380 per sqm (area 50, price 169k, 6.8 km out)
H22: 3,177 per sqm (area 62, price 197k, 10.7 km out)
H90: 3,161 per sqm (area 56, price 177k, 5.3 km out)
1 bedrooms: n=  5, median price 120k
2 bedrooms: n= 25, median price 169k
3 bedrooms: n= 21, median price 254k
4 bedrooms: n= 34, median price 341k
5 bedrooms: n= 22, median price 422k
6 bedrooms: n= 13, median price 514k
```

Three observations, each worth checking further:

- The highest price **per square metre** belongs to the **smallest** houses: total price grows less than proportionally with area.
- The median price rises steadily with bedrooms.
- The 1-bedroom group contains only 5 houses, so its median is fragile. Always report group sizes next to group statistics.

In Phase 7, Pandas replaces the manual column bookkeeping (`cols`, `ids`, index positions) with named columns, and the loop in step 3 becomes `df.groupby("bedrooms")["price_k"].median()`.

## Comparisons with other languages

| Concept | NumPy | C# | JavaScript |
| --- | --- | --- | --- |
| Typed numeric array | `np.array(xs, dtype=np.float64)` | `double[]` | `Float64Array` |
| Multi-dimensional | `shape=(3, 4)`, `m[i, j]` | `double[3, 4]`, `m[i, j]` | arrays of arrays |
| Element-wise maths | `a * 2 + b` | LINQ `Select`/`Zip`, or `Vector<T>` | `map` |
| Filter | `a[a > 0]` | `a.Where(x => x > 0)` | `a.filter(x => x > 0)` |
| Slice semantics | **view** (shared memory) | `Span<T>` / `ArraySegment` (view) | `subarray` (view) vs `slice` (copy) |
| Sort indices | `np.argsort(a)` | `Array.Sort(keys, items)` | manual |
| Reshape | `a.reshape(3, -1)` | manual | manual |

## Common mistakes

1. **Using `and`/`or`/`not` with arrays** instead of `&`/`|`/`~`, and forgetting the parentheses around each comparison.
2. **Assuming slices are copies.** Modifying a slice changes the original array; use `.copy()`.
3. **Confusing `(n,)` with `(n, 1)`.** Check `.shape` whenever an operation fails or gives a surprising result.
4. **`m[[0, 2], [1, 3]]` expecting a sub-grid**: it selects pairs. Use `np.ix_` or two separate steps.
5. **Mixed types silently changing the dtype**, so that one string turns the whole array into strings, and `None` produces `object` dtype.
6. **Lossy casts** (`astype(int)` truncates; overflow wraps around) with no warning.
7. **Growing arrays in loops** with `np.append`. Collect in a list, then concatenate once.
8. **`np.arange` with float steps.** Use `np.linspace`.
9. **Mixing up axis 0 and 1.** Remember: the axis you pass is the one that disappears.
10. **`from numpy import *`**, which silently replaces Python's `sum`, `min`, `max`, `abs`, `round`, `any` and `all`.

## Under the hood

- **One buffer plus metadata.** An `ndarray` is a small header (dtype, shape, strides, flags, a pointer to the data) that points into a data buffer. Many arrays can share one buffer, and `.base` refers to the array that owns the memory.
- **Strides make views free.** A slice `a[::2]` doubles the stride; a transpose swaps the strides. No data moves. That is why slicing and `.T` are O(1).
- **Contiguity.** "C-contiguous" (row-major) means the last axis is adjacent in memory. Operations along contiguous memory are faster because of CPU caching, which is why iterating over rows of a C-ordered array beats iterating over columns. Fortran order (`order="F"`) is column-major.
- **Fancy and boolean indexing copy**, because the selected elements are not evenly spaced in memory and cannot be described with strides.

```python
import numpy as np

a = np.arange(12, dtype=np.int64).reshape(3, 4)
v = a[:, ::2]
t = a.T
print(a.strides, v.strides, t.strides)
print(v.base is a, t.base is a, a[[0, 1]].base is a)
print(a.flags["C_CONTIGUOUS"], t.flags["C_CONTIGUOUS"], t.flags["F_CONTIGUOUS"])
```

```output
(32, 8) (32, 16) (8, 32)
False False False
True False True
```

## Interview questions

1. **Why is NumPy faster than Python lists?** Contiguous typed memory, no per-element type checks, and vectorised loops in compiled C (often SIMD) instead of the interpreter.
2. **What are `shape`, `ndim`, `size` and `dtype`?** The length of each dimension, the number of dimensions, the total number of elements, and the element type.
3. **What is the difference between a view and a copy? Which operations return which?** A view shares memory with the original; a copy owns its data. Basic slicing, `reshape` (usually), `ravel` (when possible) and `.T` return views; fancy and boolean indexing, `flatten` and `copy` return copies.
4. **Explain `axis=0` versus `axis=1`.** The aggregation collapses the given axis: `axis=0` combines rows (one result per column), and `axis=1` combines columns (one result per row).
5. **How do you select rows where two conditions hold?** `a[(cond1) & (cond2)]`: element-wise operators, with each comparison in parentheses.
6. **What does `reshape(-1, 1)` do, and why is it needed in scikit-learn?** It converts a 1-D array of shape `(n,)` into a column matrix of shape `(n, 1)`, because estimators expect a 2-D `X` of shape (samples, features).
7. **What is the difference between `concatenate` and `stack`?** `concatenate` joins along an existing axis; `stack` creates a new axis.

## Summary

- `import numpy as np`. The `ndarray` is a fixed-size, single-dtype, n-dimensional block of memory, which makes it fast.
- Inspect arrays with `.shape`, `.ndim`, `.size` and `.dtype`. Watch for dtype surprises: mixed types, `None`, lossy casts.
- Create arrays with `np.array`, `zeros`, `ones`, `full`, `arange`, `linspace`, `eye`, a random generator, or `loadtxt`.
- Index with `a[i, j]`. Slices are **views**; boolean masks (`a[(a > x) & (a < y)]`) and fancy indexing (`a[[0, 3]]`) return **copies**.
- Use `reshape` (with `-1`), `.T`, `ravel` and `flatten` to change shapes. `(n,)`, `(n, 1)` and `(1, n)` are different.
- **The axis you pass is the axis that disappears**: `sum(axis=0)` gives one value per column, `sum(axis=1)` one per row. The same rule applies in Pandas.
- Combine arrays with `concatenate`/`vstack`/`hstack` (existing axis) or `stack` (new axis). Never grow arrays in a loop.

**Next:** vectorisation, broadcasting, random numbers, linear algebra and performance.
