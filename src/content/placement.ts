import type { Domain, PlacementQuestion } from '../types';

let n = 0;
const q = (domain: Domain, prompt: string, options: string[], correct: number, explanation: string, evidenceFor: string[] = [], code?: string): PlacementQuestion => ({
  id: `pl-${domain}-${++n}`,
  domain,
  prompt,
  code,
  options,
  correct,
  explanation,
  evidenceFor,
});

/**
 * Diagnostic question bank (~90 questions). "I don't know" is added by the UI to every question.
 * General programming questions deliberately provide NO evidence for Python chapters: SE experience is
 * recognised as transferable, but Python-specific chapters are only marked mastered by Python questions.
 */
export const PLACEMENT: PlacementQuestion[] = [
  // ───────── General programming (transferable skills, no chapter evidence) ─────────
  q('programming', 'What is the time complexity of looking up a key in a well-implemented hash map, on average?', ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)'], 0, 'Hash tables give average constant-time lookup.'),
  q('programming', 'Which data structure is LIFO?', ['Queue', 'Stack', 'Heap', 'Linked list'], 1, 'A stack pops the most recently pushed item first.'),
  q('programming', 'What does a pure function guarantee?', ['It runs in O(1)', 'Same inputs give the same output and it has no side effects', 'It cannot throw exceptions', 'It is always recursive'], 1, 'Purity = determinism + no side effects.'),
  q('programming', 'Binary search requires the input to be…', ['Hashed', 'Sorted', 'Unique', 'Stored in a linked list'], 1, 'Binary search halves a sorted range.'),
  q('programming', 'In version control, what does a merge conflict mean?', ['The repository is corrupted', 'Two branches changed the same lines differently', 'A file was deleted', 'The remote is unreachable'], 1, 'Git cannot automatically reconcile overlapping edits.'),
  q('programming', 'What is the main purpose of a unit test?', ['Measure performance in production', 'Verify a small unit of code behaves as expected in isolation', 'Deploy the code', 'Document the API'], 1, 'Unit tests check isolated behaviour.'),
  q('programming', 'Which HTTP method is conventionally idempotent and used to retrieve data?', ['POST', 'GET', 'PATCH', 'CONNECT'], 1, 'GET retrieves and should not change server state.'),
  q('programming', 'What is dependency injection primarily used for?', ['Speeding up loops', 'Decoupling a component from the concrete implementations it uses', 'Encrypting dependencies', 'Installing packages'], 1, 'DI passes collaborators in, improving testability and modularity.'),
  q('programming', 'Big-O of a nested loop where both loops run over n items?', ['O(n)', 'O(2n)', 'O(n²)', 'O(log n)'], 2, 'n × n iterations.'),
  q('programming', 'Which statement about recursion is true?', ['It always uses less memory than iteration', 'It needs a base case to terminate', 'It cannot return values', 'It only works on trees'], 1, 'Without a base case recursion never stops.'),

  // ───────── Python ─────────
  q('python', 'Which command runs a script named `analysis.py` with the Python interpreter from a terminal?', ['`run analysis.py`', '`python analysis.py`', '`py-run analysis`', '`./analysis`'], 1, 'Pass the script path to the interpreter (`python3` on many macOS/Linux systems, `py` on Windows also works).', ['p0-install-and-run']),
  q('python', 'Why should you prefer `python -m pip install pandas` over `pip install pandas`?', ['It is faster', 'It guarantees pip installs into the same interpreter that `python` runs', 'It skips dependencies', 'It installs globally for all users'], 1, 'Multiple Pythons can exist; `python -m pip` ties pip to that interpreter.', ['p0-pip-venv', 'p0-install-and-run']),
  q('python', 'After creating a venv with `python -m venv .venv` on macOS/Linux, how do you activate it?', ['`activate .venv`', '`source .venv/bin/activate`', '`python .venv`', '`venv on`'], 1, 'On Windows PowerShell it is `.venv\\Scripts\\Activate.ps1`.', ['p0-pip-venv']),
  q('python', 'In Jupyter you run cell 3 (`x = 10`), then cell 1 (`print(x * 2)`). What happens?', ['NameError, because cell 1 comes first in the notebook', 'It prints 20, because the kernel’s state depends on execution order, not cell order', 'It prints None', 'Jupyter refuses to run cells out of order'], 1, 'Kernel state reflects what has been executed — a source of hidden-state bugs.', ['p0-jupyter-and-projects']),
  q('python', 'What defines the body of an `if` statement in Python?', ['Curly braces', 'The `then` keyword', 'A colon followed by indented lines', 'A semicolon'], 2, 'Indentation is syntax in Python.', ['p1-syntax-variables']),
  q('python', 'What is printed?', ['`3.5`', '`3`', '`4`', '`3.0`'], 1, '`//` is floor division; with two ints the result is an int.', ['p1-operators', 'p1-core-types'], 'print(7 // 2)'),
  q('python', 'What does this print?', ['`True`', '`False`', 'It raises an error', '`0.30000000000000004`'], 1, 'Binary floating point: 0.1 + 0.2 is 0.30000000000000004.', ['p1-core-types'], 'print(0.1 + 0.2 == 0.3)'),
  q('python', 'What is the value of `x`?', ['`True`', '`"default"`', '`""`', '`None`'], 1, '`or` returns the first truthy operand; "" is falsy.', ['p1-operators'], 'x = "" or "default"'),
  q('python', 'What does `"Python"[-3:]` evaluate to?', ['`"Pyt"`', '`"hon"`', '`"noh"`', '`"on"`'], 1, 'Start 3 from the end, go to the end.', ['p1-strings']),
  q('python', 'Which f-string prints `Total: 1,234.50`?', ['`f"Total: {x:.2f}"`', '`f"Total: {x:,.2f}"`', '`f"Total: {x:2,}"`', '`"Total: {x:,.2f}"`'], 1, '`,` adds thousands separators, `.2f` fixes two decimals. The last option lacks the f prefix.', ['p1-strings'], 'x = 1234.5'),
  q('python', 'What does this print?', ['`0 1 2`', '`1 2 3`', '`0 1 2 3`', '`1 2`'], 0, 'range(3) yields 0, 1, 2.', ['p1-control-flow'], 'for i in range(3):\n    print(i, end=" ")'),
  q('python', 'What is printed?', ['`found`', '`not found`', 'Nothing', 'Both lines'], 1, 'The loop never hits break, so the loop’s else block runs.', ['p1-control-flow'], 'for n in [1, 3, 5]:\n    if n % 2 == 0:\n        print("found")\n        break\nelse:\n    print("not found")'),
  q('python', 'After this loop, what is `i`?', ['NameError — i only exists inside the loop', '`2`', '`3`', '`None`'], 1, 'Python has no block scope: the loop variable keeps its last value.', ['p1-scope-errors'], 'for i in range(3):\n    pass\nprint(i)'),
  q('python', 'In a traceback, where is the exception type and message?', ['First line', 'Last line', 'It is not shown', 'In the middle'], 1, 'Read tracebacks bottom-up.', ['p1-scope-errors']),
  q('python', 'What is `a` after this code?', ['`[1, 2, 3]`', '`[1, 2, 3, 4]`', '`[4]`', 'Error'], 1, '`b = a` makes both names refer to the same list.', ['p2-mutability-references', 'p2-lists-tuples'], 'a = [1, 2, 3]\nb = a\nb.append(4)'),
  q('python', 'What does `nums.sort()` return?', ['The sorted list', '`None`', 'A sorted copy', 'An iterator'], 1, 'In-place methods return None; use sorted() for a new list.', ['p2-lists-tuples']),
  q('python', 'What is the type of `{}`?', ['set', 'dict', 'tuple', 'list'], 1, 'Empty braces create a dict; use set() for an empty set.', ['p2-dicts-sets']),
  q('python', 'What does `d.get("missing", 0)` do if the key is absent?', ['Raises KeyError', 'Returns 0', 'Adds the key with 0', 'Returns None'], 1, 'get returns the default without modifying the dict.', ['p2-dicts-sets']),
  q('python', 'Which can be used as a dictionary key?', ['`[1, 2]`', '`{1, 2}`', '`(1, 2)`', '`{"a": 1}`'], 2, 'Keys must be hashable; tuples of immutables are.', ['p2-mutability-references']),
  q('python', 'Which comprehension produces `[0, 4, 16]`?', ['`[x**2 for x in range(5) if x % 2 == 0]`', '`[x*2 for x in range(3)]`', '`{x**2 for x in range(5)}`', '`[x**2 if x % 2 for x in range(5)]`'], 0, 'Squares of 0, 2, 4.', ['p2-comprehensions-builtins']),
  q('python', 'What does `list(zip([1, 2, 3], "ab"))` produce?', ['`[(1, "a"), (2, "b"), (3, None)]`', '`[(1, "a"), (2, "b")]`', 'ValueError', '`[1, "a", 2, "b"]`'], 1, 'zip stops at the shortest input.', ['p2-comprehensions-builtins']),
  q('python', 'What is printed?', ['`[1] [2]`', '`[1] [1, 2]`', '`[1, 2] [1, 2]`', 'Error'], 2, 'The default list is created once and shared; both calls return the same list object.', ['p3-functions-basics'], 'def add(x, acc=[]):\n    acc.append(x)\n    return acc\nprint(add(1), add(2))'),
  q('python', 'Given `def f(a, *, b): ...`, which call is valid?', ['`f(1, 2)`', '`f(1, b=2)`', '`f(a=1, 2)`', '`f(*, 1, 2)`'], 1, 'Parameters after `*` are keyword-only.', ['p3-functions-basics', 'p3-args-functional']),
  q('python', 'Inside `def f(*args, **kwargs)`, called as `f(1, 2, x=3)`, what is `kwargs`?', ['`(1, 2)`', '`{"x": 3}`', '`[3]`', '`{"args": (1, 2), "x": 3}`'], 1, 'Extra keyword arguments are collected into a dict.', ['p3-args-functional']),
  q('python', 'What does `sorted(words, key=len)` do?', ['Sorts alphabetically', 'Sorts by word length', 'Returns lengths', 'Raises TypeError'], 1, 'key is a function applied to each item to get its sort key.', ['p3-args-functional']),
  q('python', 'What error does this raise?', ['NameError', 'UnboundLocalError', 'SyntaxError', 'None — it prints 1'], 1, 'Assignment inside the function makes `count` local throughout the function.', ['p3-scope-closures-types'], 'count = 0\ndef inc():\n    count += 1\ninc()'),
  q('python', 'Are type hints like `def f(x: int) -> int` enforced when the program runs?', ['Yes, a TypeError is raised for wrong types', 'No — they are annotations for tools and readers', 'Only in strict mode', 'Only for built-in types'], 1, 'CPython ignores annotations at runtime.', ['p3-scope-closures-types']),
  q('python', 'What does the second `list(g)` return?', ['`[0, 1, 2]`', '`[]`', 'StopIteration', 'TypeError'], 1, 'Generators are exhausted after one full iteration.', ['p3-iterators-generators-decorators'], 'g = (x for x in range(3))\nlist(g)\nlist(g)'),
  q('python', 'What does `@functools.wraps(func)` do inside a decorator?', ['Caches results', 'Copies the original function’s name/docstring to the wrapper', 'Makes the function async', 'Prevents exceptions'], 1, 'It preserves metadata for introspection and debugging.', ['p3-iterators-generators-decorators']),
  q('python', 'What does `import numpy as np` do?', ['Installs NumPy', 'Imports the numpy module and binds it to the name np', 'Creates a copy of NumPy called np', 'Imports only the np function'], 1, '`as` creates an alias. np is not a keyword.', ['p4-modules-packages']),
  q('python', 'When is the block under `if __name__ == "__main__":` executed?', ['Every time the module is imported', 'Only when the file is run directly as a script', 'Never', 'Only in Jupyter'], 1, 'Imported modules have __name__ equal to their module name.', ['p4-modules-packages']),
  q('python', 'What is the main benefit of `with open(path) as f:`?', ['Faster reads', 'The file is closed automatically, even on errors', 'It reads the file into memory', 'It creates the file if missing'], 1, 'Context managers guarantee cleanup.', ['p4-files-data-formats']),
  q('python', 'What type is each value produced by `csv.DictReader`?', ['Inferred (int, float, str)', 'Always str', 'bytes', 'Whatever the header says'], 1, 'The csv module does no type conversion.', ['p4-files-data-formats']),
  q('python', 'When does the `else` block in try/except/else run?', ['Always', 'Only if an exception occurred', 'Only if no exception occurred in try', 'Only after finally'], 2, 'else runs when try completes without raising.', ['p4-exceptions-debugging']),
  q('python', 'Why is `except Exception: pass` dangerous?', ['It is a syntax error', 'It silently hides bugs and bad data', 'It is slow', 'It catches nothing'], 1, 'Swallowed exceptions make failures invisible.', ['p4-exceptions-debugging']),
  q('python', 'How does pytest discover tests by default?', ['Classes inheriting TestCase only', 'Files named test_*.py with functions named test_*', 'Any function with assert', 'Functions decorated with @test'], 1, 'Naming conventions drive discovery.', ['p4-testing-projects']),
  q('python', 'What is `self` in a Python method?', ['A reserved keyword', 'The instance the method is called on, passed explicitly as the first parameter', 'The class itself', 'A global variable'], 1, '`obj.m()` is `Class.m(obj)`. `self` is a convention.', ['p5-classes']),
  q('python', 'Why is this class buggy?', ['Missing self in items', 'items is a class attribute shared by every Cart', 'Lists cannot be attributes', 'add needs @staticmethod'], 1, 'Put per-instance state in __init__.', ['p5-classes'], 'class Cart:\n    items = []\n    def add(self, x):\n        self.items.append(x)'),
  q('python', 'What does `@dataclass` automatically generate?', ['Only __init__', '__init__, __repr__ and __eq__', 'A database table', 'Getters and setters for every field'], 1, 'Plus optional ordering and frozen behaviour.', ['p5-inheritance-dataclasses']),
  q('python', 'Which method controls what `len(obj)` returns?', ['`length()`', '`__len__`', '`size`', '`__count__`'], 1, 'Built-ins call dunder methods.', ['p5-inheritance-dataclasses']),

  // ───────── SQL ─────────
  q('sql', 'Which clause filters groups after aggregation?', ['WHERE', 'HAVING', 'GROUP BY', 'ORDER BY'], 1, 'WHERE filters rows before grouping; HAVING filters groups.', ['p13-analytical-sql']),
  q('sql', 'A LEFT JOIN from customers to orders returns…', ['Only customers with orders', 'All customers, with NULL order columns when no match', 'All orders', 'The Cartesian product'], 1, 'LEFT keeps every left-side row.', ['p13-analytical-sql']),
  q('sql', 'What does `COUNT(col)` count?', ['All rows', 'Non-NULL values of col', 'Distinct values', 'NULL values'], 1, 'COUNT(*) counts rows; COUNT(col) skips NULLs.', ['p13-analytical-sql']),
  q('sql', 'Which window function gives 1, 2, 2, 3 for scores 90, 80, 80, 70 (descending)?', ['ROW_NUMBER()', 'RANK()', 'DENSE_RANK()', 'NTILE(3)'], 2, 'RANK would give 1, 2, 2, 4.', ['p13-analytical-sql']),
  q('sql', 'What is a CTE?', ['A temporary named result set defined with WITH', 'A type of index', 'A stored procedure', 'A constraint'], 0, 'CTEs make complex queries readable.', ['p13-analytical-sql']),
  q('sql', '`WHERE amount != 100` — are rows with NULL amount returned?', ['Yes', 'No', 'Only in PostgreSQL', 'Only if amount is numeric'], 1, 'Comparisons with NULL are UNKNOWN and filtered out.', ['p13-analytical-sql']),
  q('sql', 'Running total of revenue per customer by date:', ['`SUM(revenue) GROUP BY customer`', '`SUM(revenue) OVER (PARTITION BY customer ORDER BY date)`', '`CUMSUM(revenue)`', '`SUM(revenue) OVER (ORDER BY customer)`'], 1, 'An ordered window frame gives cumulative sums.', ['p13-analytical-sql']),
  q('sql', 'Which correctly finds customers with no orders?', ['`SELECT * FROM customers WHERE id NOT IN orders`', '`SELECT c.* FROM customers c LEFT JOIN orders o ON o.customer_id = c.id WHERE o.id IS NULL`', '`SELECT * FROM customers INNER JOIN orders`', '`SELECT * FROM customers HAVING COUNT(orders) = 0`'], 1, 'The anti-join pattern.', ['p13-analytical-sql']),
  q('sql', 'Why use parameterised queries from Python?', ['Speed only', 'To prevent SQL injection and handle quoting correctly', 'They are required by SQLite', 'To enable transactions'], 1, 'Never build SQL from user input with string formatting.', ['p13-sql-analytics-acquisition']),
  q('sql', 'LAG(revenue) OVER (ORDER BY month) returns…', ['The next month’s revenue', 'The previous row’s revenue', 'The average revenue', 'The first month’s revenue'], 1, 'LAG looks back, LEAD looks forward.', ['p13-analytical-sql']),

  // ───────── Mathematics ─────────
  q('math', 'What is $\\sum_{i=1}^{4} i^2$?', ['10', '16', '30', '100'], 2, '1 + 4 + 9 + 16 = 30.', ['p11-algebra-functions']),
  q('math', 'Simplify $\\log(ab)$.', ['$\\log a \\cdot \\log b$', '$\\log a + \\log b$', '$\\log a - \\log b$', '$a \\log b$'], 1, 'Product rule for logarithms.', ['p11-algebra-functions']),
  q('math', 'What is $e^0$?', ['0', '1', 'e', 'Undefined'], 1, 'Any non-zero number to the power 0 is 1.', ['p11-algebra-functions']),
  q('math', 'Dot product of (1, 2, 3) and (4, 5, 6)?', ['32', '21', '(4, 10, 18)', '15'], 0, '4 + 10 + 18 = 32.', ['p11-linear-algebra']),
  q('math', 'A (3×2) matrix multiplied by a (2×4) matrix gives…', ['3×4', '2×2', '3×2', 'It is undefined'], 0, 'Inner dimensions match (2); result is outer dimensions.', ['p11-linear-algebra']),
  q('math', 'If $A\\mathbf{v} = 3\\mathbf{v}$ for non-zero v, then…', ['v is an eigenvector with eigenvalue 3', 'A is the identity', 'A is singular', 'v is the zero vector'], 0, 'Definition of an eigenpair.', ['p11-linear-algebra']),
  q('math', 'Derivative of $f(x) = 3x^2 + 2x$?', ['$6x + 2$', '$3x + 2$', '$6x^2 + 2$', '$x^3 + x^2$'], 0, 'Power rule term by term.', ['p11-calculus-optimization']),
  q('math', 'Chain rule: derivative of $(2x + 1)^3$?', ['$3(2x+1)^2$', '$6(2x+1)^2$', '$(2x+1)^2$', '$6x^2$'], 1, '3(2x+1)² × 2.', ['p11-calculus-optimization']),
  q('math', 'In gradient descent, parameters are updated…', ['In the direction of the gradient', 'Opposite to the gradient', 'Randomly', 'Only when the loss increases'], 1, 'Moving against the gradient decreases the loss locally.', ['p11-calculus-optimization']),
  q('math', 'A matrix with determinant 0 is…', ['Invertible', 'Not invertible (singular)', 'Orthogonal', 'Diagonal'], 1, 'Zero determinant means linearly dependent columns.', ['p11-linear-algebra']),

  // ───────── Probability ─────────
  q('probability', 'Two fair coins are tossed. P(at least one head)?', ['1/4', '1/2', '3/4', '1'], 2, '1 − P(no heads) = 1 − 1/4.', ['p11-probability']),
  q('probability', 'P(A) = 0.3, P(B) = 0.5, A and B independent. P(A and B)?', ['0.8', '0.15', '0.2', '0.65'], 1, 'Independence: multiply.', ['p11-probability']),
  q('probability', 'A test is 99% sensitive and 95% specific; prevalence is 1%. P(disease | positive) is closest to…', ['99%', '95%', '50%', '17%'], 3, 'Bayes: 0.0099 / (0.0099 + 0.0495) ≈ 0.167.', ['p11-probability']),
  q('probability', 'Expected value of a fair six-sided die?', ['3', '3.5', '4', '6'], 1, '(1+…+6)/6 = 3.5.', ['p11-probability']),
  q('probability', 'Which distribution models the number of successes in n independent yes/no trials?', ['Poisson', 'Binomial', 'Normal', 'Exponential'], 1, 'Binomial(n, p).', ['p11-probability']),
  q('probability', 'The central limit theorem says that…', ['All data are normally distributed', 'The distribution of sample means approaches normal as n grows', 'Large samples have no variance', 'The median equals the mean'], 1, 'Given finite variance, regardless of population shape.', ['p11-probability']),
  q('probability', 'Var(2X) equals…', ['2 Var(X)', '4 Var(X)', 'Var(X)', 'Var(X) + 2'], 1, 'Var(aX) = a² Var(X).', ['p11-probability']),
  q('probability', 'A Poisson distribution with λ = 4 has variance…', ['2', '4', '16', '√4'], 1, 'Mean = variance = λ.', ['p11-probability']),

  // ───────── Statistics ─────────
  q('statistics', 'Incomes are heavily right-skewed. Which is the better “typical value”?', ['Mean', 'Median', 'Mode', 'Range'], 1, 'The median is robust to extreme values.', ['p12-descriptive']),
  q('statistics', 'Why divide by n − 1 for sample variance?', ['Convention only', 'It makes the estimator unbiased for the population variance', 'To avoid division by zero', 'It reduces variance'], 1, 'Bessel’s correction.', ['p12-descriptive']),
  q('statistics', 'A correlation of r = −0.9 means…', ['No relationship', 'A strong negative linear relationship', 'X causes Y to fall', '90% of Y is explained'], 1, 'Correlation is not causation; r² = 0.81 would be the share of variance explained.', ['p12-descriptive']),
  q('statistics', 'A p-value of 0.03 means…', ['3% probability H₀ is true', 'If H₀ were true, data this extreme would occur about 3% of the time', '97% probability the effect is real', 'The effect is large'], 1, 'The p-value is computed assuming H₀.', ['p12-inference']),
  q('statistics', 'Increasing sample size (all else equal) makes a 95% CI…', ['Wider', 'Narrower', 'Unchanged', 'Undefined'], 1, 'SE shrinks with √n.', ['p12-inference']),
  q('statistics', 'A Type II error is…', ['Rejecting a true H₀', 'Failing to reject a false H₀', 'Using the wrong test', 'A data entry error'], 1, 'A missed real effect (false negative).', ['p12-inference']),
  q('statistics', 'Statistical power increases when…', ['α decreases', 'Sample size increases', 'Noise increases', 'The effect shrinks'], 1, 'More data → smaller SE → easier detection.', ['p12-inference']),
  q('statistics', 'Comparing average order value between two independent groups with unequal variances, the default test is…', ['Paired t-test', "Welch's t-test", 'Chi-square test', 'Pearson correlation'], 1, 'Welch does not assume equal variances.', ['p12-tests-experiments']),
  q('statistics', 'Testing association between two categorical variables:', ['t-test', 'Chi-square test of independence', 'ANOVA', 'Linear regression'], 1, 'Contingency tables → chi-square.', ['p12-tests-experiments']),
  q('statistics', 'With 20 independent tests at α = 0.05 and all nulls true, P(at least one false positive) ≈', ['5%', '20%', '64%', '100%'], 2, '1 − 0.95²⁰ ≈ 0.64.', ['p12-tests-experiments']),

  // ───────── Data analysis ─────────
  q('data-analysis', 'What is `arr.shape` for `np.array([[1, 2, 3], [4, 5, 6]])`?', ['(3, 2)', '(2, 3)', '(6,)', '2'], 1, '2 rows, 3 columns.', ['p6-numpy-arrays']),
  q('data-analysis', 'For a (3, 4) array, `arr.sum(axis=0)` has shape…', ['(3,)', '(4,)', '(3, 4)', '()'], 1, 'axis=0 collapses rows: one value per column.', ['p6-numpy-arrays']),
  q('data-analysis', 'Result of `np.array([1, 2, 3]) * 2`?', ['`[1, 2, 3, 1, 2, 3]`', '`array([2, 4, 6])`', 'TypeError', '`[2, 4, 6]` as a list'], 1, 'Arithmetic on arrays is element-wise.', ['p6-numpy-computation']),
  q('data-analysis', 'Can shapes (3, 1) and (1, 4) be added?', ['No', 'Yes, result (3, 4)', 'Yes, result (3, 1)', 'Only with np.add'], 1, 'Size-1 dimensions broadcast.', ['p6-numpy-computation']),
  q('data-analysis', 'Difference between `df.loc[0:2]` and `df.iloc[0:2]` on a default RangeIndex?', ['None', 'loc returns 3 rows (labels 0–2 inclusive); iloc returns 2 rows', 'loc returns 2 rows; iloc returns 3', 'loc selects columns'], 1, 'Label slices include the end; positional slices do not.', ['p7-pandas-foundations']),
  q('data-analysis', 'Which returns a DataFrame rather than a Series?', ['`df["a"]`', '`df[["a"]]`', '`df.a`', '`df["a"].head()`'], 1, 'A list of column names returns a DataFrame.', ['p7-pandas-foundations']),
  q('data-analysis', 'Correct filter for amount > 100 AND city == "Leeds"?', ['`df[df.amount > 100 and df.city == "Leeds"]`', '`df[(df.amount > 100) & (df.city == "Leeds")]`', '`df.filter(amount > 100, city="Leeds")`', '`df[df.amount > 100 & df.city == "Leeds"]`'], 1, 'Use & with parentheses; `and` fails on Series and & binds tighter than comparisons.', ['p7-pandas-transform']),
  q('data-analysis', 'Add a column with each row’s share of its category total:', ['`df.groupby("cat")["v"].sum()`', '`df["v"] / df.groupby("cat")["v"].transform("sum")`', '`df["v"].apply(sum)`', '`df.pivot("cat")`'], 1, 'transform returns a value per original row.', ['p7-pandas-transform']),
  q('data-analysis', 'A left merge produced more rows than the left table. Why?', ['A bug in Pandas', 'The right table has duplicate keys (one-to-many)', 'NaN values were dropped', 'The index was reset'], 1, 'Use validate="many_to_one" to catch this.', ['p7-pandas-combine-reshape']),
  q('data-analysis', 'Converting wide monthly columns (jan, feb, mar) into rows uses…', ['`pivot`', '`melt`', '`merge`', '`explode`'], 1, 'melt goes wide → long.', ['p7-pandas-combine-reshape']),

  // ───────── Machine learning ─────────
  q('ml', 'Predicting house prices from features is…', ['Unsupervised regression', 'Supervised regression', 'Supervised classification', 'Clustering'], 1, 'Labelled numeric target.', ['p14-ml-foundations']),
  q('ml', 'Which is a hyperparameter?', ['A linear model’s coefficients', 'A tree’s max_depth', 'Neural network weights', 'The intercept'], 1, 'Chosen before training, not learned.', ['p14-ml-foundations']),
  q('ml', 'Training accuracy 99%, validation accuracy 70%. Most likely…', ['Underfitting', 'Overfitting', 'Data is perfect', 'Wrong metric'], 1, 'Large generalisation gap.', ['p14-ml-workflow']),
  q('ml', 'Fitting a StandardScaler on the full dataset before the train/test split causes…', ['Faster training', 'Data leakage from the test set', 'Nothing', 'Underfitting'], 1, 'Test statistics influence training. Fit preprocessing inside a Pipeline on training data only.', ['p14-ml-workflow']),
  q('ml', 'Why compare against a baseline model?', ['It is required by scikit-learn', 'To know whether the model adds value over a trivial strategy', 'Baselines are always better', 'To reduce variance'], 1, 'E.g. predict the mean or majority class.', ['p14-ml-workflow']),
  q('ml', '1% of transactions are fraud. A model predicting “not fraud” always has accuracy…', ['1%', '50%', '99%', 'Undefined'], 2, 'Accuracy is misleading under imbalance.', ['p15-evaluation']),
  q('ml', 'Precision is…', ['TP / (TP + FN)', 'TP / (TP + FP)', '(TP + TN) / total', 'TN / (TN + FP)'], 1, 'Of predicted positives, how many are correct.', ['p15-evaluation']),
  q('ml', 'Lowering the classification threshold usually…', ['Increases precision and recall', 'Increases recall, decreases precision', 'Decreases recall', 'Has no effect'], 1, 'More positives flagged → catch more, more false alarms.', ['p15-evaluation']),
  q('ml', 'K-means requires feature scaling because…', ['It uses Euclidean distance', 'It is supervised', 'It uses trees', 'It cannot handle floats'], 0, 'Large-scale features dominate distances.', ['p16-clustering']),
  q('ml', 'Which model is a natural strong default for tabular data?', ['Gradient-boosted trees', 'CNN', 'k-means', 'PCA'], 0, 'Boosted trees are state-of-the-art on most tabular tasks.', ['p15-trees-ensembles']),
];

export const placementByDomain = (d: Domain) => PLACEMENT.filter((x) => x.domain === d);
