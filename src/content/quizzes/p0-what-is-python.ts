import type { QuizQuestion } from '../../types';

const quiz: QuizQuestion[] = [
  {
    id: 'p0w-1', kind: 'concept', reference: 'Compiled versus interpreted languages',
    prompt: 'Which statement best describes how CPython runs a `.py` file?',
    options: [
      { text: 'It compiles the source to bytecode, then an interpreter loop executes the bytecode.', why: 'Correct. CPython is both a compiler (to bytecode) and an interpreter (of bytecode).' },
      { text: 'It compiles the source directly to native machine code before running.', why: 'That describes C, C++ or Rust. Standard CPython does not produce native code.' },
      { text: 'It reads and executes the source text line by line without any compilation step.', why: 'The whole file is parsed and compiled to bytecode first, which is why a syntax error on line 50 stops line 1 from running.' },
      { text: 'It JIT-compiles every function to machine code, like the .NET CLR.', why: 'Standard CPython has no JIT enabled (3.13 has an experimental one, off by default).' },
    ],
    correct: 0,
    explanation: 'Source → tokens → AST → bytecode (code objects) → executed by the evaluation loop in `ceval.c`.',
  },
  {
    id: 'p0w-2', kind: 'output', reference: 'Python versus C#, JavaScript and TypeScript',
    prompt: 'What happens when this line runs in Python?',
    code: 'print("3" + 4)',
    options: [
      { text: 'It prints `34`', why: 'That is the JavaScript (and C#) result. Python does not convert implicitly between str and int.' },
      { text: 'It prints `7`', why: 'Python never converts a string to a number implicitly.' },
      { text: 'It raises `TypeError`', why: 'Correct. Python is strongly typed, so you must convert explicitly with `str(4)` or `int("3")`.' },
      { text: 'It raises `SyntaxError`', why: 'The syntax is valid. The problem is the operand types, which are discovered only at runtime.' },
    ],
    correct: 2,
    explanation: '`TypeError: can only concatenate str (not "int") to str`. Strong typing means no silent coercion; dynamic typing means the check happens at runtime.',
  },
  {
    id: 'p0w-3', kind: 'comparison', reference: 'Typing: dynamic and strong',
    prompt: 'Which pair correctly classifies Python and JavaScript?',
    options: [
      { text: 'Python: static and strong; JavaScript: dynamic and weak', why: 'Python is not statically typed. Type hints are optional and are not enforced at runtime.' },
      { text: 'Python: dynamic and strong; JavaScript: dynamic and weak', why: 'Correct. Both check types at runtime, but only JavaScript coerces freely between types.' },
      { text: 'Python: dynamic and weak; JavaScript: dynamic and strong', why: 'Reversed. JavaScript is the one that coerces (`"3" * 4 === 12`).' },
      { text: 'Both are static and strong', why: 'Neither checks types before running (TypeScript adds compile-time checks to JS, but they are erased).' },
    ],
    correct: 1,
    explanation: '"Dynamic" is about *when* types are checked (at runtime). "Strong" is about *whether* unrelated types are converted implicitly (they are not, in Python).',
  },
  {
    id: 'p0w-4', kind: 'code-reading', reference: 'How Python executes code',
    prompt: 'This file contains a syntax error on line 3. What is printed when you run it?',
    code: 'print("A")\nprint("B")\nprint("C"',
    options: [
      { text: '`A` and `B`, then a `SyntaxError`', why: 'This is the most common misconception. Python parses the whole file before executing any of it.' },
      { text: 'Only a `SyntaxError`; nothing else is printed', why: 'Correct. Parsing fails, so no bytecode is ever executed.' },
      { text: '`A`, `B` and `C`', why: 'The unclosed parenthesis is a fatal parse error.' },
      { text: '`A`, then a `SyntaxError`', why: 'No line runs: parsing happens before execution.' },
    ],
    correct: 1,
    explanation: 'Syntax and indentation errors are raised during parsing, before execution starts. Runtime errors (`NameError`, `TypeError`) happen only when their line runs, so earlier lines will have executed.',
  },
  {
    id: 'p0w-5', kind: 'output', reference: 'Python versus C#, JavaScript and TypeScript',
    prompt: 'What does `print(2 ** 64)` output in Python?',
    options: [
      { text: '`18446744073709551616`', why: 'Correct. Python integers have arbitrary precision and never overflow.' },
      { text: '`0`, because a 64-bit integer overflows', why: 'Python `int` is not fixed-width.' },
      { text: '`1.8446744073709552e+19`', why: 'That is what JavaScript prints because its numbers are 64-bit floats. `2 ** 64` in Python stays an exact int.' },
      { text: '`OverflowError`', why: 'Integer arithmetic does not overflow. (Converting a huge int to float can raise `OverflowError`, but that is not what happens here.)' },
    ],
    correct: 0,
    explanation: 'Python ints grow as needed. NumPy arrays, however, use fixed-width types like `int64` and *can* overflow — an important difference you will meet in Phase 6.',
  },
  {
    id: 'p0w-6', kind: 'concept', reference: 'Why Python is widely used in Data Science',
    prompt: 'Why can Python be fast enough for large-scale numerical work despite slow loops?',
    options: [
      { text: 'Python automatically parallelises loops across CPU cores.', why: 'It does not. The GIL even prevents threads from running Python bytecode in parallel.' },
      { text: 'Libraries such as NumPy and Pandas perform the heavy computation in compiled C/C++/Fortran code.', why: 'Correct. Python orchestrates; compiled code does the per-element work.' },
      { text: 'Data Science code is always small, so speed never matters.', why: 'Datasets of millions of rows are routine. Speed matters, which is why vectorisation is taught.' },
      { text: 'CPython compiles hot loops to GPU code.', why: 'CPython does not. Some libraries (PyTorch, CuPy) use GPUs, but through their own compiled kernels.' },
    ],
    correct: 1,
    explanation: 'Vectorised operations run one compiled loop over contiguous memory, avoiding per-element bytecode dispatch and object allocation.',
  },
  {
    id: 'p0w-7', kind: 'concept', reference: 'Introduction to CPython',
    prompt: 'What is Pyodide, which this app uses to run your code?',
    options: [
      { text: 'A Python-to-JavaScript transpiler', why: 'Pyodide does not translate your code to JS. It runs the real CPython interpreter.' },
      { text: 'CPython compiled to WebAssembly', why: 'Correct. That is why its behaviour matches desktop Python.' },
      { text: 'A simplified teaching dialect of Python', why: 'It is full CPython with the standard library and packages such as NumPy and Pandas.' },
      { text: 'A remote server that executes Python and returns results', why: 'Execution happens locally, inside your browser.' },
    ],
    correct: 1,
    explanation: 'Implementations include CPython (reference), PyPy (JIT), Pyodide (WebAssembly) and MicroPython (microcontrollers).',
  },
  {
    id: 'p0w-8', kind: 'concept', reference: 'The GIL',
    prompt: 'You use 8 threads to run a pure-Python, CPU-heavy loop in standard CPython. What speed-up should you expect?',
    options: [
      { text: 'About 8×', why: 'The GIL lets only one thread execute Python bytecode at a time.' },
      { text: 'About 1× (no meaningful speed-up), possibly slower', why: 'Correct. Use processes or vectorised libraries for CPU-bound work.' },
      { text: 'Exactly 4×, because of hyper-threading', why: 'Hyper-threading is irrelevant here. The GIL serialises bytecode execution.' },
      { text: 'It raises an error because CPython does not support threads', why: 'Threads work, and are useful for I/O-bound tasks.' },
    ],
    correct: 1,
    explanation: 'For CPU-bound Python, use `multiprocessing`/`ProcessPoolExecutor` or vectorised libraries that release the GIL. Threads remain useful for I/O.',
  },
  {
    id: 'p0w-9', kind: 'debugging', reference: 'How Python executes code',
    prompt: 'A traceback ends with `NameError: name \'totl\' is not defined`. Where should you look first?',
    options: [
      { text: 'At the top of the traceback, because it shows the most recent call', why: 'Python prints the most recent call *last*, unlike .NET.' },
      { text: 'At the last line(s): the exception, and the line just above it that shows the failing code', why: 'Correct. Read Python tracebacks bottom-up.' },
      { text: 'In the `__pycache__` folder', why: 'Cached bytecode is never the cause of a NameError.' },
      { text: 'At the compiler output, since NameErrors are found at compile time', why: 'Name lookups happen at runtime in Python. That is why typos are found only when the line runs.' },
    ],
    correct: 1,
    explanation: 'The last line names the exception. The frame above it shows the file, line number and source of the failing statement. Here `totl` is probably a typo for `total`.',
  },
  {
    id: 'p0w-10', kind: 'concept', reference: 'Seeing the bytecode',
    prompt: 'Why does `def add(a, b): return a + b` work for both numbers and strings?',
    options: [
      { text: 'Python generates separate machine code for each type at compile time.', why: 'There is no type-specialised compilation step. One bytecode sequence serves every type.' },
      { text: 'The `BINARY_OP (+)` instruction looks up the operand\'s type at runtime and calls its addition method.', why: 'Correct. This is dynamic dispatch, which is flexible but costs time on every operation.' },
      { text: '`+` converts both operands to strings first.', why: 'Then `add(2, 3)` would give `"23"`. It gives `5`.' },
      { text: 'Type hints tell Python which version to use.', why: 'There are no hints here, and hints are not used at runtime anyway.' },
    ],
    correct: 1,
    explanation: 'Use `dis.dis(add)` to see the bytecode. The same `BINARY_OP` dispatches to `int.__add__`, `str.__add__` or `list.__add__` depending on the runtime type.',
  },
  {
    id: 'p0w-11', kind: 'concept', reference: '`__pycache__` and .pyc files',
    prompt: 'What is in a `__pycache__` folder, and is it safe to delete?',
    options: [
      { text: 'Compiled bytecode of imported modules; safe to delete because it is regenerated', why: 'Correct. Also add it to `.gitignore`.' },
      { text: 'Downloaded packages; deleting it uninstalls them', why: 'Installed packages live in `site-packages`, not `__pycache__`.' },
      { text: 'Native machine code; deleting it makes Python slower permanently', why: 'It holds bytecode, not machine code, and it is rebuilt on the next import.' },
      { text: 'Your notebook outputs; deleting it loses results', why: 'Notebook outputs are stored inside the `.ipynb` file.' },
    ],
    correct: 0,
    explanation: 'CPython caches the bytecode of *imported* modules as `.pyc` files to skip parsing and compiling next time. The script you run directly is not cached.',
  },
  {
    id: 'p0w-12', kind: 'scenario', reference: 'Common mistakes',
    prompt: 'A colleague used to C# writes a nested pure-Python `for` loop over 20 million rows to compute a column, and it takes minutes. What is the best advice?',
    options: [
      { text: 'Rewrite the loop with threads.', why: 'The GIL prevents speed-ups for CPU-bound pure-Python loops.' },
      { text: 'Use a vectorised NumPy/Pandas expression that operates on whole columns.', why: 'Correct. One compiled loop replaces 20 million rounds of bytecode dispatch.' },
      { text: 'Add type hints so CPython compiles the loop to native code.', why: 'Type hints do not change runtime performance in CPython.' },
      { text: 'Switch to Python 2, which is faster.', why: 'Python 2 is end-of-life and not faster. Python 3.11+ is substantially faster than earlier versions.' },
    ],
    correct: 1,
    explanation: 'Vectorisation (Phase 6) is the single most important performance habit in Data Science Python.',
  },
];

export default quiz;
