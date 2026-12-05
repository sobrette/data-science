import type { QuizQuestion } from '../../types';

const quiz: QuizQuestion[] = [
  {
    id: 'p0i-1', kind: 'output', reference: 'Understanding the print() function',
    prompt: 'What does this print?',
    code: 'print("2025", "01", "31", sep="-")',
    options: [
      { text: '`2025 01 31`', why: 'That would be the default `sep=" "`. Here `sep` is overridden.' },
      { text: '`2025-01-31`', why: 'Correct. `sep` is inserted between the objects.' },
      { text: '`2025-01-31-`', why: '`sep` goes only *between* objects. What comes after the last one is controlled by `end`.' },
      { text: '`20250131`', why: 'That would need `sep=""`.' },
    ],
    correct: 1,
    explanation: '`print(*objects, sep=" ", end="\\n")`: `sep` joins the objects; `end` is written once at the end.',
  },
  {
    id: 'p0i-2', kind: 'output', reference: 'Understanding the print() function',
    prompt: 'How many lines of output does this produce?',
    code: 'print("a", end="")\nprint("b")\nprint()\nprint("c")',
    options: [
      { text: '2', why: 'Count the empty line printed by `print()` with no arguments.' },
      { text: '3', why: 'Correct: `ab`, an empty line, then `c`.' },
      { text: '4', why: '`end=""` suppresses the newline after `a`, so `a` and `b` share a line.' },
      { text: '1', why: 'The second and third calls end with newlines.' },
    ],
    correct: 1,
    explanation: 'Output is `ab`, a blank line, then `c`. `end=""` removes the newline after `a`; `print()` writes only its `end`, a newline.',
  },
  {
    id: 'p0i-3', kind: 'debugging', reference: 'Running Python scripts',
    prompt: 'You type `python hello.py` and get `SyntaxError: invalid syntax`. The file contains only `print("hi")`. What is the likely cause?',
    options: [
      { text: 'The file is not saved as UTF-8.', why: 'An encoding problem would give a different error, and ASCII text is valid UTF-8 anyway.' },
      { text: 'You typed the command inside the Python REPL (`>>>`) instead of the system shell.', why: 'Correct. The REPL tries to parse `python hello.py` as Python code.' },
      { text: 'Python 3 does not support `print("hi")`.', why: 'That is exactly the Python 3 syntax.' },
      { text: 'The file must be named `main.py`.', why: 'Any file name works.' },
    ],
    correct: 1,
    explanation: 'Leave the REPL with `exit()` (or Ctrl+D / Ctrl+Z Enter), then run the command in the terminal.',
  },
  {
    id: 'p0i-4', kind: 'concept', reference: 'Configuring environment variables and PATH',
    prompt: 'On Windows, Python is installed but `python` gives "not recognized as an internal or external command". What is the most likely fix?',
    options: [
      { text: 'Add the Python install folder (and its `Scripts` folder) to `PATH`, then open a new terminal.', why: 'Correct. Also check that the Store alias is not intercepting the command.' },
      { text: 'Reinstall Windows.', why: 'Far too drastic. This is a `PATH` configuration problem.' },
      { text: 'Rename `python.exe` to `python.cmd`.', why: 'Renaming executables breaks things. Fix `PATH` instead.' },
      { text: 'Run the command from the `C:\\` root folder.', why: 'The shell searches `PATH`, not the current folder, for most commands.' },
    ],
    correct: 0,
    explanation: 'The shell searches `PATH` directories in order. The installer option "Add python.exe to PATH" does this for you. Running terminals keep their old environment until restarted.',
  },
  {
    id: 'p0i-5', kind: 'concept', reference: 'Using the Python interactive shell',
    prompt: 'In the REPL, typing `"Ada".upper()` shows `\'ADA\'` with quotes, but `print("Ada".upper())` shows `ADA`. Why?',
    options: [
      { text: 'The REPL echoes values using `repr()`, while `print` uses `str()`.', why: 'Correct. `repr` aims to be unambiguous and often valid Python.' },
      { text: 'The REPL uses Python 2.', why: 'It is the same interpreter.' },
      { text: '`upper()` returns a different type in the REPL.', why: 'It returns a `str` in both cases. Only the display differs.' },
      { text: 'Quotes indicate an error.', why: 'They are just how `repr` shows a string.' },
    ],
    correct: 0,
    explanation: 'Use `print(repr(x))` in scripts to see hidden characters such as `\\n` or trailing spaces.',
  },
  {
    id: 'p0i-6', kind: 'scenario', reference: 'Creating a Python file',
    prompt: 'A learner saves a script as `random.py` containing `import random; print(random.randint(1, 6))` and gets `AttributeError: module \'random\' has no attribute \'randint\'`. Why?',
    options: [
      { text: '`randint` was removed from Python 3.', why: 'It exists and is widely used.' },
      { text: 'The file shadows the standard-library `random` module, so `import random` imports the file itself.', why: 'Correct. The script\'s folder comes first on `sys.path`.' },
      { text: 'The `random` module must be installed with pip.', why: 'It is part of the standard library.' },
      { text: 'Modules cannot be imported in a script.', why: 'Imports are how scripts use libraries.' },
    ],
    correct: 1,
    explanation: 'Never name files after modules you import (`random.py`, `pandas.py`, `numpy.py`). Rename the file and delete any `__pycache__` folder.',
  },
  {
    id: 'p0i-7', kind: 'concept', reference: 'Running Python from a terminal',
    prompt: 'What does `python -m pip install pandas` guarantee that plain `pip install pandas` does not?',
    options: [
      { text: 'A faster download', why: 'The speed is the same.' },
      { text: 'That pandas is installed for the exact interpreter named `python`', why: 'Correct. `-m` runs the pip module belonging to that interpreter.' },
      { text: 'That pandas is installed system-wide for all users', why: 'It installs wherever that interpreter installs: a venv, user site, or system.' },
      { text: 'That the newest pandas is used', why: 'Version selection is identical.' },
    ],
    correct: 1,
    explanation: 'With several Pythons installed, `pip` on `PATH` may belong to a different one than `python`. `-m` removes the ambiguity.',
  },
  {
    id: 'p0i-8', kind: 'code-reading', reference: 'Running Python scripts',
    prompt: 'File `tools.py` ends with `if __name__ == "__main__": main()`. Another file runs `import tools`. Does `main()` run?',
    options: [
      { text: 'Yes, importing executes the whole file including `main()`.', why: 'The top-level code does run on import, but `__name__` is `"tools"`, so the condition is false.' },
      { text: 'No, because when imported, `tools.__name__` is `"tools"`, not `"__main__"`.', why: 'Correct. The guard prevents side effects on import.' },
      { text: 'It raises an error because `__name__` is undefined on import.', why: '`__name__` is always defined for every module.' },
      { text: 'Only if `main` is spelled `Main`.', why: 'Python has no special `Main` method.' },
    ],
    correct: 1,
    explanation: '`__name__ == "__main__"` only when the file is executed directly (`python tools.py` or `python -m tools`).',
  },
  {
    id: 'p0i-9', kind: 'syntax', reference: 'Understanding the print() function',
    prompt: 'Which call writes `Error!` to the standard error stream?',
    options: [
      { text: '`print("Error!", stream="stderr")`', why: 'There is no `stream` parameter.' },
      { text: '`print("Error!", file=sys.stderr)` (after `import sys`)', why: 'Correct.' },
      { text: '`print.error("Error!")`', why: '`print` has no `.error` method (that is JavaScript\'s `console.error`).' },
      { text: '`stderr.print("Error!")`', why: 'Streams have `.write()`, not `.print()`, and you would still need `sys.`.' },
    ],
    correct: 1,
    explanation: 'The `file` keyword argument redirects output. You could also call `sys.stderr.write("Error!\\n")`.',
  },
  {
    id: 'p0i-10', kind: 'output', reference: 'Understanding the print() function',
    prompt: 'What does this produce?',
    code: 'score = 0.875\nprint(f"Accuracy: {score:.1%}")',
    options: [
      { text: '`Accuracy: 0.875`', why: 'The `:.1%` specifier changes the formatting.' },
      { text: '`Accuracy: 87.5%`', why: 'Correct. `%` multiplies by 100 and appends a percent sign; `.1` keeps one decimal place.' },
      { text: '`Accuracy: 0.9%`', why: 'The value is multiplied by 100 before rounding.' },
      { text: '`Accuracy: {score:.1%}`', why: 'The `f` prefix makes the braces evaluate.' },
    ],
    correct: 1,
    explanation: 'f-strings evaluate `{expression:format_spec}`. Format specs are covered fully in Phase 1.',
  },
  {
    id: 'p0i-11', kind: 'concept', reference: 'Installing Python',
    prompt: 'Why should you avoid `sudo pip install` on Linux?',
    options: [
      { text: 'It is slower than a normal install.', why: 'Speed is not the issue.' },
      { text: 'It modifies the system Python that OS tools depend on, risking a broken system.', why: 'Correct. Use virtual environments instead (next chapter).' },
      { text: 'pip does not run as root.', why: 'It does, which is exactly the danger.' },
      { text: 'Linux does not support pip.', why: 'pip works on Linux. Modern distributions block system-wide installs to protect the OS (PEP 668).' },
    ],
    correct: 1,
    explanation: 'Modern distributions mark the system Python as "externally managed" and refuse `pip install` outside a venv for this reason.',
  },
  {
    id: 'p0i-12', kind: 'scenario', reference: 'Using Python in Visual Studio Code',
    prompt: 'VS Code underlines `import pandas` with "Import could not be resolved", yet `python -c "import pandas"` works in your terminal. What is the most likely fix?',
    options: [
      { text: 'Uninstall pandas and reinstall it globally.', why: 'pandas is installed. The editor is looking at a different interpreter.' },
      { text: 'Run *Python: Select Interpreter* and choose the same interpreter or venv you use in the terminal.', why: 'Correct. Pylance analyses imports using the selected interpreter.' },
      { text: 'Add `# type: ignore` to the line.', why: 'That hides the symptom, and running from VS Code may still use the wrong Python.' },
      { text: 'Rename the file to `.ipynb`.', why: 'Notebooks also need the correct kernel. Changing the file type does not fix anything.' },
    ],
    correct: 1,
    explanation: 'The status bar shows the selected interpreter. It must match the environment where packages are installed.',
  },
];

export default quiz;
