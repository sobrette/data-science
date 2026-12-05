## What, why and how

**What.** The previous chapter covered how to build and slice arrays. This one covers how to **compute** with them:

- **element-wise operations** and **vectorisation**
- **broadcasting**: arithmetic between arrays of different shapes
- **universal functions** (ufuncs) and **aggregations**
- **random numbers** and reproducible seeds
- **missing values** (`NaN`)
- **linear algebra**: dot products and matrix multiplication
- **views versus copies**, **memory layout**, **numerical precision** and **performance**

**Why.** These are the operations underneath all of Data Science:

- **Standardising features** is broadcasting.
- **A linear model's prediction** is a matrix multiplication (`X @ w`).
- **Loss functions** are vectorised expressions followed by an aggregation.
- **Simulations and bootstrapping** need random generators.
- **Missing values and floating-point precision** quietly break naive code.

**How.** Each concept is shown first on tiny arrays, where you can check the result in your head, and then applied to a Data Science task. The broadcasting widget lets you test the shape rules interactively.

> [!NOTE]
> As in the previous chapter, the outputs come from 64-bit NumPy 1.26. In the browser playground, the default integer dtype is `int32`.

## Element-wise operations

Arithmetic and comparison operators work **element by element** on arrays of the same shape:

```python
import numpy as np

price = np.array([10.0, 20.0, 30.0])
qty = np.array([3, 0, 2])

print(price * qty)               # revenue per line
print(price + 1, price / 4, price ** 2)
print(price > 15, qty == 0)
print(-price, abs(np.array([-2, 3])))
print((price * qty).sum())
```

```output
[30.  0. 60.]
[11. 21. 31.] [2.5 5.  7.5] [100. 400. 900.]
[False  True  True] [False  True False]
[-10. -20. -30.] [2 3]
90.0
```

Arrays with incompatible shapes raise an error instead of silently truncating as `zip` would:

```python
import numpy as np

try:
    np.array([1, 2, 3]) + np.array([1, 2])
except ValueError as e:
    print("ValueError:", e)
```

```output
ValueError: operands could not be broadcast together with shapes (3,) (2,) 
```

## Vectorization

**Vectorisation** means expressing a computation as whole-array operations instead of explicit Python loops. It is faster, because the loop runs in C, and usually clearer, because it reads like the mathematical formula.

Here is the mean squared error between predictions and targets, computed three ways:

```python
import numpy as np
import time

rng = np.random.default_rng(1)
y = rng.normal(size=1_000_000)
y_hat = y + rng.normal(scale=0.5, size=y.size)

t0 = time.perf_counter()
total = 0.0
for a, b in zip(y, y_hat):           # 1. Python loop over NumPy scalars
    total += (a - b) ** 2
mse_loop = total / len(y)
t1 = time.perf_counter()
mse_vec = ((y - y_hat) ** 2).mean()   # 2. vectorised
t2 = time.perf_counter()
mse_np = np.mean(np.square(y - y_hat))  # 3. the same, spelled with ufuncs

print(round(mse_loop, 6) == round(mse_vec, 6) == round(mse_np, 6))
print(f"mse = {mse_vec:.4f}")
print(f"loop/vectorised time ratio: ~{(t1 - t0) / (t2 - t1):.0f}x")
```

```output
True
mse = 0.2498
loop/vectorised time ratio: ~...x
```

The formula MSE = (1/n) Σ (yᵢ − ŷᵢ)² maps directly onto `((y - y_hat) ** 2).mean()`. The MSE is about 0.25 because the noise added had a standard deviation of 0.5, and 0.5² = 0.25.

> [!TIP]
> Thinking in vectors is the main skill this chapter teaches. When you write `for i in range(len(arr))` over NumPy data, stop and ask which whole-array operation does the same thing. `np.where` replaces if/else, boolean masks replace filters, `cumsum` replaces running totals, and `axis=` replaces nested loops.

### Replacing if/else: `np.where`, `np.select`, `np.clip`

```python
import numpy as np

amount = np.array([5.0, 45.0, 120.0, 900.0])

fee = np.where(amount > 100, amount * 0.01, 1.0)       # if/else
band = np.select([amount < 10, amount < 100, amount < 500],
                 ["tiny", "small", "medium"], default="large")   # if/elif/else
capped = np.clip(amount, 10, 500)                      # bound to a range

print(fee)
print(band)
print(capped)
```

```output
[1.  1.  1.2 9. ]
['tiny' 'small' 'medium' 'large']
[ 10.  45. 120. 500.]
```

## Broadcasting

**Broadcasting** lets NumPy combine arrays of **different shapes** by virtually stretching the smaller one, without copying any data. You have already used the simplest case: `price * 1.2` broadcasts the scalar 1.2 across every element.

### The rules

