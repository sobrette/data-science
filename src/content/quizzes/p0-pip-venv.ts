import type { QuizQuestion } from '../../types';

const quiz: QuizQuestion[] = [
  {
    id: 'p0v-1', kind: 'concept', reference: 'Understanding virtual environments',
    prompt: 'What is a Python virtual environment?',
    options: [
      { text: 'A virtual machine image with its own operating system', why: 'That describes VMs or containers. A venv is just a folder.' },
      { text: 'A folder with its own interpreter link and `site-packages`, isolating one project\'s packages', why: 'Correct.' },
      { text: 'A full copy of the Python installation for each project', why: 'A venv links to the base interpreter rather than copying it, which is why it is created quickly.' },
      { text: 'A cloud service that runs Python', why: 'Venvs are local folders.' },
    ],
    correct: 1,
    explanation: 'Isolation comes from the venv interpreter using its own `site-packages` on `sys.path`.',
  },
  {
    id: 'p0v-2', kind: 'debugging', reference: 'Always use `python -m pip`',
    prompt: 'You run `pip install requests`, it succeeds, but `python app.py` fails with `ModuleNotFoundError: No module named \'requests\'`. Most likely cause?',
    options: [
      { text: 'The package is broken on PyPI.', why: 'Much more likely: the install went to a different interpreter.' },
      { text: 'The `pip` on your PATH belongs to a different Python than `python`.', why: 'Correct. Use `python -m pip install requests`.' },
      { text: 'You must restart the computer after installing.', why: 'Packages are available immediately.' },
      { text: 'Imports are case-sensitive, so it must be `import Requests`.', why: 'The import name is lowercase `requests`.' },
    ],
    correct: 1,
    explanation: 'Check `python -c "import sys; print(sys.executable)"` and `pip --version` (which shows the Python it belongs to).',
  },
  {
    id: 'p0v-3', kind: 'syntax', reference: 'Creating and activating virtual environments',
    prompt: 'Which command activates a venv named `.venv` in macOS/Linux bash or zsh?',
    options: [
      { text: '`source .venv/bin/activate`', why: 'Correct.' },
      { text: '`.venv\\Scripts\\Activate.ps1`', why: 'That is Windows PowerShell.' },
      { text: '`python activate .venv`', why: 'There is no such command.' },
      { text: '`pip activate .venv`', why: 'pip does not manage activation.' },
    ],
    correct: 0,
    explanation: '`source` runs the script in the *current* shell so it can modify `PATH`. On Windows use `.venv\\Scripts\\Activate.ps1` (PowerShell) or `activate.bat` (cmd).',
  },
  {
    id: 'p0v-4', kind: 'concept', reference: 'Activation is a convenience, not magic',
    prompt: 'What does activating a venv actually do?',
    options: [
      { text: 'Starts a background Python server', why: 'No process is started.' },
      { text: 'Prepends the venv\'s `bin`/`Scripts` folder to `PATH` (and sets `VIRTUAL_ENV`)', why: 'Correct. You can skip activation and call `.venv/bin/python` directly.' },
      { text: 'Copies the packages into the global site-packages', why: 'The opposite: packages stay isolated in the venv.' },
      { text: 'Locks the package versions', why: 'Locking is done by pinning in a requirements or lock file.' },
    ],
    correct: 1,
    explanation: 'CI jobs and scheduled tasks usually run `.venv/bin/python script.py` without activating.',
  },
  {
    id: 'p0v-5', kind: 'scenario', reference: 'Understanding virtual environments',
    prompt: 'A teammate committed their `.venv/` folder to Git. What should you do?',
    options: [
      { text: 'Use it directly. That is what it is for.', why: 'Venvs are not portable: they hold absolute paths and platform-specific binaries.' },
      { text: 'Remove it from the repo, add `.venv/` to `.gitignore`, and commit a `requirements.txt` / `pyproject.toml` instead', why: 'Correct. Recreate the venv locally from the requirements.' },
      { text: 'Rename it to `venv` so Git ignores it', why: 'Git does not ignore folders based on their name alone.' },
      { text: 'Zip it to make it portable', why: 'Compressing it does not fix the absolute paths or platform binaries.' },
    ],
    correct: 1,
    explanation: 'Treat a venv as a build artefact that can be recreated, like `node_modules` or `bin/obj`.',
  },
  {
    id: 'p0v-6', kind: 'concept', reference: 'Understanding requirements.txt',
    prompt: 'What does `python -m pip freeze > requirements.txt` produce?',
    options: [
      { text: 'Only the packages you installed directly, with version ranges', why: 'freeze lists *everything* installed, including transitive dependencies, with exact versions.' },
      { text: 'Every installed package in the environment pinned with `==`', why: 'Correct.' },
      { text: 'A `pyproject.toml` file', why: 'freeze writes requirement lines, not TOML.' },
      { text: 'A frozen, read-only copy of the venv', why: 'Nothing is copied. It only prints text.' },
    ],
    correct: 1,
    explanation: 'Fully pinned files make an environment reproducible. Many teams keep a short `requirements.in` and generate the pinned file with pip-tools or uv.',
  },
  {
    id: 'p0v-7', kind: 'syntax', reference: 'Version specifiers',
    prompt: 'Which specifier means "2.2.0 or newer, but below 2.3"?',
    options: [
      { text: '`==2.2.*`', why: 'Close in effect, but it is not the compatible-release operator this question is asking about.' },
      { text: '`~=2.2.0`', why: 'Correct: the compatible-release operator.' },
      { text: '`>=2.2`', why: 'That also allows 2.3, 3.0 and so on.' },
      { text: '`^2.2.0`', why: 'That is npm syntax. pip does not support `^`.' },
    ],
    correct: 1,
    explanation: '`~=2.2.0` ≡ `>=2.2.0, <2.3`. `~=2.2` ≡ `>=2.2, <3`.',
  },
  {
    id: 'p0v-8', kind: 'concept', reference: 'Installing Python packages with pip',
    prompt: 'You want to `import sklearn`. Which package do you install?',
    options: [
      { text: '`pip install sklearn`', why: 'That name is a deprecated placeholder package, not the real library.' },
      { text: '`pip install scikit-learn`', why: 'Correct. The distribution name and the import name differ.' },
      { text: '`pip install scikit`', why: 'That is a different project.' },
      { text: 'Nothing; it is in the standard library', why: 'scikit-learn is a third-party package.' },
    ],
    correct: 1,
    explanation: 'Other examples: `pillow` → `import PIL`, `beautifulsoup4` → `import bs4`, `opencv-python` → `import cv2`.',
  },
  {
    id: 'p0v-9', kind: 'concept', reference: 'Introduction to pyproject.toml',
    prompt: 'Which file is the modern standard place for project metadata, dependencies and tool configuration (pytest, Ruff, mypy)?',
    options: [
      { text: '`setup.cfg`', why: 'An older setuptools-specific format, largely superseded.' },
      { text: '`pyproject.toml`', why: 'Correct. It is standardised by PEPs 517, 518 and 621.' },
      { text: '`package.json`', why: 'That is Node.js.' },
      { text: '`requirements.txt`', why: 'That lists packages to install. It does not hold metadata or tool settings.' },
    ],
    correct: 1,
    explanation: 'The `[project]` table holds metadata and `dependencies`; `[tool.<name>]` tables configure tools; `[build-system]` tells pip how to build the project.',
  },
  {
    id: 'p0v-10', kind: 'concept', reference: 'Introduction to pyproject.toml',
    prompt: 'What does `python -m pip install -e ".[dev]"` do?',
    options: [
      { text: 'Installs the project in editable mode, plus its `dev` optional dependencies', why: 'Correct. Source changes take effect without reinstalling.' },
      { text: 'Encrypts the project before installing', why: '`-e` means editable.' },
      { text: 'Installs only the dev tools, not the project', why: '`.` is the project itself; `[dev]` adds the extras.' },
      { text: 'Creates a new venv named dev', why: 'pip does not create environments.' },
    ],
    correct: 0,
    explanation: 'Editable installs link `site-packages` to your source folder, so `import yourpackage` works everywhere in the venv.',
  },
  {
    id: 'p0v-11', kind: 'scenario', reference: 'Understanding requirements.txt',
    prompt: 'A model retrained six months later gives different results on the same data and code. Which practice would most likely have prevented the surprise?',
    options: [
      { text: 'Using the latest versions of all libraries', why: 'Unpinned upgrades are often the *cause*: defaults and algorithms change between versions.' },
      { text: 'Pinning exact dependency versions (and recording the Python version and random seeds)', why: 'Correct. This makes training reproducible.' },
      { text: 'Using global installs instead of venvs', why: 'That makes environments even less reproducible.' },
      { text: 'Deleting `__pycache__`', why: 'Cached bytecode does not affect results.' },
    ],
    correct: 1,
    explanation: 'Reproducibility = pinned environment + fixed seeds + versioned data + recorded code version. Phase 19 builds on this.',
  },
  {
    id: 'p0v-12', kind: 'debugging', reference: 'Common mistakes',
    prompt: 'After running `pip install pandas>=2` in bash, a strange file named `=2` appears and an old pandas is still installed. Why?',
    options: [
      { text: 'pip has a bug with `>=`', why: 'The shell, not pip, interpreted the character.' },
      { text: 'The shell treated `>` as output redirection; the specifier must be quoted: `"pandas>=2"`', why: 'Correct.' },
      { text: 'Version specifiers are not supported on the command line', why: 'They are, when quoted.' },
      { text: 'You need `--upgrade` for `>=` to work', why: 'The problem is the shell redirection.' },
    ],
    correct: 1,
    explanation: 'Quote specifiers containing `<`, `>` or `|`. Inside a requirements file, no quotes are needed.',
  },
];

export default quiz;
