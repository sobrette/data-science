import type { QuizQuestion } from '../../types';

const quiz: QuizQuestion[] = [
  {
    id: 'p0j-1', kind: 'code-reading', reference: 'Understanding notebook cells and execution order',
    prompt: 'A notebook shows cells labelled `In [1]`, `In [7]`, `In [3]` from top to bottom. What does this tell you?',
    options: [
      { text: 'The cells were run top to bottom', why: 'The counters show the *execution* order, which is not top to bottom here.' },
      { text: 'The middle cell was run most recently, after the third cell, so outputs below it may be stale', why: 'Correct. The counter records when each cell last ran.' },
      { text: 'The notebook is corrupted', why: 'Out-of-order counters are normal during exploration, but they are a warning sign.' },
      { text: 'Cell 7 failed', why: 'Failure is shown by a traceback, not by the counter.' },
    ],
    correct: 1,
    explanation: 'Before trusting or sharing the results, run Restart Kernel and Run All Cells, so the counters read 1, 2, 3, ….',
  },
  {
    id: 'p0j-2', kind: 'scenario', reference: 'Understanding notebook cells and execution order',
    prompt: 'A cell contains `df["price"] = df["price"] * 1.2`. You run it three times. What happened to the prices?',
    options: [
      { text: 'They increased by 20%', why: 'Each run applies the change again to the already-modified data.' },
      { text: 'They increased by 72.8% (1.2³)', why: 'Correct. The cell is not idempotent.' },
      { text: 'They increased by 60%', why: 'The increases compound multiplicatively: 1.2 × 1.2 × 1.2.' },
      { text: 'Nothing changed after the first run', why: 'The kernel keeps the modified `df`, so every run multiplies again.' },
    ],
    correct: 1,
    explanation: 'Write cells that compute *new* variables from the original data (for example `df["price_with_vat"] = df["price"] * 1.2`) so rerunning is safe.',
  },
  {
    id: 'p0j-3', kind: 'concept', reference: 'Understanding Jupyter kernels',
    prompt: 'Where do a notebook\'s variables live?',
    options: [
      { text: 'In the `.ipynb` file', why: 'The file stores code and outputs, not live variables.' },
      { text: 'In the kernel process\'s memory', why: 'Correct. Restarting the kernel clears them.' },
      { text: 'In the browser\'s local storage', why: 'The browser is only a client.' },
      { text: 'In `__pycache__`', why: 'That holds module bytecode.' },
    ],
    correct: 1,
    explanation: 'The front end (JupyterLab, VS Code) sends code to the kernel; the kernel executes it and holds the state.',
  },
  {
    id: 'p0j-4', kind: 'debugging', reference: 'Using your venv as a kernel',
    prompt: 'You installed scikit-learn in your project venv, but `import sklearn` fails in the notebook. What should you check first?',
    options: [
      { text: 'Whether `sys.executable` in the notebook points into your `.venv`', why: 'Correct. The notebook is probably using a different kernel.' },
      { text: 'Whether the notebook file name ends in `.py`', why: 'Notebooks are `.ipynb`. The kernel decides which packages are available.' },
      { text: 'Whether scikit-learn supports notebooks', why: 'It does. This is an environment mismatch.' },
      { text: 'Your internet connection', why: 'Imports are local.' },
    ],
    correct: 0,
    explanation: 'Select the `.venv` kernel (VS Code) or register it with `python -m ipykernel install --user --name ...`, or install into the running kernel with `%pip install`.',
  },
  {
    id: 'p0j-5', kind: 'syntax', reference: 'Magic commands',
    prompt: 'Which line installs a package into the environment of the currently running notebook kernel?',
    options: [
      { text: '`!pip install seaborn`', why: 'This runs whatever `pip` the shell finds, which may belong to a different Python.' },
      { text: '`%pip install seaborn`', why: 'Correct. The magic targets the kernel\'s interpreter.' },
      { text: '`import pip; pip.install("seaborn")`', why: 'pip has no supported Python API like this.' },
      { text: '`pip install seaborn` as a plain Python line', why: 'That is a `SyntaxError` in a code cell.' },
    ],
    correct: 1,
    explanation: '`%` marks IPython line magics; `!` runs shell commands.',
  },
  {
    id: 'p0j-6', kind: 'concept', reference: 'Introduction to Google Colab',
    prompt: 'You save `results.csv` in a Colab notebook and come back the next day. What do you find?',
    options: [
      { text: 'The file is still there', why: 'Colab runtimes are temporary virtual machines.' },
      { text: 'The file is gone unless you saved it to Google Drive or downloaded it', why: 'Correct.' },
      { text: 'It was automatically committed to GitHub', why: 'Colab does not do that automatically.' },
      { text: 'It was converted to a notebook cell', why: 'Files are not embedded in notebooks.' },
    ],
    correct: 1,
    explanation: 'Mount Drive with `drive.mount("/content/drive")` and write there, or download outputs before the session ends.',
  },
  {
    id: 'p0j-7', kind: 'scenario', reference: 'Choosing between scripts, notebooks and interactive shells',
    prompt: 'A churn model must retrain automatically every night on a server. What format should the training code take?',
    options: [
      { text: 'A notebook someone opens and runs each morning', why: 'Manual and error-prone, and it cannot easily be tested.' },
      { text: 'A Python script/package with tests, run by a scheduler', why: 'Correct. Production code belongs in modules.' },
      { text: 'Commands typed into the REPL', why: 'Nothing is saved or repeatable.' },
      { text: 'A Colab notebook', why: 'Temporary runtimes are unsuitable for scheduled production jobs.' },
    ],
    correct: 1,
    explanation: 'Explore in notebooks; ship scripts or packages. Phase 19 covers production pipelines.',
  },
  {
    id: 'p0j-8', kind: 'debugging', reference: 'Troubleshooting common Python installation errors',
    prompt: '`pip install somepackage` fails with "Microsoft Visual C++ 14.0 or greater is required" / "Failed building wheel". The most likely explanation?',
    options: [
      { text: 'The package is malware', why: 'This is a build-tool error.' },
      { text: 'No pre-built wheel exists for your Python version or platform, so pip is trying to compile from source', why: 'Correct. Often you are on a very new Python release.' },
      { text: 'You must run pip as administrator', why: 'Permissions are not the issue.' },
      { text: 'Your internet is too slow', why: 'The download succeeded; compilation failed.' },
    ],
    correct: 1,
    explanation: 'Usually the best fix is to use a Python version with published wheels (for example 3.12), and upgrade pip, rather than installing compilers.',
  },
  {
    id: 'p0j-9', kind: 'concept', reference: 'Organizing a Python Data Science project',
    prompt: 'In the recommended project layout, how should `data/raw/` be treated?',
    options: [
      { text: 'Edited by hand to fix errors', why: 'Manual edits cannot be reproduced or reviewed.' },
      { text: 'As immutable: every transformation is done in code, writing to `interim/` or `processed/`', why: 'Correct.' },
      { text: 'Deleted after loading to save space', why: 'You need the raw data to rerun the pipeline.' },
      { text: 'Always committed to Git', why: 'Large or sensitive data should not go in Git.' },
    ],
    correct: 1,
    explanation: 'Immutable raw data plus code transformations = a pipeline anyone can rerun from scratch.',
  },
  {
    id: 'p0j-10', kind: 'concept', reference: 'Markdown cells versus code cells',
    prompt: 'What are Markdown cells for in an analysis notebook?',
    options: [
      { text: 'Running Python faster', why: 'Markdown cells are not executed.' },
      { text: 'Explaining the question, method and conclusions, including LaTeX maths', why: 'Correct. A good notebook reads like a report.' },
      { text: 'Storing data', why: 'Data belongs in files or databases.' },
      { text: 'Defining functions', why: 'Functions are code.' },
    ],
    correct: 1,
    explanation: 'Structure: question → setup → sections (heading, code, output, interpretation) → conclusions.',
  },
  {
    id: 'p0j-11', kind: 'scenario', reference: 'Real-world Data Science: from notebook to module',
    prompt: 'You have copy-pasted the same `clean_city` function into four notebooks. What is the professional next step?',
    options: [
      { text: 'Keep copying, because notebooks are independent', why: 'Copies drift apart and bugs get fixed in only one place.' },
      { text: 'Move it into a module under `src/`, add a test, and import it in the notebooks', why: 'Correct.' },
      { text: 'Put all four notebooks into one giant notebook', why: 'That makes the hidden-state and review problems worse.' },
      { text: 'Rewrite it as a Markdown cell', why: 'Markdown is not executable.' },
    ],
    correct: 1,
    explanation: 'Use `%load_ext autoreload` and `%autoreload 2` so module edits take effect in the notebook without restarting.',
  },
  {
    id: 'p0j-12', kind: 'concept', reference: 'Understanding Jupyter kernels',
    prompt: 'While loading a 6 GB CSV, the notebook shows "Kernel died, restarting". What is the most likely cause?',
    options: [
      { text: 'A syntax error in the cell', why: 'A syntax error shows a traceback; it does not kill the kernel.' },
      { text: 'The kernel process ran out of memory and was killed', why: 'Correct. This is common with large datasets.' },
      { text: 'The browser tab was too small', why: 'The kernel runs separately from the browser.' },
      { text: 'Markdown cells were mixed with code cells', why: 'Mixing cell types is normal.' },
    ],
    correct: 1,
    explanation: 'Remedies: load only the needed columns (`usecols`), choose smaller dtypes, process in chunks, or use more memory-efficient formats like Parquet (Phase 7).',
  },
];

export default quiz;