Compare the two shapes **from the right** (the trailing dimensions), one dimension at a time. Two dimensions are compatible when:

1. they are **equal**, or
2. one of them is **1**, in which case it is stretched to match the other.

If one shape has fewer dimensions, it is padded with 1s **on the left**. If any pair of dimensions is incompatible, NumPy raises `ValueError: operands could not be broadcast together`.

| A | B | Aligned from the right | Result |
| --- | --- | --- | --- |
| `(3, 4)` | `()` (scalar) | `(3, 4)` vs `(1, 1)` | `(3, 4)` |
| `(3, 4)` | `(4,)` | `(3, 4)` vs `(1, 4)` | `(3, 4)`: the row is repeated down |
| `(3, 4)` | `(3, 1)` | `(3, 4)` vs `(3, 1)` | `(3, 4)`: the column is repeated across |
| `(3, 1)` | `(1, 4)` | both stretch | `(3, 4)`: an "outer" operation |
| `(3, 4)` | `(3,)` | `(3, 4)` vs `(1, 3)` | **error**: 4 ≠ 3 |

```widget
broadcasting
```

### Broadcasting in practice

```python
import numpy as np

sales = np.array([[10, 12, 15, 20],     # 3 stores x 4 quarters
                  [ 8,  9, 11, 10],
                  [20, 18, 25, 30]])

quarter_weights = np.array([1.0, 1.0, 1.1, 1.3])          # shape (4,)
print(sales * quarter_weights)                             # (3,4) * (4,) -> each row

store_totals = sales.sum(axis=1, keepdims=True)            # shape (3, 1)
print((sales / store_totals).round(2))                     # (3,4) / (3,1) -> each column

try:
    sales / sales.sum(axis=1)                              # shape (3,): misaligned!
except ValueError as e:
    print("ValueError:", e)
```

```output
[[10.  12.  16.5 26. ]
 [ 8.   9.  12.1 13. ]
 [20.  18.  27.5 39. ]]
[[0.18 0.21 0.26 0.35]
 [0.21 0.24 0.29 0.26]
 [0.22 0.19 0.27 0.32]]
ValueError: operands could not be broadcast together with shapes (3,4) (3,) 
```

The second result is each store's quarterly share of its own annual total, so each row sums to 1. Without `keepdims=True`, the totals have shape `(3,)`, which aligns with the **columns** (length 4) and fails. That is lucky: if the array had been square, it would have silently divided by the wrong totals. `keepdims=True` (or `[:, np.newaxis]`) is the fix.

### Standardising features: the classic use

Standardisation (z-scores) puts every feature on the same scale: z = (x − mean) / std, computed **per column**:

```python
import numpy as np

X = np.array([[150.0, 3, 20],
              [ 80.0, 2,  5],
              [200.0, 4, 40],
              [ 95.0, 2, 12]])        # area, bedrooms, age

mu = X.mean(axis=0)                     # shape (3,): one mean per column
sigma = X.std(axis=0)                   # shape (3,)
Z = (X - mu) / sigma                    # (4,3) - (3,) and / (3,): broadcast across rows

print(mu, sigma.round(2))
print(Z.round(2))
print(Z.mean(axis=0).round(10), Z.std(axis=0))
```

```output
[131.25   2.75  19.25] [47.48  0.83 13.1 ]
[[ 0.39  0.3   0.06]
 [-1.08 -0.9  -1.09]
 [ 1.45  1.51  1.58]
 [-0.76 -0.9  -0.55]]
[ 0. -0.  0.] [1. 1. 1.]
```

After standardisation, every column has mean 0 and standard deviation 1. (`-0.` is a negative floating-point zero, a harmless artefact of rounding.) This one line, `(X - mu) / sigma`, is what scikit-learn's `StandardScaler.transform` does.

### Pairwise distances: an outer operation

Adding axes with `np.newaxis` (or `None`) turns two lists of points into a full pairwise grid. Nearest-neighbour and clustering algorithms use this constantly:

```python
import numpy as np

points = np.array([[0.0, 0.0], [3.0, 4.0], [6.0, 8.0]])     # (3, 2)
diff = points[:, np.newaxis, :] - points[np.newaxis, :, :]   # (3,1,2) - (1,3,2) -> (3,3,2)
dist = np.sqrt((diff ** 2).sum(axis=-1))                     # (3,3)
print(diff.shape)
print(dist)
```

```output
(3, 3, 2)
[[ 0.  5. 10.]
 [ 5.  0.  5.]
 [10.  5.  0.]]
```

> [!WARNING]
> Broadcasting is **virtual** for the inputs, but the **result** is real. A `(100_000, 1)` array combined with a `(1, 100_000)` array produces 10¹⁰ elements (80 GB of `float64`). Check the result's shape before computing pairwise operations on large data.

