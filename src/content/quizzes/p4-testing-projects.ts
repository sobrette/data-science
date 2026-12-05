import type { QuizQuestion } from '../../types';

const quiz: QuizQuestion[] = [
  {
    id: 'p4t-1', kind: 'concept', reference: 'Unit testing with pytest',
    prompt: 'Which function will pytest collect as a test in `test_utils.py`?',
    options: [
      { text: '`def check_mean():`', why: 'The name must start with `test_`.' },
      { text: '`def test_mean():`', why: 'Correct.' },
      { text: '`def mean_test():`', why: 'The `*_test` pattern applies to file names, not function names.' },
      { text: 'Any function that contains `assert`', why: 'Collection is by name, not by content.' },
    ],
    correct: 1,
    explanation: 'Files: `test_*.py` or `*_test.py`. Functions: `test_*`. Classes: `Test*`.',
  },
  {
    id: 'p4t-2', kind: 'concept', reference: 'Assertion rewriting: readable failures',
    prompt: 'Why does a failing plain `assert mean(xs) == 2` in pytest show the computed value?',
    options: [
      { text: 'Python\'s `assert` always prints values', why: 'Outside pytest, a bare assert shows only `AssertionError`.' },
      { text: 'pytest rewrites assert statements in test modules to record intermediate values', why: 'Correct.' },
      { text: 'You must use `self.assertEqual`', why: 'That is `unittest`; pytest does not need it.' },
      { text: 'pytest re-runs the test in debug mode', why: 'It rewrites the code at import time.' },
    ],
    correct: 1,
    explanation: 'This is why pytest needs no assertion library.',
  },
  {
    id: 'p4t-3', kind: 'debugging', reference: 'Testing exceptions and floating point',
    prompt: '`assert 0.1 + 0.2 == 0.3` fails. How should the test be written?',
    options: [
      { text: '`assert round(0.1 + 0.2) == 0.3`', why: '`round` with no digits gives 0.' },
      { text: '`assert 0.1 + 0.2 == pytest.approx(0.3)`', why: 'Correct.' },
      { text: '`assert str(0.1 + 0.2) == "0.3"`', why: 'The string is "0.30000000000000004".' },
      { text: 'Delete the test', why: 'Floating-point code still needs tests.' },
    ],
    correct: 1,
    explanation: 'Use `pytest.approx`, `math.isclose` or `numpy.testing.assert_allclose`.',
  },
  {
    id: 'p4t-4', kind: 'syntax', reference: 'Testing exceptions and floating point',
    prompt: 'How do you assert that `zscore(1, 1, 0)` raises `ValueError`?',
    options: [
      { text: '`assert zscore(1, 1, 0) == ValueError`', why: 'The call would raise before the comparison.' },
      { text: '`with pytest.raises(ValueError): zscore(1, 1, 0)`', why: 'Correct.' },
      { text: '`try: zscore(1, 1, 0) except: pass`', why: 'This passes whether or not it raises.' },
      { text: '`pytest.expect(ValueError)`', why: 'There is no such function.' },
    ],
    correct: 1,
    explanation: 'Add `match="..."` to check the message too.',
  },
  {
    id: 'p4t-5', kind: 'concept', reference: 'Parametrised tests',
    prompt: 'What does `@pytest.mark.parametrize("raw, expected", [...4 cases...])` do?',
    options: [
      { text: 'Runs the test function once per case, reporting each separately', why: 'Correct.' },
      { text: 'Runs all four cases in one test, stopping at the first failure', why: 'Each case is a separate test.' },
      { text: 'Generates random inputs', why: 'That is property-based testing (Hypothesis).' },
      { text: 'Caches results between runs', why: 'It has nothing to do with caching.' },
    ],
    correct: 0,
    explanation: 'Equivalent to xUnit\'s `[Theory]` with `[InlineData]`, or Jest\'s `test.each`.',
  },
  {
    id: 'p4t-6', kind: 'code-reading', reference: 'Fixtures',
    prompt: 'How does a test receive the `sample_csv` fixture?',
    options: [
      { text: 'By calling `sample_csv()` in the test body', why: 'Fixtures are injected; calling them directly is an error.' },
      { text: 'By naming `sample_csv` as a parameter of the test function', why: 'Correct. pytest matches fixtures by parameter name.' },
      { text: 'By importing it from `pytest.fixtures`', why: 'Fixtures are found by name in the test module or `conftest.py`.' },
      { text: 'Through a global variable', why: 'Fixtures avoid shared global state.' },
    ],
    correct: 1,
    explanation: 'Shared fixtures go in `conftest.py`. `tmp_path` is a built-in fixture.',
  },
  {
    id: 'p4t-7', kind: 'scenario', reference: 'Testing Data Science code',
    prompt: 'What is the best unit test for a feature function that fills missing amounts with the median?',
    options: [
      { text: 'Run it on the full 10 GB dataset and print the result', why: 'Slow, and no known expected answer.' },
      { text: 'A three-row DataFrame with one missing value and a hand-computed expected frame, compared with `assert_frame_equal`', why: 'Correct.' },
      { text: 'Check that the function returns something', why: 'Too weak to catch real bugs.' },
      { text: 'Compare model accuracy before and after', why: 'That is evaluation, not a unit test.' },
    ],
    correct: 1,
    explanation: 'Add tests for edge cases (all missing, empty frame) and for not mutating the input.',
  },
  {
    id: 'p4t-8', kind: 'concept', reference: 'Managing dependencies',
    prompt: 'What does a lock file (or a fully pinned `requirements.txt`) record that a `pyproject.toml` dependency range like `pandas>=2.1,<3` does not?',
    options: [
      { text: 'The exact version of every package, including transitive dependencies', why: 'Correct.' },
      { text: 'The project\'s license', why: 'That is metadata in `pyproject.toml`.' },
      { text: 'Which Python files to test', why: 'That is pytest configuration.' },
      { text: 'Nothing extra', why: 'Ranges allow different versions on different days.' },
    ],
    correct: 0,
    explanation: 'Declare ranges for compatibility; lock exact versions for reproducibility.',
  },
  {
    id: 'p4t-9', kind: 'scenario', reference: 'pyproject.toml',
    prompt: 'Notebooks in `notebooks/` cannot import your package in `src/churn/`. What is the cleanest fix?',
    options: [
      { text: '`sys.path.append("../src")` in each notebook', why: 'Fragile and repeated everywhere.' },
      { text: 'Copy the package into the notebooks folder', why: 'You would end up with two diverging copies.' },
      { text: 'Install the project in editable mode: `pip install -e .`', why: 'Correct.' },
      { text: 'Move all code into the notebooks', why: 'That is the opposite of the goal.' },
    ],
    correct: 2,
    explanation: 'Editable installs point `site-packages` at your source folder, so edits take effect immediately.',
  },
  {
    id: 'p4t-10', kind: 'output', reference: 'Random seeds',
    prompt: 'What is true of `np.random.default_rng(42).integers(1, 100, size=5)` run twice in fresh calls?',
    options: [
      { text: 'Different results each time', why: 'The same seed gives the same sequence.' },
      { text: 'Identical results each time', why: 'Correct.' },
      { text: 'Identical only on the same day', why: 'Seeds do not depend on the date.' },
      { text: 'An error, because seeds must be set globally', why: 'Generator objects are the recommended local approach.' },
    ],
    correct: 1,
    explanation: 'Pass generators or `random_state` explicitly, and never tune the seed for a better score.',
  },
  {
    id: 'p4t-11', kind: 'concept', reference: 'Python project organization',
    prompt: 'In the standard Data Science layout, how should `data/raw/` be treated?',
    options: [
      { text: 'As read-only: never edited, and everything derived from it is regenerated by code', why: 'Correct.' },
      { text: 'As the place to save cleaned versions over the originals', why: 'That destroys the ability to reproduce results.' },
      { text: 'As a folder that must always be committed to git', why: 'Large or sensitive data usually is not committed.' },
      { text: 'As a scratch folder for notebooks', why: 'Use `data/interim/` for intermediate files.' },
    ],
    correct: 0,
    explanation: 'Immutable raw data plus code equals reproducible outputs.',
  },
  {
    id: 'p4t-12', kind: 'scenario', reference: 'Converting notebooks into Python scripts',
    prompt: 'What is the first step when turning a messy notebook into a script?',
    options: [
      { text: 'Rewrite everything from scratch', why: 'You lose the known-good baseline.' },
      { text: 'Restart the kernel and run all cells to make sure it works top to bottom', why: 'Correct.' },
      { text: 'Delete all the markdown cells', why: 'The markdown is documentation; it is not the problem.' },
      { text: 'Add type hints', why: 'Useful later, but not first.' },
    ],
    correct: 1,
    explanation: 'Then export, extract functions, move them into a package, add tests, and import the package back into the notebook.',
  },
  {
    id: 'p4t-13', kind: 'comparison', reference: 'Comparisons with other languages',
    prompt: 'Which pytest feature corresponds to xUnit\'s `[Theory]` with `[InlineData]`?',
    options: [
      { text: '`@pytest.fixture`', why: 'Fixtures provide resources, like constructor injection.' },
      { text: '`@pytest.mark.parametrize`', why: 'Correct.' },
      { text: '`conftest.py`', why: 'That holds shared fixtures and configuration.' },
      { text: '`pytest.approx`', why: 'That is a float comparison helper.' },
    ],
    correct: 1,
    explanation: 'In Jest/Vitest, the equivalent is `test.each`.',
  },
];

export default quiz;
