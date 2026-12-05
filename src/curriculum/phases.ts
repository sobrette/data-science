import type { Phase } from '../types';

export const PHASES: Phase[] = [
  { id: 'p0', number: 0, title: 'Getting Started with Python', track: 'core', description: 'Install Python, run code from a terminal, VS Code and Jupyter, and manage packages with pip and virtual environments.' },
  { id: 'p1', number: 1, title: 'Python Syntax & Fundamentals', track: 'core', description: 'Indentation, variables, core types, operators, strings, control flow and reading tracebacks.' },
  { id: 'p2', number: 2, title: 'Collections & Data Structures', track: 'core', description: 'Lists, tuples, dictionaries, sets, references, copies and comprehensions — the stepping stones to NumPy and Pandas.' },
  { id: 'p3', number: 3, title: 'Functions & Reusable Code', track: 'core', description: 'def, arguments, *args/**kwargs, lambdas, scope, closures, type hints, generators, decorators and context managers.' },
  { id: 'p4', number: 4, title: 'Modules, Files & Projects', track: 'core', description: 'Imports, packages, files, CSV/JSON, dates, exceptions, logging, pytest and project organisation.' },
  { id: 'p5', number: 5, title: 'Object-Oriented Python', track: 'core', description: 'How Python implements classes, self, properties, inheritance, MRO, duck typing, dataclasses and dunder methods.' },
  { id: 'p6', number: 6, title: 'NumPy & Numerical Computing', track: 'core', description: 'ndarrays, shapes, axes, vectorisation, broadcasting, random numbers and linear algebra.' },
  { id: 'p7', number: 7, title: 'Pandas & Data Manipulation', track: 'core', description: 'Series, DataFrames, selection, cleaning, GroupBy, merging and reshaping.' },
  { id: 'p8', number: 8, title: 'Data Visualisation', track: 'core', description: 'Matplotlib, Seaborn and Plotly — plus choosing, reading and critiquing charts.' },
  { id: 'p9', number: 9, title: 'Scientific & Statistical Libraries', track: 'core', description: 'math, statistics, SciPy, SymPy, Statsmodels and the Scikit-learn estimator API.' },
  { id: 'p10', number: 10, title: 'Data Cleaning & EDA', track: 'core', description: 'Data quality, missing data, outliers, leakage and exploratory analysis reports.' },
  { id: 'p11', number: 11, title: 'Mathematics for Data Science', track: 'core', description: 'Notation, linear algebra, calculus, gradient descent and probability from first principles.' },
  { id: 'p12', number: 12, title: 'Statistics & Experimental Design', track: 'core', description: 'Descriptive and inferential statistics, hypothesis tests, A/B testing and causal thinking.' },
  { id: 'p13', number: 13, title: 'SQL & Data Acquisition', track: 'core', description: 'Analytical SQL, window functions, cohort/funnel analysis, APIs and pipelines.' },
  { id: 'p14', number: 14, title: 'Machine Learning Fundamentals', track: 'core', description: 'Supervised vs unsupervised learning, splits, loss, generalisation, cross-validation and pipelines.' },
  { id: 'p15', number: 15, title: 'Supervised Learning', track: 'core', description: 'Regression and classification algorithms, ensembles and evaluation metrics.' },
  { id: 'p16', number: 16, title: 'Unsupervised Learning', track: 'core', description: 'Distances, clustering, dimensionality reduction and anomaly detection.' },
  { id: 'p17', number: 17, title: 'Feature Engineering & Optimisation', track: 'core', description: 'Encoding, scaling, tuning, explainability and responsible ML.' },
  { id: 'p18', number: 18, title: 'Advanced Specialisations', track: 'specialization', description: 'Optional pathways: time series, NLP and deep learning.' },
  { id: 'p19', number: 19, title: 'MLOps & Production', track: 'core', description: 'Reproducibility, tracking, serving, monitoring and ML system design — using your SE background.' },
  { id: 'p20', number: 20, title: 'Business & Career Transition', track: 'core', description: 'Problem framing, communication, portfolio and interview preparation.' },
];

export const phaseById = (id: string) => PHASES.find((p) => p.id === id);