## Universal functions

A **ufunc** is a function that operates element-wise, in compiled code, with broadcasting:

| Category | Examples |
| --- | --- |
| Arithmetic | `np.add`, `np.subtract`, `np.multiply`, `np.divide`, `np.power`, `np.mod` |
| Exponents and logs | `np.exp`, `np.log`, `np.log1p`, `np.log10`, `np.sqrt` |
| Rounding | `np.round`, `np.floor`, `np.ceil`, `np.trunc` |
| Trigonometry | `np.sin`, `np.cos`, `np.arctan2` |
| Comparison | `np.maximum`, `np.minimum`, `np.isclose` |
| Floating point | `np.isnan`, `np.isinf`, `np.isfinite` |

```python
import numpy as np

x = np.array([0.0, 1.0, 9.0, 99.0])
print(np.sqrt(x))
print(np.log1p(x).round(3))                 # log(1 + x): safe at 0, common for skewed data
print(np.exp(np.array([0.0, 1.0])).round(4))
print(np.maximum(x, 5))                     # element-wise max against 5
print(np.add(x, 1), x + 1)                  # operators call ufuncs

with np.errstate(divide="ignore", invalid="ignore"):
    print(np.log(np.array([1.0, 0.0, -1.0])))
```

```output
[0.         1.         3.         9.94987437]
[0.    0.693 2.303 4.605]
[1.     2.7183]
[ 5.  5.  9. 99.]
[  1.   2.  10. 100.] [  1.   2.  10. 100.]
[  0. -inf  nan]
```

Note that `np.log(0)` gives `-inf` and `np.log(-1)` gives `nan`, each with a warning instead of an exception. `np.errstate` silences those warnings locally. Python's `math.log(0)` would raise `ValueError`.

> [!WARNING]
> `math.sqrt(arr)` fails for arrays: the `math` module works on single numbers only. Use the `np.` version for arrays.

## Aggregation functions

Aggregations reduce an array (or one axis of it) to summary values:

```python
import numpy as np

x = np.array([[4, 9, 2],
              [7, 1, 8]])

print(x.sum(), x.min(), x.max(), x.mean(), x.std().round(3))
print(x.sum(axis=0), x.max(axis=1), x.argmin(axis=1))
print(np.median(x), np.percentile(x, [25, 75]))
print(np.cumsum([1, 2, 3, 4]), np.diff([1, 4, 9, 16]))
print(x.any(), (x > 8).any(axis=0), (x > 0).all())
```

```output
31 1 9 5.166666666666667 3.023
[11 10 10] [9 8] [2 1]
5.5 [2.5  7.75]
[ 1  3  6 10] [3 5 7]
True [False  True False] True
```

> [!WARNING]
> **`np.std` uses the population formula** (divide by n) by default, while `pandas.Series.std()` and Python's `statistics.stdev` use the **sample** formula (divide by n − 1). Pass `ddof=1` to NumPy to get the sample standard deviation. Different tools give different answers on the same data, and it surprises everyone at least once:

```python
import numpy as np
import statistics

data = [2, 4, 4, 4, 5, 5, 7, 9]
print(np.std(data), np.std(data, ddof=1).round(4), round(statistics.stdev(data), 4))
```

```output
2.0 2.1381 2.1381
```

Phase 12 explains when each formula is appropriate.

## Random number generation

NumPy's modern API is the **`Generator`**, created with `np.random.default_rng(seed)`:

```python
import numpy as np

rng = np.random.default_rng(42)

print(rng.random(3).round(3))                         # uniform [0, 1)
print(rng.integers(1, 7, size=10))                    # dice: 1..6 (high is exclusive)
print(rng.normal(loc=0, scale=1, size=3).round(3))    # Gaussian
print(rng.choice(["A", "B", "C"], size=5, p=[0.5, 0.3, 0.2]))
print(rng.permutation(5))
```

```output
[0.774 0.439 0.859]
[1 5 2 1 4 6 5 5 5 5]
[-0.017 -0.853  0.879]
['C' 'B' 'C' 'A' 'A']
[1 0 4 3 2]
```

Common distributions: `random`, `uniform`, `integers`, `normal`, `binomial`, `poisson`, `exponential`, `choice` (sampling with or without replacement, optionally weighted), `shuffle` and `permutation`. Phase 11 explains the distributions themselves.

> [!COMPARE]
> Older code uses the **legacy** global API: `np.random.seed(0)` followed by `np.random.rand()` or `np.random.randn()`. It still works but is discouraged. One global state shared by all code makes reproducibility fragile, because any library that draws a random number shifts your sequence. A `Generator` object is like a C# `new Random(seed)` instance: local, explicit, and passed to whatever needs it.

## Reproducibility and random seeds

The same seed always gives the same sequence. A fresh unseeded generator gives different numbers on every run:

