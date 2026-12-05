# Data Science Academy

An interactive textbook and learning platform that takes **software engineers with no Python experience** to professional Data Science. Everything runs in the browser: lessons, quizzes, a Python playground (Pyodide plus Monaco), interactive visualisations, spaced-repetition flashcards, a placement assessment, portfolio projects and career guidance. Progress is stored locally.

```bash
npm install
npm run dev        # http://localhost:5173
```

| Command | Purpose |
| --- | --- |
| `npm run dev` | development server |
| `npm run build` | type-check (`tsc -b`) and production build to `dist/` |
| `npm run preview` | serve the production build |
| `npm test` | Vitest unit and content tests |
| `npm run typecheck` | TypeScript only |
| `npm run verify:python` | run every lesson example in real CPython and compare with its documented output (see below) |

Requirements: Node 18+ (developed with Node 22). Python is **not** needed to run the app.

## Content status

The curriculum has **21 phases (0–20) and 60 chapters**. Each chapter is either **written** (full lesson plus quiz) or **planned** (outline, objectives and prerequisites only). Planned chapters are labelled as such everywhere in the app. Placeholder text is never presented as a lesson.

| Phase | Status |
| --- | --- |
| 0 Getting started (4 chapters) | ✅ written |
| 1 Syntax and fundamentals (6) | ✅ written |
| 2 Collections (4) | ✅ written |
| 3 Functions (4) | ✅ written |
| 4 Modules, files and projects (4) | ✅ written |
| 5 Object-oriented Python (2) | ✅ written |
| 6 NumPy (2) | ✅ written |
| 7 Pandas (3) | ✅ written |
| 8 Visualisation: Matplotlib, Seaborn, Plotly, storytelling (2) | ✅ written, with rendered figures and interactive Plotly charts |
| 9–20 Scientific stack, EDA, maths, statistics, SQL, ML, MLOps, career | 🗺️ planned: outlines, objectives, widgets, projects, flashcards and interview questions exist, but lesson text is not yet written |

**Written so far: 31 chapters, about 114,000 words including code, 625 verified Python examples, 28 generated figures, and 31 quizzes of 12–14 questions each.** Every quiz option has its own explanation and links to the lesson section it tests.

Every written chapter includes:

- *What / why / how*
- syntax breakdowns
- basic, intermediate and real-world Data Science examples with expected output
- C#/JavaScript/TypeScript comparisons
- common mistakes
- *under the hood*
- interview questions
- a summary

Other content:

- a placement assessment of 108 questions, each with an "I don't know" option
- 73 flashcards
- 27 portfolio projects
- 63 glossary terms
- 28 interview topics
- 4 datasets
- 21 interactive widgets

### Datasets

All datasets are **synthetic**, generated deterministically from a seed (`src/content/datasets.ts`), and labelled as synthetic in the app: `transactions.csv`, `customers.csv`, `houses.csv` and `ab_test.csv`. The playground mounts them as files, so `pd.read_csv("transactions.csv")` works.

## Architecture

```text
src/
  curriculum/      phases.ts and chapters.ts: the single source of truth (status, prerequisites, domains, widgets)
  content/
    lessons/       <chapter-id>.md: lesson text (GitHub-flavoured Markdown + KaTeX + callouts + widget fences)
    quizzes/       <chapter-id>.ts: QuizQuestion[] with per-option explanations and a heading reference
    placement.ts   placement bank; general programming questions never count as evidence for Python chapters
    flashcards.ts, projects.ts, glossary.ts, interview.ts, exercises.ts, datasets.ts, reference/
    content.test.ts  structural checks for all content (see Testing)
  services/        pure, tested logic: storage (versioned schema + migrations), progress, recommendation,
                   quiz scoring, placement scoring, SM-2 scheduling, streaks, search
  services/python/ Pyodide in a module Web Worker (runner.ts is the page-side client)
  lib/             markdown (TOC/slugs), stats (distributions, t-tests), ml (OLS, logistic, trees, k-means, PCA, MLP)
  visualizations/  interactive widgets, lazy-loaded; registry.ts lists them
  pages/           routed pages (dashboard, curriculum, reader, quiz, playground, lab, projects, assessment,
                   flashcards, interview, reference, analytics, career, notes, settings)
  state/           React context store, persisted to localStorage
```

Key design decisions:

