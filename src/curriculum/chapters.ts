import type { Chapter } from '../types';

/**
 * Centralised curriculum registry.
 *
 * - `status: 'complete'` chapters have full study notes in src/content/lessons and a quiz in src/content/quizzes.
 * - `status: 'planned'` chapters are part of the roadmap; the reader shows their outline and objectives only
 *   and clearly labels them as not yet written.
 */
export const CHAPTERS: Chapter[] = [
  // ───────────────────────── Phase 0 ─────────────────────────
  {
    id: 'p0-what-is-python', phaseId: 'p0', title: 'What Python Is and How It Runs',
    summary: 'Python vs C#/JS/TS, interpreted vs compiled, bytecode, CPython and why Data Science chose Python.',
    topics: ['What is Python?', 'Why Python is widely used in Data Science', 'Python versus C#, JavaScript and TypeScript', 'Compiled versus interpreted languages', 'How Python executes code', 'Introduction to CPython'],
    objectives: ['Explain what CPython does when you run a .py file', 'Describe how Python differs from C# and TypeScript at runtime', 'Explain why NumPy-style libraries make Python fast enough for data work'],
    prerequisites: [], difficulty: 'beginner', domains: ['python'], estimatedMinutes: 35, status: 'complete',
  },
  {
    id: 'p0-install-and-run', phaseId: 'p0', title: 'Installing Python and Running Your First Program',
    summary: 'Install Python on Windows, macOS and Linux, fix PATH, use the REPL, write and run hello.py, and set up VS Code.',
    topics: ['Installing Python', 'Checking the installed Python version', 'Configuring environment variables and PATH', 'Using the Python interactive shell', 'Running Python from a terminal', 'Creating a Python file', 'Understanding the .py file extension', 'Writing your first Python program', 'Understanding the print() function', 'Running Python scripts', 'Using Python in Visual Studio Code'],
    objectives: ['Install Python 3.12+ and verify it from a terminal', 'Use the interactive shell and exit it', 'Write, save and run a script', 'Use print() with sep and end'],
    prerequisites: ['p0-what-is-python'], difficulty: 'beginner', domains: ['python'], estimatedMinutes: 50, status: 'complete',
  },
  {
    id: 'p0-pip-venv', phaseId: 'p0', title: 'Packages, pip and Virtual Environments',
    summary: 'Install third-party packages safely with pip inside isolated virtual environments; requirements.txt and pyproject.toml.',
    topics: ['Installing Python packages with pip', 'Understanding virtual environments', 'Creating and activating virtual environments', 'Understanding requirements.txt', 'Introduction to pyproject.toml'],
    objectives: ['Create and activate a venv on every OS', 'Install, list, freeze and uninstall packages', 'Explain why `python -m pip` is safer than `pip`', 'Read a pyproject.toml file'],
    prerequisites: ['p0-install-and-run'], difficulty: 'beginner', domains: ['python'], estimatedMinutes: 45, status: 'complete',
  },
  {
    id: 'p0-jupyter-and-projects', phaseId: 'p0', title: 'Jupyter, Colab, Troubleshooting and Project Layout',
    summary: 'Notebook cells, kernels and execution order; Google Colab; choosing scripts vs notebooks; fixing install errors; organising a DS project.',
    topics: ['Introduction to Jupyter Notebook', 'Understanding notebook cells and execution order', 'Markdown cells versus code cells', 'Understanding Jupyter kernels', 'Introduction to Google Colab', 'Choosing between scripts, notebooks and interactive shells', 'Troubleshooting common Python installation errors', 'Organizing a Python Data Science project'],
    objectives: ['Explain hidden state caused by out-of-order cell execution', 'Register a venv as a Jupyter kernel', 'Diagnose "command not found" and "ModuleNotFoundError"', 'Lay out a reproducible project folder'],
    prerequisites: ['p0-pip-venv'], difficulty: 'beginner', domains: ['python'], estimatedMinutes: 45, status: 'complete',
  },
  // ───────────────────────── Phase 1 ─────────────────────────
  {
    id: 'p1-syntax-variables', phaseId: 'p1', title: 'Program Structure, Indentation and Variables',
    summary: 'Why Python uses indentation instead of braces, comments, docstrings, naming conventions, names vs objects, dynamic and strong typing.',
    topics: ['Python program structure', 'Indentation and code blocks', 'Comments and docstrings', 'Python naming conventions', 'Variables and assignments', 'Dynamic typing', 'Strong typing'],
    objectives: ['Write correctly indented blocks', 'Explain that variables are names bound to objects', 'Distinguish dynamic typing from weak typing', 'Follow PEP 8 naming'],
    prerequisites: ['p0-install-and-run'], difficulty: 'beginner', domains: ['python'], estimatedMinutes: 45, status: 'complete',
    widgets: ['object-references'],
  },
  {
    id: 'p1-core-types', phaseId: 'p1', title: 'Numbers, Booleans, Strings and None',
    summary: 'int, float, bool, str and NoneType; type(); converting between types; floating-point surprises.',
    topics: ['Integers', 'Floating-point numbers', 'Boolean values', 'Strings', 'None and NoneType', 'The type() function', 'Type conversion'],
    objectives: ['Predict the type of any literal', 'Explain why 0.1 + 0.2 != 0.3', 'Convert between str, int, float and bool safely', 'Use None correctly'],
    prerequisites: ['p1-syntax-variables'], difficulty: 'beginner', domains: ['python'], estimatedMinutes: 45, status: 'complete',
  },
  {
    id: 'p1-operators', phaseId: 'p1', title: 'Operators, Equality, Identity and Truthiness',
    summary: 'Arithmetic (including // and **), comparisons, and/or/not, augmented assignment, in, is, == vs is, truthy and falsy values.',
    topics: ['Arithmetic operators', 'Comparison operators', 'Logical operators', 'Assignment operators', 'Membership operators', 'Identity operators', 'Equality versus identity', 'Truthy and falsy values'],
    objectives: ['Use // and % correctly with negatives', 'Explain what `and`/`or` actually return', 'Choose between == and is', 'List the falsy values'],
    prerequisites: ['p1-core-types'], difficulty: 'beginner', domains: ['python'], estimatedMinutes: 45, status: 'complete',
  },
  {
    id: 'p1-strings', phaseId: 'p1', title: 'Working with Strings and User Input',
    summary: 'Indexing, slicing, string methods, f-strings and format specifiers, escape characters and input().',
    topics: ['String indexing', 'String slicing', 'String methods', 'String formatting', 'F-strings', 'Escape characters', 'User input'],
    objectives: ['Slice strings with start:stop:step', 'Clean messy text with string methods', 'Format numbers with f-string specifiers', 'Convert input() results'],
    prerequisites: ['p1-operators'], difficulty: 'beginner', domains: ['python'], estimatedMinutes: 50, status: 'complete',
    widgets: ['slicing'],
  },
  {
    id: 'p1-control-flow', phaseId: 'p1', title: 'Conditionals, Match and Loops',
    summary: 'if/elif/else, the match statement, for loops over iterables, while, range(), break/continue/pass, loop-else and nested loops.',
    topics: ['Conditional statements', 'if, elif and else', 'Match statements', 'For loops', 'While loops', 'The range() function', 'Break, continue and pass', 'Nested loops'],
    objectives: ['Write if/elif/else chains', 'Use match with literal, capture and guard patterns', 'Iterate with for and range()', 'Use break/continue/pass and loop-else'],
    prerequisites: ['p1-strings'], difficulty: 'beginner', domains: ['python'], estimatedMinutes: 50, status: 'complete',
  },
  {
    id: 'p1-scope-errors', phaseId: 'p1', title: 'Scope, Syntax Errors and Reading Tracebacks',
    summary: 'Where variables live (no block scope!), the most common syntax errors, and how to read a traceback bottom-up.',
    topics: ['Variable scope', 'Common Python syntax errors', 'Reading Python tracebacks'],
    objectives: ['Explain why loop variables survive the loop', 'Fix the ten most common beginner errors', 'Read a traceback and locate the failing line'],
    prerequisites: ['p1-control-flow'], difficulty: 'beginner', domains: ['python'], estimatedMinutes: 35, status: 'complete',
  },
  // ───────────────────────── Phase 2 ─────────────────────────
  {
    id: 'p2-lists-tuples', phaseId: 'p2', title: 'Lists and Tuples',
    summary: 'Creating, modifying, indexing and slicing lists; list methods; nested lists; tuples, unpacking and multiple assignment.',
    topics: ['Introduction to Python collections', 'Lists', 'Creating and modifying lists', 'List indexing and slicing', 'Negative indexing', 'List methods', 'Nested lists', 'Tuples', 'Tuple unpacking', 'Multiple variable assignment'],
    objectives: ['Manipulate lists with methods and slices', 'Explain sort() vs sorted()', 'Use nested lists as a table', 'Unpack tuples, including with *rest'],
    prerequisites: ['p1-scope-errors'], difficulty: 'beginner', domains: ['python'], estimatedMinutes: 55, status: 'complete',
    widgets: ['slicing'],
  },
  {
    id: 'p2-dicts-sets', phaseId: 'p2', title: 'Dictionaries and Sets',
    summary: 'Key-value records, dict methods, nested dicts as JSON-like data, sets and set algebra for unique IDs.',
    topics: ['Dictionaries', 'Dictionary keys and values', 'Dictionary methods', 'Nested dictionaries', 'Sets', 'Set operations'],
    objectives: ['Use get(), setdefault(), items() and update()', 'Model records as dicts and datasets as lists of dicts', 'Use set operations to compare customer populations'],
    prerequisites: ['p2-lists-tuples'], difficulty: 'beginner', domains: ['python'], estimatedMinutes: 50, status: 'complete',
  },
  {
    id: 'p2-mutability-references', phaseId: 'p2', title: 'Mutability, Hashability, References and Copies',
    summary: 'The Python object model: names, references, aliasing, mutable vs immutable, hashability and shallow vs deep copies.',
    topics: ['Mutable versus immutable objects', 'Hashable versus unhashable objects', 'Object references', 'Shallow copies versus deep copies'],
    objectives: ['Predict aliasing bugs', 'Explain why lists cannot be dict keys', 'Choose between copy() and deepcopy()'],
    prerequisites: ['p2-dicts-sets'], difficulty: 'intermediate', domains: ['python'], estimatedMinutes: 45, status: 'complete',
    widgets: ['object-references'],
  },
  {
    id: 'p2-comprehensions-builtins', phaseId: 'p2', title: 'Comprehensions and Built-in Collection Tools',
    summary: 'List/dict/set comprehensions, enumerate, zip, sorted with key, map, filter, the collections module and choosing data structures.',
    topics: ['List comprehensions', 'Dictionary comprehensions', 'Set comprehensions', 'The enumerate() function', 'The zip() function', 'The sorted() function', 'The map() function', 'The filter() function', 'The collections module', 'Choosing the appropriate Python data structure'],
    objectives: ['Translate loops and LINQ queries into comprehensions', 'Sort records by key functions', 'Use Counter, defaultdict, namedtuple and deque', 'Pick the right structure for a job'],
    prerequisites: ['p2-mutability-references'], difficulty: 'intermediate', domains: ['python'], estimatedMinutes: 55, status: 'complete',
  },
  // ───────────────────────── Phase 3 ─────────────────────────
  {
    id: 'p3-functions-basics', phaseId: 'p3', title: 'Defining Functions and Passing Arguments',
    summary: 'def, parameters vs arguments, return and implicit None, positional/keyword/default arguments and the mutable default trap.',
    topics: ['Defining functions with def', 'Function parameters and arguments', 'Return values', 'Functions returning None', 'Positional arguments', 'Keyword arguments', 'Default arguments', 'Mutable default argument pitfalls'],
    objectives: ['Write functions with defaults and keyword arguments', 'Return multiple values', 'Avoid the mutable default bug', 'Use keyword-only and positional-only markers'],
    prerequisites: ['p2-comprehensions-builtins'], difficulty: 'beginner', domains: ['python'], estimatedMinutes: 50, status: 'complete',
  },
  {
    id: 'p3-args-functional', phaseId: 'p3', title: '*args, **kwargs, Lambdas and Higher-Order Functions',
    summary: 'Variable-length arguments, unpacking with * and **, functions as values, lambda and higher-order functions.',
    topics: ['Variable-length positional arguments', 'Understanding *args', 'Understanding **kwargs', 'Argument unpacking', 'First-class functions', 'Lambda functions', 'Higher-order functions'],
    objectives: ['Read library signatures like f(*args, **kwargs)', 'Forward arguments with * and **', 'Pass functions as key= and apply() arguments'],
    prerequisites: ['p3-functions-basics'], difficulty: 'intermediate', domains: ['python'], estimatedMinutes: 45, status: 'complete',
  },
  {
    id: 'p3-scope-closures-types', phaseId: 'p3', title: 'Scope, Closures, Recursion and Type Hints',
    summary: 'Local vs global, LEGB, nested functions, closures and late binding, recursion limits, type hints and docstrings.',
    topics: ['Local and global variables', 'The LEGB scope rule', 'Nested functions', 'Closures', 'Recursion in Python', 'Type hints', 'Optional type annotations', 'Function documentation'],
    objectives: ['Apply LEGB and explain UnboundLocalError', 'Build closures and avoid late-binding bugs', 'Annotate functions like TypeScript, knowing hints are not enforced', 'Write Google/NumPy-style docstrings'],
    prerequisites: ['p3-args-functional'], difficulty: 'intermediate', domains: ['python'], estimatedMinutes: 50, status: 'complete',
  },
  {
    id: 'p3-iterators-generators-decorators', phaseId: 'p3', title: 'Iterators, Generators, Decorators and Context Managers',
    summary: 'The iterator protocol, iter()/next(), yield, generator expressions, decorators, with-statements and Pythonic data functions.',
    topics: ['Iterables and iterators', 'The iter() and next() functions', 'Generators', 'The yield keyword', 'Generator expressions', 'Decorators', 'Context managers', 'Writing reusable data processing functions', 'Writing clean and Pythonic functions'],
    objectives: ['Process large files lazily with generators', 'Write a timing decorator with functools.wraps', 'Write a context manager with contextlib'],
    prerequisites: ['p3-scope-closures-types'], difficulty: 'intermediate', domains: ['python'], estimatedMinutes: 55, status: 'complete',
  },
  // ───────────────────────── Phase 4 ─────────────────────────
  {
    id: 'p4-modules-packages', phaseId: 'p4', title: 'Modules, Imports and Packages',
    summary: 'import forms, aliases (np, pd), how Python finds modules (sys.path), packages, the standard library and __name__ == "__main__".',
    topics: ['Python modules', 'Import statements', 'Import aliases', 'Packages', 'The Python standard library', 'Third-party libraries', 'Understanding __name__', 'Understanding if __name__ == "__main__"'],
    objectives: ['Explain exactly what `import pandas as pd` does', 'Structure code into modules and packages', 'Use the main guard'],
    prerequisites: ['p3-functions-basics', 'p0-pip-venv'], difficulty: 'beginner', domains: ['python'], estimatedMinutes: 45, status: 'complete',
  },
  {
    id: 'p4-files-data-formats', phaseId: 'p4', title: 'Files, Paths, CSV, JSON and Dates',
    summary: 'open() and with, reading/writing text, pathlib, the csv and json modules, and datetime/timestamps.',
    topics: ['File handling', 'Reading text files', 'Writing text files', 'Understanding the with statement', 'Working with file paths', 'The pathlib module', 'Reading CSV files', 'Writing CSV files', 'Reading and writing JSON', 'Working with dates and timestamps'],
    objectives: ['Read/write files with encodings', 'Use pathlib for cross-platform paths', 'Parse CSV into dicts and back', 'Parse and format dates, handle time zones'],
    prerequisites: ['p4-modules-packages', 'p2-dicts-sets'], difficulty: 'beginner', domains: ['python'], estimatedMinutes: 55, status: 'complete',
  },
  {
    id: 'p4-exceptions-debugging', phaseId: 'p4', title: 'Exceptions, Debugging and Logging',
    summary: 'try/except/else/finally, raising and custom exceptions, EAFP, pdb/breakpoint(), VS Code debugging and the logging module.',
    topics: ['Exception handling', 'try, except, else and finally', 'Raising exceptions', 'Debugging Python programs', 'Logging'],
    objectives: ['Handle specific exceptions correctly', 'Raise informative errors', 'Debug with breakpoint()', 'Configure logging instead of print'],
    prerequisites: ['p4-files-data-formats'], difficulty: 'intermediate', domains: ['python'], estimatedMinutes: 45, status: 'complete',
  },
  {
    id: 'p4-testing-projects', phaseId: 'p4', title: 'Testing, Dependencies and Project Organisation',
    summary: 'pytest, fixtures and parametrize; pinning dependencies; reproducible environments; src layout; notebooks to scripts.',
    topics: ['Unit testing with pytest', 'Managing dependencies', 'Reproducible Python environments', 'Python project organization', 'Converting notebooks into Python scripts'],
    objectives: ['Write and run pytest tests', 'Pin and lock dependencies', 'Refactor a notebook into a tested module'],
    prerequisites: ['p4-exceptions-debugging'], difficulty: 'intermediate', domains: ['python'], estimatedMinutes: 45, status: 'complete',
  },
  // ───────────────────────── Phase 5 ─────────────────────────
  {
    id: 'p5-classes', phaseId: 'p5', title: 'Classes, self, Attributes and Properties',
    summary: 'How Python classes differ from C#: explicit self, __init__, instance vs class attributes, classmethod/staticmethod, properties and underscore conventions.',
    topics: ['Classes and objects in Python', 'Understanding self', 'The __init__ method', 'Instance attributes', 'Class attributes', 'Instance methods', 'Class methods', 'Static methods', 'Properties', 'Encapsulation conventions'],
    objectives: ['Write classes with __init__ and properties', 'Avoid the shared class-attribute bug', 'Use @classmethod as an alternative constructor'],
    prerequisites: ['p3-scope-closures-types'], difficulty: 'intermediate', domains: ['python'], estimatedMinutes: 50, status: 'complete',
  },
  {
    id: 'p5-inheritance-dataclasses', phaseId: 'p5', title: 'Inheritance, Protocols, Dataclasses and Dunder Methods',
    summary: 'super(), multiple inheritance and MRO, duck typing, ABCs and Protocols, dataclasses, special methods, composition and OOP for DS (fit/transform).',
    topics: ['Inheritance', 'Multiple inheritance', 'Method resolution order', 'Polymorphism', 'Duck typing', 'Abstract base classes', 'Dataclasses', 'Special methods and dunder methods', 'Composition', 'Object-oriented design for Data Science'],
    objectives: ['Read an MRO', 'Implement __repr__, __eq__, __len__', 'Use @dataclass', 'Write a scikit-learn style transformer class'],
    prerequisites: ['p5-classes'], difficulty: 'intermediate', domains: ['python'], estimatedMinutes: 55, status: 'complete',
  },
  // ───────────────────────── Phase 6 ─────────────────────────
  {
    id: 'p6-numpy-arrays', phaseId: 'p6', title: 'NumPy Arrays: Shapes, Indexing and Axes',
    summary: 'Why NumPy exists, import numpy as np, ndarray, dtype, shape, creation, indexing, boolean/fancy indexing, reshaping and axes.',
    topics: ['What is NumPy?', 'Why Data Scientists use NumPy', 'Installing and importing NumPy', 'Understanding import numpy as np', 'Python lists versus NumPy arrays', 'Understanding ndarray', 'Array dimensions', 'Shape, size and dtype', 'Creating NumPy arrays', 'Indexing and slicing', 'Boolean indexing', 'Advanced indexing', 'Reshaping arrays', 'Flattening arrays', 'Understanding axes', 'Combining and splitting arrays'],
    objectives: ['Create arrays and inspect shape/dtype', 'Index 2-D arrays and filter with masks', 'Reshape and explain axis=0 vs axis=1'],
    prerequisites: ['p2-comprehensions-builtins', 'p4-modules-packages'], difficulty: 'intermediate', domains: ['python', 'data-analysis'], estimatedMinutes: 60, status: 'complete',
    widgets: ['numpy-axes'],
  },
  {
    id: 'p6-numpy-computation', phaseId: 'p6', title: 'Vectorisation, Broadcasting and Linear Algebra',
    summary: 'Element-wise ops, ufuncs, aggregations, broadcasting rules, random generators and seeds, NaN, matrix multiplication, views vs copies, precision and performance.',
    topics: ['Element-wise operations', 'Vectorization', 'Broadcasting', 'Universal functions', 'Aggregation functions', 'Random number generation', 'Reproducibility and random seeds', 'Missing numerical values', 'Matrix operations', 'Dot products', 'Matrix multiplication', 'Array views versus copies', 'NumPy memory layout', 'Numerical precision', 'NumPy performance optimization', 'Practical numerical computing projects'],
    objectives: ['Replace loops with vectorised expressions', 'Apply the broadcasting rules', 'Use default_rng with a seed', 'Avoid view/copy surprises'],
    prerequisites: ['p6-numpy-arrays'], difficulty: 'intermediate', domains: ['python', 'data-analysis', 'math'], estimatedMinutes: 60, status: 'complete',
    widgets: ['broadcasting'],
  },
  // ───────────────────────── Phase 7 ─────────────────────────
  {
    id: 'p7-pandas-foundations', phaseId: 'p7', title: 'Pandas Foundations: Series, DataFrames and Selection',
    summary: 'import pandas as pd, Series, DataFrame, index, reading CSV/Excel/JSON/Parquet/SQL, inspection, selecting rows/columns, loc vs iloc.',
    topics: ['What is Pandas?', 'Why Data Scientists use Pandas', 'Installing and importing Pandas', 'Understanding import pandas as pd', 'Series', 'DataFrames', 'DataFrame indexes', 'Creating DataFrames', 'Reading CSV files', 'Reading Excel files', 'Reading JSON files', 'Reading Parquet files', 'Reading data from SQL databases', 'Inspecting datasets', 'Selecting columns', 'Selecting rows', 'loc versus iloc'],
    objectives: ['Create DataFrames from dicts and files', 'Inspect with head/info/describe', 'Select with [], loc and iloc'],
    prerequisites: ['p6-numpy-arrays', 'p2-dicts-sets', 'p4-files-data-formats'], difficulty: 'intermediate', domains: ['python', 'data-analysis'], estimatedMinutes: 60, status: 'complete',
    widgets: ['dataframe-filter'],
  },
  {
    id: 'p7-pandas-transform', phaseId: 'p7', title: 'Filtering, Cleaning and Aggregating DataFrames',
    summary: 'Boolean filters, sorting, new columns, dtypes, missing values, duplicates, .str, categoricals, dates, GroupBy, agg, transform, map/apply.',
    topics: ['Filtering data', 'Sorting data', 'Creating calculated columns', 'Modifying columns', 'Removing rows and columns', 'Data types and conversion', 'Missing values', 'Duplicate records', 'String operations', 'Categorical data', 'Date and time operations', 'GroupBy', 'Aggregation', 'Transform', 'Map and apply', 'Vectorized operations'],
    objectives: ['Filter with & | ~ and query()', 'Clean dtypes, nulls and duplicates', 'Answer business questions with groupby/agg/transform'],
    prerequisites: ['p7-pandas-foundations', 'p3-args-functional'], difficulty: 'intermediate', domains: ['python', 'data-analysis'], estimatedMinutes: 65, status: 'complete',
    widgets: ['dataframe-filter'],
  },
  {
    id: 'p7-pandas-combine-reshape', phaseId: 'p7', title: 'Merging, Reshaping and Time Windows',
    summary: 'merge/join/concat, pivot tables, crosstab, melt, MultiIndex, rolling and window functions, method chaining, performance and export.',
    topics: ['Merge', 'Join', 'Concatenation', 'Pivot tables', 'Crosstab', 'Melt and reshaping', 'MultiIndex', 'Rolling operations', 'Window functions', 'Method chaining', 'Pandas performance optimization', 'Exporting datasets', 'End-to-end Pandas data analysis'],
    objectives: ['Merge like SQL joins and validate cardinality', 'Pivot and melt between wide/long', 'Compute rolling and cumulative metrics'],
    prerequisites: ['p7-pandas-transform'], difficulty: 'intermediate', domains: ['python', 'data-analysis', 'sql'], estimatedMinutes: 60, status: 'complete',
    widgets: ['dataframe-merge'],
  },
  // ───────────────────────── Phase 8 ─────────────────────────
  {
    id: 'p8-matplotlib-seaborn', phaseId: 'p8', title: 'Matplotlib and Seaborn: Figures, Axes and Core Charts',
    summary: 'The Figure/Axes model, line/bar/hist/scatter/box/violin/heatmap/pair plots, subplots, choosing and interpreting charts, misleading charts.',
    topics: ['Matplotlib', 'Seaborn', 'Figures and axes', 'Line charts', 'Bar charts', 'Histograms', 'Scatter plots', 'Box plots', 'Violin plots', 'Heatmaps', 'Distribution plots', 'Pair plots', 'Subplots', 'Choosing appropriate charts', 'Interpreting visualizations', 'Detecting misleading charts'],
    objectives: ['Use the object-oriented fig, ax API', 'Pick the right chart for the question', 'Spot truncated axes and other distortions'],
    prerequisites: ['p7-pandas-transform'], difficulty: 'intermediate', domains: ['python', 'data-analysis'], estimatedMinutes: 60, status: 'complete',
  },
  {
    id: 'p8-plotly-storytelling', phaseId: 'p8', title: 'Interactive Plotly Charts and Data Storytelling',
    summary: 'plotly.express, hover and facets, dashboards, narrative structure and communicating findings.',
    topics: ['Plotly', 'Interactive visualizations', 'Data storytelling', 'Communicating findings'],
    objectives: ['Build interactive charts with plotly.express', 'Structure a finding as context → insight → action'],
    prerequisites: ['p8-matplotlib-seaborn'], difficulty: 'intermediate', domains: ['data-analysis'], estimatedMinutes: 40, status: 'complete',
  },
  // ───────────────────────── Phase 9 ─────────────────────────
  {
    id: 'p9-scientific-stack', phaseId: 'p9', title: 'The Scientific Python Stack',
    summary: 'math and statistics modules, SciPy (stats, optimize), SymPy, Statsmodels and the Scikit-learn estimator API.',
    topics: ["Python's math module", "Python's statistics module", 'SciPy', 'scipy.stats', 'SciPy optimization', 'SymPy', 'Statsmodels', 'Scikit-learn fundamentals', 'Scikit-learn estimator API', 'Choosing appropriate scientific libraries'],
    objectives: ['Know which library solves which problem', 'Use fit/predict/transform consistently'],
    prerequisites: ['p6-numpy-computation', 'p5-inheritance-dataclasses'], difficulty: 'intermediate', domains: ['python', 'statistics'], estimatedMinutes: 50, status: 'planned',
  },
  // ───────────────────────── Phase 10 ─────────────────────────
  {
    id: 'p10-data-quality', phaseId: 'p10', title: 'Data Quality, Missing Data and Outliers',
    summary: 'DS workflow, measurement scales, quality assessment, imputation, duplicates, formats, outliers, validation and cleaning pipelines.',
    topics: ['Data Science workflow', 'Data types and measurement scales', 'Data quality assessment', 'Missing data', 'Data imputation', 'Duplicates', 'Inconsistent formats', 'Outliers', 'Data validation', 'Data cleaning pipelines'],
    objectives: ['Classify missingness (MCAR/MAR/MNAR)', 'Build a reusable cleaning pipeline'],
    prerequisites: ['p7-pandas-combine-reshape'], difficulty: 'intermediate', domains: ['data-analysis'], estimatedMinutes: 55, status: 'planned',
  },
  {
    id: 'p10-eda', phaseId: 'p10', title: 'Exploratory Data Analysis',
    summary: 'Univariate, bivariate and multivariate analysis, distributions, correlation, sampling bias, leakage and EDA reports.',
    topics: ['Univariate analysis', 'Bivariate analysis', 'Multivariate analysis', 'Distribution analysis', 'Correlation analysis', 'Sampling bias', 'Data leakage', 'Exploratory data analysis reports'],
    objectives: ['Run a structured EDA', 'Write an EDA report with caveats'],
    prerequisites: ['p10-data-quality', 'p8-matplotlib-seaborn'], difficulty: 'intermediate', domains: ['data-analysis', 'statistics'], estimatedMinutes: 55, status: 'planned',
  },
  // ───────────────────────── Phase 11 ─────────────────────────
  {
    id: 'p11-algebra-functions', phaseId: 'p11', title: 'Algebra, Notation, Functions, Exponents and Logs',
    summary: 'Σ and Π notation, functions and graphs, exponent and logarithm rules — each with manual and Python calculations.',
    topics: ['Algebra refresher', 'Mathematical notation', 'Functions and graphs', 'Exponents and logarithms'],
    objectives: ['Read summation notation', 'Use log rules for log-loss and growth rates'],
    prerequisites: ['p6-numpy-computation'], difficulty: 'beginner', domains: ['math'], estimatedMinutes: 45, status: 'planned',
  },
  {
    id: 'p11-linear-algebra', phaseId: 'p11', title: 'Linear Algebra for Data Science',
    summary: 'Vectors, matrices, dot products, multiplication, inverses, independence, eigenvectors and SVD.',
    topics: ['Scalars, vectors and matrices', 'Vector operations', 'Matrix multiplication', 'Dot products', 'Matrix inverses', 'Linear independence', 'Eigenvalues and eigenvectors', 'Singular value decomposition'],
    objectives: ['Compute products by hand and with NumPy', 'Explain eigenvectors geometrically'],
    prerequisites: ['p11-algebra-functions'], difficulty: 'intermediate', domains: ['math'], estimatedMinutes: 70, status: 'planned',
  },
  {
    id: 'p11-calculus-optimization', phaseId: 'p11', title: 'Calculus, Gradients and Gradient Descent',
    summary: 'Limits, derivatives, partial derivatives, the chain rule, gradients and optimisation by gradient descent.',
    topics: ['Limits', 'Derivatives', 'Partial derivatives', 'Chain rule', 'Gradients', 'Optimization', 'Gradient descent'],
    objectives: ['Differentiate MSE by hand', 'Implement gradient descent in NumPy'],
    prerequisites: ['p11-algebra-functions'], difficulty: 'intermediate', domains: ['math'], estimatedMinutes: 65, status: 'planned',
    widgets: ['gradient-descent'],
  },
  {
    id: 'p11-probability', phaseId: 'p11', title: 'Probability, Distributions and Simulation',
    summary: 'Probability rules, conditional probability, Bayes, random variables, expectation, variance, distributions, CLT and Monte Carlo.',
    topics: ['Probability fundamentals', 'Conditional probability', "Bayes' theorem", 'Random variables', 'Expected value', 'Variance', 'Probability distributions', 'Central limit theorem', 'Monte Carlo simulation'],
    objectives: ['Apply Bayes to diagnostic tests', 'Simulate the CLT'],
    prerequisites: ['p11-algebra-functions'], difficulty: 'intermediate', domains: ['probability', 'math'], estimatedMinutes: 70, status: 'planned',
    widgets: ['distributions', 'clt'],
  },
  // ───────────────────────── Phase 12 ─────────────────────────
  {
    id: 'p12-descriptive', phaseId: 'p12', title: 'Descriptive Statistics and Sampling',
    summary: 'Population vs sample, sampling methods, centre, spread, percentiles, covariance and correlation.',
    topics: ['Descriptive statistics', 'Inferential statistics', 'Population and sample', 'Sampling methods', 'Mean, median and mode', 'Variance and standard deviation', 'Percentiles and quartiles', 'Covariance and correlation'],
    objectives: ['Choose robust summaries for skewed data', 'Explain n-1 in sample variance'],
    prerequisites: ['p11-probability'], difficulty: 'beginner', domains: ['statistics'], estimatedMinutes: 50, status: 'planned',
  },
  {
    id: 'p12-inference', phaseId: 'p12', title: 'Sampling Distributions, Confidence Intervals and Hypothesis Tests',
    summary: 'Standard error, CIs, H0/H1, p-values, significance, errors, power, effect size and correct interpretation.',
    topics: ['Sampling distributions', 'Standard error', 'Confidence intervals', 'Hypothesis testing', 'Null and alternative hypotheses', 'P-values', 'Statistical significance', 'Practical significance', 'Type I and Type II errors', 'Statistical power', 'Effect size', 'Interpretation of statistical results'],
    objectives: ['Interpret a CI and p-value correctly', 'Compute required sample size'],
    prerequisites: ['p12-descriptive'], difficulty: 'intermediate', domains: ['statistics'], estimatedMinutes: 70, status: 'planned',
    widgets: ['confidence-intervals', 'hypothesis-test'],
  },
  {
    id: 'p12-tests-experiments', phaseId: 'p12', title: 'Statistical Tests, A/B Testing and Causal Inference',
    summary: 'z, t, chi-square, ANOVA, nonparametric tests, bootstrapping, multiple testing, A/B tests, confounding, causal inference and Bayesian statistics.',
    topics: ['Z-tests', 'T-tests', 'Chi-square tests', 'ANOVA', 'Nonparametric tests', 'Bootstrapping', 'Multiple hypothesis testing', 'A/B testing', 'Experimental design', 'Confounding variables', 'Causal inference', 'Bayesian statistics', 'Statistical assumptions'],
    objectives: ['Select the right test', 'Design and analyse an A/B test'],
    prerequisites: ['p12-inference'], difficulty: 'advanced', domains: ['statistics'], estimatedMinutes: 80, status: 'planned',
  },
  // ───────────────────────── Phase 13 ─────────────────────────
  {
    id: 'p13-analytical-sql', phaseId: 'p13', title: 'Analytical SQL and Window Functions',
    summary: 'Fundamentals refresher, aggregations, joins, subqueries, CTEs and window functions. Skippable via the SQL assessment.',
    topics: ['SQL fundamentals refresher', 'Analytical SQL', 'Aggregations', 'Joins', 'Subqueries', 'Common table expressions', 'Window functions'],
    objectives: ['Write CTE + window function queries', 'Translate SQL to Pandas and back'],
    prerequisites: ['p7-pandas-combine-reshape'], difficulty: 'intermediate', domains: ['sql'], estimatedMinutes: 55, status: 'planned',
  },
  {
    id: 'p13-sql-analytics-acquisition', phaseId: 'p13', title: 'Cohorts, Funnels, APIs and Data Pipelines',
    summary: 'Cohort, funnel and retention analysis; Python DB connections; REST APIs; public datasets; ETL/ELT; warehouses, lakes and quality checks.',
    topics: ['Cohort analysis', 'Funnel analysis', 'Customer retention analysis', 'Python database connections', 'REST API data acquisition', 'Public datasets', 'ETL and ELT', 'Data pipelines', 'Data warehouses', 'Data lakes', 'Data quality checks'],
    objectives: ['Build a retention cohort table', 'Ingest paginated API data with requests'],
    prerequisites: ['p13-analytical-sql', 'p4-exceptions-debugging'], difficulty: 'intermediate', domains: ['sql', 'data-analysis'], estimatedMinutes: 60, status: 'planned',
  },
  // ───────────────────────── Phase 14 ─────────────────────────
  {
    id: 'p14-ml-foundations', phaseId: 'p14', title: 'What Machine Learning Is',
    summary: 'AI vs ML, traditional programming vs learning, learning paradigms, features/targets, parameters vs hyperparameters, loss, training and inference.',
    topics: ['Artificial intelligence versus machine learning', 'Traditional programming versus machine learning', 'Supervised learning', 'Unsupervised learning', 'Semi-supervised learning', 'Self-supervised learning', 'Features and targets', 'Parameters and hyperparameters', 'Loss functions', 'Model training', 'Model inference'],
    objectives: ['Frame a problem as supervised/unsupervised', 'Explain loss minimisation'],
    prerequisites: ['p11-calculus-optimization', 'p12-descriptive', 'p9-scientific-stack'], difficulty: 'beginner', domains: ['ml'], estimatedMinutes: 50, status: 'planned',
  },
  {
    id: 'p14-ml-workflow', phaseId: 'p14', title: 'Generalisation, Validation and Pipelines',
    summary: 'Train/validation/test splits, over- and underfitting, bias-variance, baselines, cross-validation, leakage and sklearn pipelines.',
    topics: ['Training, validation and test datasets', 'Generalization', 'Overfitting and underfitting', 'Bias-variance trade-off', 'Baseline models', 'Cross-validation', 'Data leakage', 'Scikit-learn pipelines', 'End-to-end machine learning workflows'],
    objectives: ['Build a leakage-free pipeline', 'Compare to a baseline with CV'],
    prerequisites: ['p14-ml-foundations'], difficulty: 'intermediate', domains: ['ml'], estimatedMinutes: 60, status: 'planned',
  },
  // ───────────────────────── Phase 15 ─────────────────────────
  {
    id: 'p15-linear-models', phaseId: 'p15', title: 'Linear Regression and Regularisation',
    summary: 'Simple/multiple regression, OLS, polynomial features, Ridge, Lasso, Elastic Net and regression metrics.',
    topics: ['Linear regression', 'Multiple linear regression', 'Ordinary least squares', 'Polynomial regression', 'Ridge regression', 'Lasso regression', 'Elastic Net', 'Regression evaluation metrics'],
    objectives: ['Derive OLS and implement it in NumPy', 'Choose between Ridge and Lasso'],
    prerequisites: ['p14-ml-workflow', 'p11-linear-algebra'], difficulty: 'intermediate', domains: ['ml', 'math'], estimatedMinutes: 75, status: 'planned',
    widgets: ['linear-regression', 'gradient-descent'],
  },
  {
    id: 'p15-classification', phaseId: 'p15', title: 'Logistic Regression, KNN, Naive Bayes and SVM',
    summary: 'Probabilistic and geometric classifiers: their intuition, mechanics, assumptions and sklearn implementations.',
    topics: ['Logistic regression', 'K-nearest neighbors', 'Naive Bayes', 'Support vector machines'],
    objectives: ['Explain the sigmoid and log-loss', 'Compare decision boundaries'],
    prerequisites: ['p15-linear-models', 'p11-probability'], difficulty: 'intermediate', domains: ['ml'], estimatedMinutes: 75, status: 'planned',
    widgets: ['logistic-regression'],
  },
  {
    id: 'p15-trees-ensembles', phaseId: 'p15', title: 'Decision Trees and Ensembles',
    summary: 'Trees, bagging, random forests, boosting, gradient boosting, XGBoost, LightGBM and CatBoost.',
    topics: ['Decision trees', 'Random forests', 'Bagging', 'Boosting', 'Gradient boosting', 'XGBoost', 'LightGBM', 'CatBoost', 'Ensemble learning'],
    objectives: ['Compute Gini impurity by hand', 'Tune a gradient-boosted model'],
    prerequisites: ['p15-classification'], difficulty: 'advanced', domains: ['ml'], estimatedMinutes: 75, status: 'planned',
    widgets: ['decision-tree'],
  },
  {
    id: 'p15-evaluation', phaseId: 'p15', title: 'Classification Metrics, Thresholds and Imbalance',
    summary: 'Confusion matrices, accuracy, precision, recall, F1, ROC-AUC, PR curves, thresholds, imbalance, calibration, SMOTE and cost-sensitive evaluation.',
    topics: ['Classification evaluation metrics', 'Confusion matrices', 'Accuracy', 'Precision', 'Recall', 'F1 score', 'ROC-AUC', 'Precision-recall curves', 'Classification thresholds', 'Class imbalance', 'Probability calibration', 'SMOTE', 'Cost-sensitive evaluation'],
    objectives: ['Choose a metric from business costs', 'Pick a threshold deliberately'],
    prerequisites: ['p15-classification'], difficulty: 'intermediate', domains: ['ml', 'statistics'], estimatedMinutes: 65, status: 'planned',
    widgets: ['confusion-threshold'],
  },
  // ───────────────────────── Phase 16 ─────────────────────────
  {
    id: 'p16-clustering', phaseId: 'p16', title: 'Distances and Clustering',
    summary: 'Euclidean, Manhattan, cosine; k-means, hierarchical, DBSCAN, GMMs and silhouette scores.',
    topics: ['Distance metrics', 'Euclidean distance', 'Manhattan distance', 'Cosine similarity', 'K-means clustering', 'Hierarchical clustering', 'DBSCAN', 'Gaussian mixture models', 'Silhouette score'],
    objectives: ['Run k-means by hand', 'Choose k with silhouette'],
    prerequisites: ['p14-ml-workflow', 'p11-linear-algebra'], difficulty: 'intermediate', domains: ['ml'], estimatedMinutes: 60, status: 'planned',
    widgets: ['kmeans'],
  },
  {
    id: 'p16-dimensionality-anomalies', phaseId: 'p16', title: 'Dimensionality Reduction, Anomalies and Association Rules',
    summary: 'PCA and explained variance, t-SNE, UMAP, anomaly detection, Isolation Forest and market basket analysis.',
    topics: ['Dimensionality reduction', 'Principal component analysis', 'Explained variance', 't-SNE', 'UMAP', 'Anomaly detection', 'Isolation Forest', 'Association rule mining', 'Market basket analysis'],
    objectives: ['Interpret explained variance', 'Compute support, confidence and lift'],
    prerequisites: ['p16-clustering'], difficulty: 'advanced', domains: ['ml', 'math'], estimatedMinutes: 65, status: 'planned',
    widgets: ['pca'],
  },
  // ───────────────────────── Phase 17 ─────────────────────────
  {
    id: 'p17-feature-engineering', phaseId: 'p17', title: 'Feature Engineering',
    summary: 'Transformations, one-hot/ordinal/target encoding, scaling, selection, extraction, polynomial and interaction features, ColumnTransformer and custom transformers.',
    topics: ['Numerical feature transformations', 'Categorical encoding', 'One-hot encoding', 'Ordinal encoding', 'Target encoding', 'Feature scaling', 'Normalization and standardization', 'Feature selection', 'Feature extraction', 'Polynomial features', 'Interaction features', 'Scikit-learn Pipeline', 'ColumnTransformer', 'Custom transformers'],
    objectives: ['Build a ColumnTransformer pipeline', 'Avoid target-encoding leakage'],
    prerequisites: ['p15-evaluation'], difficulty: 'intermediate', domains: ['ml'], estimatedMinutes: 70, status: 'planned',
  },
  {
    id: 'p17-tuning-explainability', phaseId: 'p17', title: 'Tuning, Diagnostics and Explainability',
    summary: 'Grid/random/Bayesian search, Optuna, learning and validation curves, nested CV, error analysis, feature importance, SHAP, LIME and responsible ML.',
    topics: ['Hyperparameter tuning', 'Grid search', 'Random search', 'Bayesian optimization', 'Optuna', 'Learning curves', 'Validation curves', 'Nested cross-validation', 'Error analysis', 'Feature importance', 'SHAP', 'LIME', 'Model explainability', 'Responsible machine learning'],
    objectives: ['Tune without overfitting the validation set', 'Explain a prediction with SHAP'],
    prerequisites: ['p17-feature-engineering'], difficulty: 'advanced', domains: ['ml'], estimatedMinutes: 70, status: 'planned',
  },
  // ───────────────────────── Phase 18 (optional) ─────────────────────────
  {
    id: 'p18-time-series', phaseId: 'p18', title: 'Time-Series Analysis and Forecasting', optional: true,
    summary: 'Trend, seasonality, stationarity, lags, autocorrelation, ARIMA/SARIMA, forecasting models, time-series CV and metrics.',
    topics: ['Trend and seasonality', 'Stationarity', 'Lag features', 'Autocorrelation', 'ARIMA and SARIMA', 'Forecasting models', 'Time-series cross-validation', 'Forecasting metrics'],
    objectives: ['Decompose a series', 'Validate forecasts without look-ahead'],
    prerequisites: ['p17-feature-engineering', 'p7-pandas-combine-reshape'], difficulty: 'advanced', domains: ['ml', 'statistics'], estimatedMinutes: 80, status: 'planned',
    widgets: ['time-series'],
  },
  {
    id: 'p18-nlp', phaseId: 'p18', title: 'Natural Language Processing', optional: true,
    summary: 'Preprocessing, tokenisation, stemming/lemmatisation, bag of words, TF-IDF, classification, sentiment, embeddings, transformers and Hugging Face.',
    topics: ['Text preprocessing', 'Tokenization', 'Stemming and lemmatization', 'Bag of words', 'TF-IDF', 'Text classification', 'Sentiment analysis', 'Word embeddings', 'Transformers', 'Hugging Face'],
    objectives: ['Build a TF-IDF classifier', 'Fine-tune a small transformer'],
    prerequisites: ['p17-feature-engineering'], difficulty: 'advanced', domains: ['ml'], estimatedMinutes: 80, status: 'planned',
  },
  {
    id: 'p18-deep-learning', phaseId: 'p18', title: 'Deep Learning', optional: true,
    summary: 'Perceptrons, activations, forward and back propagation, optimisers, PyTorch, Keras, CNNs, RNNs, LSTMs, transformers and transfer learning.',
    topics: ['Neural networks', 'Perceptrons', 'Activation functions', 'Forward propagation', 'Backpropagation', 'Optimization', 'PyTorch', 'TensorFlow and Keras', 'CNNs', 'RNNs', 'LSTMs', 'Transformers', 'Transfer learning'],
    objectives: ['Implement backprop for a 2-layer net', 'Train a model in PyTorch'],
    prerequisites: ['p17-tuning-explainability', 'p11-calculus-optimization'], difficulty: 'advanced', domains: ['ml', 'math'], estimatedMinutes: 90, status: 'planned',
    widgets: ['neural-network'],
  },
  // ───────────────────────── Phase 19 ─────────────────────────
  {
    id: 'p19-reproducible-ml', phaseId: 'p19', title: 'Reproducible ML Projects',
    summary: 'Repo structure, notebook-to-production, data validation, testing ML systems, experiment tracking, MLflow, DVC and versioning.',
    topics: ['Reproducible machine learning projects', 'Data Science repository structure', 'Notebook-to-production workflows', 'Data validation', 'Testing machine learning systems', 'Experiment tracking', 'MLflow', 'DVC', 'Data and model versioning'],
    objectives: ['Track experiments with MLflow', 'Version data with DVC'],
    prerequisites: ['p17-tuning-explainability', 'p4-testing-projects'], difficulty: 'intermediate', domains: ['ml'], estimatedMinutes: 60, status: 'planned',
  },
  {
    id: 'p19-serving-monitoring', phaseId: 'p19', title: 'Serving, Deployment and Monitoring',
    summary: 'Serialisation, FastAPI, batch vs real-time inference, Docker, CI/CD, monitoring, data and concept drift, retraining, cloud ML and system design.',
    topics: ['Model serialization', 'FastAPI', 'Batch inference', 'Real-time inference', 'Docker', 'CI/CD', 'Model monitoring', 'Data drift', 'Concept drift', 'Model retraining', 'Cloud machine learning', 'Machine learning system design'],
    objectives: ['Serve a model with FastAPI in Docker', 'Detect drift with PSI/KS tests'],
    prerequisites: ['p19-reproducible-ml'], difficulty: 'advanced', domains: ['ml'], estimatedMinutes: 70, status: 'planned',
  },
  // ───────────────────────── Phase 20 ─────────────────────────
  {
    id: 'p20-role-business', phaseId: 'p20', title: 'The Data Scientist Role and Business Problem Framing',
    summary: 'Role comparisons, problem formulation, analytical thinking, metrics, success criteria, methodology choice and when not to use ML.',
    topics: ['Responsibilities of a Data Scientist', 'Differences between Data Scientists, Data Analysts, Data Engineers and Machine Learning Engineers', 'Business problem formulation', 'Analytical thinking', 'Business metrics', 'Defining success criteria', 'Selecting analytical methodologies', 'When not to use machine learning'],
    objectives: ['Turn a vague request into a measurable question'],
    prerequisites: ['p12-descriptive'], difficulty: 'beginner', domains: ['data-analysis'], estimatedMinutes: 40, status: 'planned',
  },
  {
    id: 'p20-communication-career', phaseId: 'p20', title: 'Communication, Portfolio and Interviews',
    summary: 'Communicating uncertainty, presenting, measuring impact, portfolio, reports, and Python/SQL/stats/ML/case interviews; presenting SE experience.',
    topics: ['Communicating uncertainty', 'Presenting findings', 'Measuring business impact', 'Building a professional portfolio', 'Writing Data Science reports', 'Python interviews', 'SQL interviews', 'Statistics interviews', 'Machine learning interviews', 'Business case interviews', 'Presenting transferable Software Engineering experience'],
    objectives: ['Publish three portfolio projects', 'Pass mock interviews in each domain'],
    prerequisites: ['p20-role-business', 'p15-evaluation'], difficulty: 'intermediate', domains: ['data-analysis', 'ml'], estimatedMinutes: 50, status: 'planned',
  },
];

const byId = new Map(CHAPTERS.map((c) => [c.id, c]));
export const chapterById = (id: string) => byId.get(id);
export const chaptersInPhase = (phaseId: string) => CHAPTERS.filter((c) => c.phaseId === phaseId);
export const chapterIndex = (id: string) => CHAPTERS.findIndex((c) => c.id === id);