```python
import numpy as np

a = np.random.default_rng(7).normal(size=3)
b = np.random.default_rng(7).normal(size=3)
c = np.random.default_rng().normal(size=3)              # unseeded
print(np.array_equal(a, b), np.array_equal(a, c))

def bootstrap_mean(data, n_boot, rng):
    """Resample with replacement n_boot times; return the bootstrap means."""
    idx = rng.integers(0, len(data), size=(n_boot, len(data)))   # all resamples at once
    return data[idx].mean(axis=1)

data = np.array([12.0, 15.0, 9.0, 30.0, 11.0, 14.0, 10.0, 13.0])
means = bootstrap_mean(data, 10_000, np.random.default_rng(0))
print(f"sample mean {data.mean():.2f}, 95% bootstrap interval {np.percentile(means, [2.5, 97.5]).round(2)}")
```

```output
True False
sample mean 14.25, 95% bootstrap interval [11.   19.12]
```

The interval is not symmetric around 14.25: the single large value (30.0) stretches the upper end, because resamples that contain it several times have much higher means. The bootstrap function is fully vectorised: it draws all 10,000 × 8 resample indices in one call, gathers them with fancy indexing, and averages along `axis=1`. It also **takes the generator as a parameter** instead of seeding inside. Callers control reproducibility, and tests can pass a fixed seed.

## Missing numerical values

NumPy represents missing floats as **`np.nan`** (Not a Number), an IEEE 754 floating-point value with unusual behaviour:

```python
import numpy as np

x = np.array([1.0, np.nan, 3.0])

print(np.nan == np.nan, np.isnan(x))          # NaN is not equal to anything, even itself
print(x.sum(), x.mean(), x.max())             # NaN propagates
print(np.nansum(x), np.nanmean(x), np.nanmax(x))
print(x[~np.isnan(x)])                        # drop the missing values
print(np.where(np.isnan(x), np.nanmean(x), x))   # impute with the mean
print(np.isnan(x).sum(), "missing")
```

```output
False [False  True False]
nan nan nan
4.0 2.0 3.0
[1. 3.]
[1. 2. 3.]
1 missing
```

Key points:

- **Test with `np.isnan(x)`**, never `x == np.nan`, which is always False.
- **NaN propagates** through arithmetic and aggregations. One missing value turns `sum` into `nan`. Use the `nan*` variants (`nansum`, `nanmean`, `nanstd`, `nanpercentile`) or drop or impute first.
- **NaN is a float.** Integer arrays cannot hold it, which is why integer data with gaps becomes float.
- Pandas builds on this but **skips NaN by default** in aggregations (`df.mean()`), the opposite of NumPy's default (Phase 7).

## Matrix operations

### Dot products

The dot product of two vectors is the sum of their element-wise products. It is the most important single operation in machine learning: a linear model's prediction is the dot product of features and weights, and similarity search uses dot products of embeddings.

```python
import numpy as np

features = np.array([120.0, 3.0, 15.0])      # area, bedrooms, age
weights = np.array([2.5, 10.0, -1.2])
bias = 20.0

print(np.dot(features, weights) + bias)
print(features @ weights + bias)              # @ is the matrix multiplication operator
print((features * weights).sum() + bias)      # what the dot product means

a, b = np.array([1.0, 2.0, 2.0]), np.array([2.0, 0.0, 1.0])
cos_sim = a @ b / (np.linalg.norm(a) * np.linalg.norm(b))
print(np.linalg.norm(a), round(cos_sim, 4))
```

```output
332.0
332.0
332.0
3.0 0.5963
```

`np.linalg.norm` gives a vector's length, and the **cosine similarity** (the dot product divided by both lengths) measures how similar two vectors' directions are. It is used for text embeddings and recommender systems (Phases 16–18).

## Matrix multiplication

Matrix multiplication `A @ B` computes the dot product of every **row of A** with every **column of B**. The shapes must align on the inner dimension: `(m, n) @ (n, p) → (m, p)`.

```python
import numpy as np

X = np.array([[120.0, 3, 15],       # 4 houses x 3 features
              [ 80.0, 2, 40],
              [200.0, 5,  2],
              [ 95.0, 2, 30]])
w = np.array([2.5, 10.0, -1.2])     # (3,)
b = 20.0

y_hat = X @ w + b                   # (4,3) @ (3,) -> (4,): one prediction per house
print(y_hat)

W = np.array([[2.5, 1.0],           # (3, 2): two models' weights side by side
              [10.0, 0.0],
              [-1.2, -2.0]])
print(X @ W)                        # (4,3) @ (3,2) -> (4,2)

try:
    W @ X
except ValueError as e:
    print("ValueError:", str(e)[:60] + "...")
```

