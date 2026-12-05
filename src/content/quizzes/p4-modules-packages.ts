import type { QuizQuestion } from '../../types';

const quiz: QuizQuestion[] = [
  {
    id: 'p4m-1', kind: 'concept', reference: 'Python modules',
    prompt: 'What happens to top-level `print(...)` calls in a module when you import it?',
    options: [
      { text: 'They are ignored; only definitions are imported', why: 'Importing executes the whole file.' },
      { text: 'They run, once, the first time the module is imported', why: 'Correct.' },
      { text: 'They run on every `import` statement', why: 'Later imports use the cached module in `sys.modules`.' },
      { text: 'They cause a `SyntaxError`', why: 'Any statement is allowed at the top level.' },
    ],
    correct: 1,
    explanation: 'Keep module top levels free of side effects; put script behaviour under the main guard.',
  },
  {
    id: 'p4m-2', kind: 'output', reference: 'What `import pandas as pd` does, step by step',
    prompt: 'After `import pandas as pd`, what does `pandas.DataFrame` give?',
    options: [
      { text: 'The DataFrame class', why: 'Only `pd` is bound in your namespace.' },
      { text: '`NameError: name \'pandas\' is not defined`', why: 'Correct.' },
      { text: '`ModuleNotFoundError`', why: 'The module was found; the name `pandas` simply was not bound.' },
      { text: '`AttributeError`', why: 'The error is about the name `pandas`, not an attribute.' },
    ],
    correct: 1,
    explanation: '`as pd` binds only the alias; the module is cached as `sys.modules["pandas"]`.',
  },
  {
    id: 'p4m-3', kind: 'debugging', reference: 'The two most common import errors',
    prompt: 'Your script `random.py` does `import random; random.randint(1, 6)` and fails with `AttributeError`. Why?',
    options: [
      { text: '`randint` was removed from Python', why: 'It still exists.' },
      { text: 'Your file shadows the standard `random` module, because the script\'s directory is searched first', why: 'Correct.' },
      { text: '`random` must be installed with pip', why: 'It is part of the standard library.' },
      { text: 'You need `from random import *`', why: 'That would still import your own file.' },
    ],
    correct: 1,
    explanation: 'Rename the file (and delete its `__pycache__`). Never name files `pandas.py`, `numpy.py`, `random.py` and so on.',
  },
  {
    id: 'p4m-4', kind: 'scenario', reference: 'The two most common import errors',
    prompt: 'In a notebook, `import seaborn` fails right after you ran `pip install seaborn` in a terminal. What is the most likely cause, and what is the fix?',
    options: [
      { text: 'Seaborn is incompatible with notebooks', why: 'It is used in notebooks constantly.' },
      { text: 'The terminal\'s `pip` installed into a different environment from the kernel\'s; run `%pip install seaborn` in the notebook', why: 'Correct.' },
      { text: 'You need to reboot the computer', why: 'At most, restart the kernel.' },
      { text: 'The import name is `sns`', why: '`sns` is just the conventional alias.' },
    ],
    correct: 1,
    explanation: 'Compare `sys.executable` in the notebook with `which python` in the terminal.',
  },
  {
    id: 'p4m-5', kind: 'syntax', reference: 'Import aliases',
    prompt: 'Which is the conventional import for Matplotlib\'s plotting interface?',
    options: [
      { text: '`import matplotlib as plt`', why: '`plt` refers to the `pyplot` submodule.' },
      { text: '`import matplotlib.pyplot as plt`', why: 'Correct.' },
      { text: '`from matplotlib import *`', why: 'Avoid wildcard imports.' },
      { text: '`import pyplot`', why: '`pyplot` is a submodule of `matplotlib`.' },
    ],
    correct: 1,
    explanation: 'Use community aliases exactly: `np`, `pd`, `plt`, `sns`.',
  },
  {
    id: 'p4m-6', kind: 'output', reference: 'Modules are cached: `sys.modules`',
    prompt: '`config.py` contains `threshold = 0.5`. What does the last line print?',
    code: 'import config\nfrom config import threshold\nconfig.threshold = 0.9\nprint(threshold)',
    options: [
      { text: '`0.9`', why: '`threshold` was bound to the value when imported.' },
      { text: '`0.5`', why: 'Correct. Rebinding `config.threshold` does not affect your separate name.' },
      { text: '`NameError`', why: '`threshold` was imported.' },
      { text: '`AttributeError`', why: 'Module attributes can be reassigned.' },
    ],
    correct: 1,
    explanation: '`from m import x` binds a new name to the current object; it is not a live link.',
  },
  {
    id: 'p4m-7', kind: 'concept', reference: 'Understanding `__name__`',
    prompt: 'What is `__name__` inside `report.py` when you run `python report.py`?',
    options: [
      { text: '`"report"`', why: 'That is its value when the file is imported.' },
      { text: '`"__main__"`', why: 'Correct.' },
      { text: '`"report.py"`', why: '`__name__` is a module name, not a file name.' },
      { text: '`None`', why: 'Every module has a name.' },
    ],
    correct: 1,
    explanation: 'This is what the main guard tests.',
  },
  {
    id: 'p4m-8', kind: 'scenario', reference: 'Understanding `if __name__ == "__main__"`',
    prompt: 'Importing `train.py` from a test starts a 30-minute training job. What is the fix?',
    options: [
      { text: 'Never import scripts', why: 'Importing their functions is how you test them.' },
      { text: 'Move the job into `main()` and call it under `if __name__ == "__main__":`', why: 'Correct.' },
      { text: 'Wrap the import in `try/except`', why: 'The job would still run.' },
      { text: 'Use `from train import *`', why: 'That still executes the module.' },
    ],
    correct: 1,
    explanation: 'The guard separates library code (importable) from program code (run directly).',
  },
  {
    id: 'p4m-9', kind: 'concept', reference: 'Packages',
    prompt: 'What does `__init__.py` do in a package directory?',
    options: [
      { text: 'Nothing; it is a historical leftover', why: 'It marks a regular package and runs on import.' },
      { text: 'Marks the directory as a regular package and runs when the package is imported, often re-exporting the public API', why: 'Correct.' },
      { text: 'Installs the package\'s dependencies', why: 'Installation is done by pip using `pyproject.toml`.' },
      { text: 'Defines the class that constructs objects', why: 'You may be thinking of `__init__` methods in classes.' },
    ],
    correct: 1,
    explanation: '`pd.DataFrame` is defined in `pandas/core/frame.py` and re-exported by `pandas/__init__.py`.',
  },
  {
    id: 'p4m-10', kind: 'debugging', reference: 'Absolute and relative imports',
    prompt: '`python mylib/stats/summary.py` fails with `ImportError: attempted relative import with no known parent package`. How should you run it?',
    options: [
      { text: '`python -m mylib.stats.summary` from the project root', why: 'Correct. Running it as a module keeps the package context.' },
      { text: 'Replace relative imports with `sys.path.append("..")`', why: 'That is a fragile hack.' },
      { text: 'Delete `__init__.py`', why: 'That does not restore the package context.' },
      { text: 'Rename the file to `__main__.py`', why: 'That changes nothing about how it is run.' },
    ],
    correct: 0,
    explanation: 'Relative imports are resolved against the package, which only exists when the module is imported as part of it.',
  },
  {
    id: 'p4m-11', kind: 'concept', reference: 'Third-party libraries',
    prompt: 'Which command installs the library you import as `sklearn`?',
    options: [
      { text: '`pip install sklearn`', why: 'That is a deprecated placeholder package; installing it fails.' },
      { text: '`pip install scikit-learn`', why: 'Correct. The install and import names differ.' },
      { text: '`pip install sk-learn`', why: 'That is not its name.' },
      { text: '`import sklearn` installs it automatically', why: 'Python never installs packages on import.' },
    ],
    correct: 1,
    explanation: 'Other mismatches: `beautifulsoup4` → `bs4`, `pillow` → `PIL`, `opencv-python` → `cv2`.',
  },
  {
    id: 'p4m-12', kind: 'code-reading', reference: 'Why `from module import *` is dangerous',
    prompt: 'After `from math import *`, why does `pow(2, 3)` return `8.0` instead of `8`?',
    options: [
      { text: '`math.pow` silently replaced the built-in `pow` in your namespace', why: 'Correct.' },
      { text: 'Python always returns floats from `pow`', why: 'The built-in returns `8` for ints.' },
      { text: '`import *` converts all numbers to floats', why: 'It only binds names.' },
      { text: 'It is a rounding error', why: 'The difference is int vs float, not rounding.' },
    ],
    correct: 0,
    explanation: 'Global names shadow built-ins (LEGB), and `import *` creates many globals at once.',
  },
  {
    id: 'p4m-13', kind: 'comparison', reference: 'Comparisons with other languages',
    prompt: 'How does Python\'s `import json` differ from C#\'s `using System.Text.Json;`?',
    options: [
      { text: 'They are identical', why: 'The C# directive executes nothing.' },
      { text: 'Python\'s import executes the module (once) and creates a module object; C#\'s `using` only shortens names', why: 'Correct.' },
      { text: 'C#\'s `using` downloads the package', why: 'Packages come from NuGet references.' },
      { text: 'Python cannot import standard library modules', why: 'It can.' },
    ],
    correct: 1,
    explanation: 'JavaScript ES modules are the closer analogy: importing executes the file once.',
  },
];

export default quiz;