- **No permanent locks.** Prerequisites are shown as advice; every chapter can be opened. Recommendations (`services/recommendation.ts`) are deterministic and explain their reasoning: revise first (latest score below 70%), then continue in-progress work, then the next unlocked chapter.
- **Thresholds.** Quiz scores below 50% mean *needs improvement*, 50–69% *developing*, 70–84% *proficient* and 85% or more *strong*. A score below 70% flags the chapter for revision.
- **Placement is deterministic.** A chapter is *provisionally mastered* only when at least two linked questions are answered and all of them are correct. "I don't know" never counts as correct.
- **Analytics come only from real activity**: quiz attempts, reading time, reviews and chapter completions. Nothing is simulated.
- **Storage.** A versioned schema (`SCHEMA_VERSION = 2`) with step-by-step migrations and type-checking sanitisation on load. Corrupted data is backed up and reset with a warning. Export and import use JSON files from the Settings page.
- **Heavy libraries are lazy-loaded.** Plotly, Monaco and Pyodide load only on the pages that need them.

### Python runtime (Pyodide)

The playground and the "open in playground" buttons run real CPython 3.12 compiled to WebAssembly (Pyodide 0.26.4, with NumPy 1.26.4 and Pandas 2.2.0) inside a Web Worker. Notes:

- The runtime (about 10 MB) and the Monaco editor are fetched from the **jsDelivr CDN** on first use, then cached by the browser. Without access to `cdn.jsdelivr.net`, the editor falls back to a plain textarea, and the console explains that Python could not be loaded. Everything else in the app works offline.
- Packages are installed automatically from imports. Seaborn is installed through micropip, and `tzdata` is loaded when code imports `zoneinfo`.
- Pyodide is a **32-bit** platform: NumPy's default integer type is `int32` there, so outputs that print a dtype can differ from 64-bit desktop Python. The lessons point this out.

## Testing

```bash
npm test
```

- **`src/content/content.test.ts`** checks that:
  - every chapter marked written has both a lesson and a quiz, and vice versa;
  - lessons contain the required sections;
  - every code fence declares a language;
  - every quiz `reference` resolves to a real heading;
  - quizzes have 10–20 well-formed questions;
  - placement questions are well formed, and programming questions carry no Python evidence.
- **`src/services/services.test.ts`** covers storage (round trip, corruption, migration, import/export), quiz scoring and shuffling, mastery bands, chapter status, recommendations, placement scoring, SM-2 scheduling, streaks and search.
- **`src/lib/lib.test.ts`** covers the statistics functions (checked against NumPy and SciPy values), the ML helpers, the Markdown TOC and slugs, CPython slice semantics and the NumPy broadcasting rules.

### Verifying the Python examples

Every `python` code block followed by an `output` block is executed in real CPython, and the output must match. Set up the verification environment once (Python 3.12):

```bash
python3.12 -m venv .venv-verify
.venv-verify/bin/python -m pip install -r scripts/requirements-verify.txt
```

Then run:

```bash
npm run verify:python                    # all lessons
npm run verify:python -- p6-numpy-arrays # one lesson
```

The library versions match the in-browser runtime. Each example runs as `main.py` in a fresh temporary directory containing the datasets. Within expected output:

- a line consisting of `...` matches any number of lines;
- `...` inside a line matches any text, for timings and memory addresses.

Blocks tagged `text` are illustrative and are not executed.

### Authoring helpers

```bash
.venv-verify/bin/python scripts/fill_outputs.py <lesson-id>    # replace ```output blocks containing TODO with the real output
.venv-verify/bin/python scripts/render_figures.py <lesson-id>  # run plotting examples; copy saved .png/.json into public/figures/<lesson-id>/
```

How figures work:

- **Matplotlib and Seaborn examples** end with `fig.savefig("name.png")` and are embedded with `![caption](/figures/<lesson-id>/name.png)`.
- **Plotly examples** end with `fig.write_json("name.json")` and are embedded with a ` ```plotly ` fence containing `/figures/<lesson-id>/name.json`, which renders an interactive chart in the lesson.

The content tests check that every referenced figure exists. After filling outputs or rendering figures, **review them**: the prose around an output must match what it actually shows.

## Writing a new chapter

1. Add `src/content/lessons/<id>.md` and `src/content/quizzes/<id>.ts`.
2. Set the chapter's `status` to `'complete'` in `src/curriculum/chapters.ts`.
3. Run `npm run verify:python -- <id>` and `npm test`.

Conventions:

- Fences: `python` (runnable), `output` (verified output), `text` (unverified), `widget` (embeds a registered widget by id).
- Callouts: `> [!NOTE]`, `[!TIP]`, `[!WARNING]`, `[!COMPARE]` (comparison with C#/JS/TS), `[!INTERNALS]`, `[!DS]`.
- **Never type outputs by hand.** Run the verifier and copy the real output, especially for anything computed from the datasets.