```output
[332.  192.  567.6 241.5]
[[312.   90. ]
 [172.    0. ]
 [547.6 196. ]
 [221.5  35. ]]
ValueError: matmul: Input operand 1 has a mismatch in its core dimension...
```

> [!WARNING]
> `*` is **element-wise** multiplication, and `@` is **matrix** multiplication. With two square matrices, both work and give different answers, so a mix-up does not raise an error. MATLAB and R users get caught by this most often.

### Other linear algebra

```python
import numpy as np

A = np.array([[3.0, 1.0],
              [1.0, 2.0]])
b = np.array([9.0, 8.0])

x = np.linalg.solve(A, b)                  # solve A x = b (better than inv(A) @ b)
print(x, np.allclose(A @ x, b))
print(np.linalg.inv(A).round(3))
print(round(np.linalg.det(A), 6))
vals, vecs = np.linalg.eigh(A)             # eigen-decomposition of a symmetric matrix
print(vals.round(4))
print(A.T, np.trace(A))
```

```output
[2. 3.] True
[[ 0.4 -0.2]
 [-0.2  0.6]]
5.0
[1.382 3.618]
[[3. 1.]
 [1. 2.]] 5.0
```

These are the building blocks of linear regression (the normal equation), PCA (eigenvectors of the covariance matrix) and many other methods. Phase 11 covers the mathematics.

## Array views versus copies

The previous chapter showed that slices are views. Here is the full picture, because view/copy mistakes cause bugs that are hard to find:

| Operation | Result |
| --- | --- |
| Basic slicing `a[1:5]`, `a[:, 0]` | **view** |
| `.T`, `reshape` (when possible), `ravel` (when possible), `view()` | **view** |
| Boolean indexing `a[mask]`, fancy indexing `a[[0, 2]]` | **copy** |
| Arithmetic `a + 1`, ufuncs, `flatten`, `copy()`, `astype` | **new array** |
| In-place operators `a += 1`, `a[...] = x`, `out=` arguments | **modify the existing array** |

```python
import numpy as np

a = np.arange(6, dtype=float)
b = a                  # same object (no copy at all)
c = a[::2]             # view
d = a[a > 2]           # copy
a += 100               # in place: affects a, b and the view c, but not d
print(b, c, d, sep="\n")

e = a                  # same object
a = a + 1              # rebinding: creates a new array; e still holds the old one
print(e[:2], a[:2])
```

```output
[100. 101. 102. 103. 104. 105.]
[100. 102. 104.]
[3. 4. 5.]
[100. 101.] [101. 102.]
```

`a += 1` modifies the array in place, while `a = a + 1` creates a new array and rebinds the name. This is the same name-versus-object model as Phase 2, applied to arrays.

## NumPy memory layout

Arrays are stored in **row-major (C) order** by default: the elements of each row are adjacent in memory. Processing data in memory order is faster because CPUs load memory in cache lines:

```python
import numpy as np
import time

m = np.random.default_rng(0).random((3000, 3000))
t0 = time.perf_counter(); r = m.sum(axis=1); t1 = time.perf_counter()
mt = np.asfortranarray(m)
t2 = time.perf_counter(); r2 = mt.sum(axis=1); t3 = time.perf_counter()
print(m.flags["C_CONTIGUOUS"], mt.flags["F_CONTIGUOUS"], np.allclose(r, r2))
print(f"{m.nbytes / 1e6:.0f} MB per copy")
```

```output
True True True
72 MB per copy
```

You rarely need to manage layout yourself, but it explains a few things:

- why some operations are faster along one axis than the other
- why `np.ascontiguousarray` appears in performance-critical code
- why passing a transposed (non-contiguous) array to some C libraries triggers a hidden copy

## Numerical precision

Floating-point numbers have finite precision (Phase 1). With large arrays and long computations, the effects add up:

```python
import numpy as np

print(0.1 + 0.2 == 0.3, np.isclose(0.1 + 0.2, 0.3))
print(np.finfo(np.float64).eps, np.finfo(np.float32).eps)

big = np.float32(16_777_216)          # 2**24
print(big + np.float32(1) == big)     # float32 cannot represent 2**24 + 1

x = np.full(10_000_000, 0.1, dtype=np.float32)
print(x.sum(), x.sum(dtype=np.float64).round(4))

with np.errstate(over="ignore"):      # silence the overflow warnings for this demo
    print(np.exp(np.array([1000.0])), np.int8(127) + np.int8(1))
```

```output
False True
2.220446049250313e-16 1.1920929e-07
True
999989.44 1000000.0149
[inf] -128
```

Lessons:

