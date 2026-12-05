```python
import numpy as np
```

## Creating arrays

```python
np.array([1, 2, 3])                 # from a list
np.zeros((2, 3)); np.ones(5); np.full((2, 2), 7)
np.arange(0, 10, 2)                 # [0 2 4 6 8]
np.linspace(0, 1, 5)                # [0.   0.25 0.5  0.75 1.  ]
np.eye(3)                           # identity
rng = np.random.default_rng(42)     # reproducible generator
rng.normal(loc=0, scale=1, size=(3, 2)); rng.integers(0, 10, size=5)
```

## Inspecting

| Attribute | Meaning |
|---|---|
| `a.shape` | tuple of dimension sizes, e.g. `(3, 4)` |
| `a.ndim` | number of dimensions |
| `a.size` | total number of elements |
| `a.dtype` | element type, e.g. `int64`, `float64` |

## Indexing

```python
a[0], a[-1], a[1:4]          # 1-D
m[1, 2], m[:, 0], m[0, :]    # 2-D: row 1 col 2; first column; first row
a[a > 0]                     # boolean mask
a[[0, 2, 4]]                 # fancy indexing (returns a copy)
np.where(a > 0, a, 0)        # vectorised if/else
```

## Shape manipulation

```python
a.reshape(2, -1)      # -1 = infer
a.ravel()             # flatten (view if possible); a.flatten() always copies
a.T                   # transpose
np.concatenate([a, b], axis=0); np.vstack([a, b]); np.hstack([a, b])
a[:, np.newaxis]      # add a dimension → column vector
```

## Maths

```python
a + b, a * b, a ** 2          # element-wise
a @ b                         # matrix multiplication (np.matmul)
np.dot(u, v)                  # dot product
a.sum(), a.mean(axis=0), a.std(ddof=1), a.min(), a.argmax()
np.sqrt(a), np.exp(a), np.log(a), np.abs(a)
np.nanmean(a)                 # ignore NaN
np.cumsum(a); np.percentile(a, 90)
np.linalg.inv(M); np.linalg.solve(A, b); np.linalg.eig(M)
```

## Broadcasting rules

1. Align shapes on the right. 2. Dimensions are compatible if equal or one is 1. 3. Missing leading dimensions count as 1.

`(3, 4) + (4,)` ✓ → `(3, 4)` · `(3, 1) + (1, 4)` ✓ → `(3, 4)` · `(3, 4) + (3,)` ✗