- **Compare floats with tolerance**: `np.isclose` and `np.allclose`.
- **`float32` has only about 7 significant digits.** Ten million additions of 0.1 in `float32` came out as 999,989.44 instead of 1,000,000. Accumulating in `float64` (`dtype=np.float64`) fixes the sum. The small remaining error (…0149) comes from 0.1 itself being stored as a `float32`.
- **Overflow** gives `inf` for floats and silently **wraps around** for fixed-size integers (`127 + 1 → -128` in `int8`). Python's own ints never overflow, but NumPy's do.
- **Numerically stable formulas matter**: compute softmax as `exp(x - x.max())`, and use `log1p` and `expm1` near zero. Libraries do this for you; when you write your own, do it too.

## NumPy performance optimization

In priority order:

1. **Vectorise.** Remove Python loops over elements; this is usually the 10–100× win.
2. **Avoid unnecessary copies and temporary arrays.** Use in-place operations (`a *= 2`, `np.add(a, b, out=a)`) for very large arrays.
3. **Choose dtypes deliberately.** `float32` halves memory and bandwidth; `int8` or `bool` for flags.
4. **Pre-allocate** (`np.empty(n)`) and fill, rather than appending.
5. **Use the right algorithm**: `np.searchsorted` instead of a linear scan, `np.bincount` and `np.unique` instead of dict counting, and `np.partition` when you need only the top k values.
6. **Measure before and after**: `%timeit` in Jupyter, or `time.perf_counter()`.
7. **When a loop is unavoidable** (each step depends on the previous one), consider **Numba** (`@njit`) or Cython. Both compile Python-like loops to machine code.

```python
import numpy as np

rng = np.random.default_rng(3)
categories = rng.integers(0, 5, size=1_000_000)
amounts = rng.exponential(scale=50, size=categories.size)

counts = np.bincount(categories)                            # counts per category
totals = np.bincount(categories, weights=amounts)           # sums per category: a vectorised group-by
print(counts)
print((totals / counts).round(2))

scores = rng.random(1_000_000)
top5 = np.argpartition(scores, -5)[-5:]                     # top 5 without a full sort
print(np.sort(scores[top5]).round(6)[::-1])
```

```output
[199461 199962 200391 200006 200180]
[49.93 50.05 49.87 50.09 50.  ]
[1.       0.999999 0.999999 0.999997 0.999996]
```

`np.bincount` with `weights=` is a fast group-by-sum when the group labels are small integers. Phase 7's `groupby` is the general, labelled version.

## Practical numerical computing projects

### Basic: a moving average without loops

```python
import numpy as np

daily = np.array([10, 12, 13, 12, 15, 20, 22, 21, 19, 25], dtype=float)
window = 3
kernel = np.ones(window) / window
moving = np.convolve(daily, kernel, mode="valid")          # mean of each 3-day window
print(moving.round(2))

c = np.cumsum(np.insert(daily, 0, 0))                     # the cumulative-sum trick
print(((c[window:] - c[:-window]) / window).round(2))
```

```output
[11.67 12.33 13.33 15.67 19.   21.   20.67 21.67]
[11.67 12.33 13.33 15.67 19.   21.   20.67 21.67]
```

Both produce the 8 complete 3-day averages of the 10 days. Pandas makes this `series.rolling(3).mean()` (Phase 7).

### Intermediate: Monte Carlo estimation of a business risk

A shop averages 40 orders a day, and order values are right-skewed. What is the probability that a 30-day month's revenue falls below a £55,000 target? Simulating 5,000 months gives the answer, with no closed-form maths needed:

```python
import numpy as np

rng = np.random.default_rng(2024)
n_months, days = 5_000, 30

orders = rng.poisson(lam=40, size=(n_months, days))          # orders per day
orders_per_month = orders.sum(axis=1)                        # shape (5000,)
values = rng.lognormal(mean=3.6, sigma=0.8, size=orders_per_month.sum())   # every order, flat
month_of_order = np.repeat(np.arange(n_months), orders_per_month)          # label each order
revenue = np.bincount(month_of_order, weights=values)        # vectorised group-by-sum

target = 55_000
print(f"simulated {values.size:,} orders; mean order value {values.mean():.2f}")
print(f"monthly revenue: mean {revenue.mean():,.0f}, 5th-95th percentile {np.percentile(revenue, 5):,.0f} - {np.percentile(revenue, 95):,.0f}")
print(f"P(revenue < {target:,}) = {(revenue < target).mean():.3f}")
```

```output
simulated 5,994,394 orders; mean order value 50.44
monthly revenue: mean 60,469, 5th-95th percentile 56,446 - 64,496
P(revenue < 55,000) = 0.009
```

The simulated mean order value, 50.44, matches the lognormal's theoretical mean e^(3.6 + 0.8²/2) ≈ 50.4: a quick sanity check on the simulation. Missing the target is rare (about 0.9% of months). With 5,000 simulated months, that estimate carries a Monte Carlo standard error of about ±0.13 percentage points. Simulate more months for more precision.

Every step is vectorised:

- `poisson` draws all 150,000 daily order counts at once, and `axis=1` sums them per month.
- `lognormal` draws one value for every simulated order in a single flat array.
- `np.repeat` labels each order with its month.
- `np.bincount(..., weights=...)` sums the values per month, a group-by in one call.
- `(revenue < target).mean()` converts a boolean array into a probability.

The flat layout matters: drawing a padded `(months × max_orders)` matrix instead would waste memory on orders that never happened.

### Real-world Data Science: linear regression from scratch with the normal equation

Linear regression finds weights **w** that minimise the squared error ‖X**w** − **y**‖². The solution satisfies the *normal equation* (XᵀX)**w** = Xᵀ**y**. With this chapter's tools, a complete multi-feature regression on the housing data takes a dozen lines:

```python
import numpy as np

cols = ["area_sqm", "bedrooms", "age_years", "distance_km"]
data = np.loadtxt("houses.csv", delimiter=",", skiprows=1, usecols=(1, 2, 3, 4, 5))
X_raw, y = data[:, :4], data[:, 4]

rng = np.random.default_rng(0)
idx = rng.permutation(len(y))                 # shuffle, then split 80/20
train, test = idx[:96], idx[96:]

mu, sigma = X_raw[train].mean(axis=0), X_raw[train].std(axis=0)    # fit on TRAIN only
def design(X):
    Z = (X - mu) / sigma                                           # broadcasting
    return np.column_stack([np.ones(len(Z)), Z])                   # add the intercept column

A, b = design(X_raw[train]), y[train]
w = np.linalg.solve(A.T @ A, A.T @ b)                              # normal equation
w_lstsq, *_ = np.linalg.lstsq(A, b, rcond=None)                    # the numerically safer solver
print("same solution:", np.allclose(w, w_lstsq))

pred = design(X_raw[test]) @ w
rmse = np.sqrt(np.mean((pred - y[test]) ** 2))
baseline = np.sqrt(np.mean((y[train].mean() - y[test]) ** 2))
r2 = 1 - np.sum((y[test] - pred) ** 2) / np.sum((y[test] - y[test].mean()) ** 2)

print(f"intercept: {w[0]:.1f}k")
for name, coef, s in zip(cols, w[1:], sigma):
    print(f"{name:<12} {coef:>7.1f}k per std ({s:.1f})  = {coef / s:>6.2f}k per unit")
print(f"test RMSE {rmse:.1f}k vs baseline {baseline:.1f}k, R^2 = {r2:.3f}")
```

```output
same solution: True
intercept: 311.8k
area_sqm       105.5k per std (45.4)  =   2.33k per unit
bedrooms        18.5k per std (1.4)  =  13.26k per unit
age_years      -21.1k per std (22.8)  =  -0.93k per unit
distance_km    -28.0k per std (6.8)  =  -4.11k per unit
test RMSE 18.6k vs baseline 115.9k, R^2 = 0.973
```

How to read the result:

- **Fit quality.** The model explains 97% of the price variance on houses it never saw, and cuts the error from 115.9k (predicting the mean) to 18.6k. The data is synthetic and was generated from a nearly linear rule, so real housing data will not fit this well.
- **Coefficients are "holding the other features fixed".** One extra square metre adds about 2.33k when bedrooms, age and distance stay the same. Each year of age costs about 0.93k, and each kilometre from the centre about 4.11k.
- **Compare with the one-feature model in Phase 5**, which gave 2.70k per square metre. Part of what area "explained" there is now credited to bedrooms. Area and bedrooms are strongly correlated (r ≈ 0.95, multicollinearity), so their individual coefficients are less stable than the predictions. Phase 15 covers this.
- **Leakage was avoided**: the standardisation statistics `mu` and `sigma` came from the training rows only.

## Comparisons with other languages

| Concept | NumPy | C# | JavaScript |
| --- | --- | --- | --- |
| Element-wise maths | `a * b + 1` | loops, LINQ `Zip`, `System.Numerics.Vector<T>` | `map` |
| Shape-mismatch rule | broadcasting | none (manual) | none (manual) |
| Matrix multiply | `A @ B` | Math.NET `A * B` | libraries (math.js) |
| Seeded RNG | `np.random.default_rng(seed)` | `new Random(seed)` | none built in (seedrandom library) |
| Missing value | `np.nan` (float) | `double.NaN`, `double?` | `NaN`, `null` |
| NaN-aware mean | `np.nanmean` | manual | manual |
| Overflow of fixed-size ints | wraps silently | wraps (or `checked` throws) | n/a (doubles) |

## Common mistakes

1. **Python loops over array elements** where a vectorised expression exists.
2. **Broadcasting along the wrong axis**: dividing a `(n, k)` array by a `(n,)` vector. Use `keepdims=True` or `[:, None]`.
3. **Accidentally creating a huge array** with an outer broadcast of two long vectors.
4. **`x == np.nan`**, which is always False. Use `np.isnan`.
5. **One NaN silently turning an aggregate into NaN.** Check with `np.isnan(x).any()` and use the `nan*` functions.
6. **`np.std` vs `pd.Series.std`**: ddof 0 vs ddof 1.
7. **`*` vs `@`**: element-wise vs matrix multiplication.
8. **Legacy global seeding** (`np.random.seed`) instead of passing `Generator` objects.
9. **Integer overflow** in small dtypes, and `float32` accumulation error.
10. **`np.linalg.inv(A) @ b`** instead of `np.linalg.solve(A, b)`, which is slower and less accurate.

## Under the hood

- **Ufunc machinery.** A ufunc looks up an inner loop compiled for the input dtypes (for example, `float64 × float64 → float64`), sets up an iterator over the broadcast shapes, and runs the loop in C, using SIMD instructions where available.
- **Broadcasting with zero strides.** A stretched dimension is implemented by setting its **stride to 0**, so the same memory is re-read. That is why broadcasting the inputs costs no memory. `np.broadcast_to` shows this directly.
- **BLAS/LAPACK.** `@`, `np.dot` and `np.linalg` call optimised linear-algebra libraries (OpenBLAS, MKL, Accelerate), which use multiple cores and cache blocking. A large matrix multiplication can run at close to the CPU's peak floating-point throughput.
- **Pairwise summation.** `np.sum` on floats uses pairwise summation, which has much smaller error growth than a naive running total. Python's `sum` uses Neumaier compensation since 3.12.

```python
import numpy as np

row = np.array([1, 2, 3], dtype=np.int64)
stretched = np.broadcast_to(row, (4, 3))
print(stretched.shape, stretched.strides, np.shares_memory(row, stretched))
print(np.add.nin, np.add.nout, np.add.types[:3])
```

```output
(4, 3) (0, 8) True
2 1 ['??->?', 'bb->b', 'BB->B']
```

The stride of 0 on the first axis means "re-read the same 3 numbers for every row".

## Interview questions

1. **What is vectorisation, and why is it faster?** Expressing computations as whole-array operations, executed in compiled loops without per-element interpreter overhead or type checks, often with SIMD.
2. **Explain the broadcasting rules. Can shapes `(5, 3)` and `(5,)` be broadcast together?** Align from the right; each pair of dimensions must be equal or contain a 1. `(5, 3)` vs `(1, 5)`: 3 ≠ 5, so no. Use `(5, 1)` (`[:, None]`).
3. **How do you standardise the columns of a matrix in NumPy?** `(X - X.mean(axis=0)) / X.std(axis=0)`: the `(k,)` statistics broadcast across the rows.
4. **What is the difference between `*` and `@`?** `*` multiplies element by element; `@` is matrix multiplication with inner-dimension alignment.
5. **How do you handle NaN in NumPy?** Detect with `np.isnan`; use `nanmean`/`nansum`; drop with a mask, or impute with `np.where`. Never compare with `== np.nan`.
6. **Why use `np.random.default_rng(seed)` instead of `np.random.seed`?** It creates an explicit local generator that is passed around instead of hidden global state, giving reliable reproducibility, independent streams and better algorithms.
7. **Why does `np.std` differ from `pandas.Series.std`?** NumPy defaults to `ddof=0` (population); Pandas defaults to `ddof=1` (sample).
8. **Why is `np.linalg.solve` preferred to computing an inverse?** It is faster and numerically more stable; explicit inverses amplify rounding error.

## Summary

- Arithmetic, comparisons and ufuncs work **element-wise** and in compiled code. **Vectorise** instead of looping, using `np.where`, `np.select` and `np.clip` for conditional logic.
- **Broadcasting**: align shapes from the right; dimensions must be equal or 1. Use `keepdims=True` or `[:, None]` to align with rows. Standardisation is `(X - X.mean(0)) / X.std(0)`.
- **Aggregations** take `axis=`. NumPy's `std` uses `ddof=0`.
- **Random numbers**: create `rng = np.random.default_rng(seed)` and pass it around.
- **NaN** propagates and never equals itself. Use `np.isnan` and the `nan*` functions.
- **Linear algebra**: `@` for dot and matrix products, `np.linalg.solve`, `norm` and `eigh`. Shapes must satisfy `(m, n) @ (n, p)`.
- Know **views vs copies**, in-place vs rebinding, **floating-point limits** (`isclose`, `float32` drift, integer overflow) and the performance checklist.

**Next (Phase 7):** Pandas, which builds labelled, heterogeneous tables on top of NumPy.
