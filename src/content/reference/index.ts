import { GLOSSARY } from '../glossary';
import pythonSyntax from './python-syntax.md?raw';
import builtins from './builtins.md?raw';
import errors from './errors.md?raw';
import numpy from './numpy.md?raw';
import pandas from './pandas.md?raw';
import matplotlib from './matplotlib.md?raw';
import sql from './sql.md?raw';
import formulas from './formulas.md?raw';
import statTests from './stat-tests.md?raw';
import mlAlgorithms from './ml-algorithms.md?raw';
import metrics from './metrics.md?raw';

export interface ReferenceDoc {
  id: string;
  title: string;
  category: 'Python' | 'Libraries' | 'SQL' | 'Maths & Stats' | 'Machine Learning' | 'General';
  content: string;
}

const glossaryMd = GLOSSARY.slice()
  .sort((a, b) => a.term.localeCompare(b.term))
  .map((g) => `### ${g.term}\n\n*${g.category}* — ${g.definition}`)
  .join('\n\n');

export const REFERENCES: ReferenceDoc[] = [
  { id: 'python-syntax', title: 'Python syntax reference', category: 'Python', content: pythonSyntax },
  { id: 'builtins', title: 'Built-in functions', category: 'Python', content: builtins },
  { id: 'errors', title: 'Python error reference', category: 'Python', content: errors },
  { id: 'numpy', title: 'NumPy cheat sheet', category: 'Libraries', content: numpy },
  { id: 'pandas', title: 'Pandas cheat sheet', category: 'Libraries', content: pandas },
  { id: 'matplotlib', title: 'Matplotlib & Seaborn cheat sheet', category: 'Libraries', content: matplotlib },
  { id: 'sql', title: 'SQL cheat sheet', category: 'SQL', content: sql },
  { id: 'formulas', title: 'Mathematical formula reference', category: 'Maths & Stats', content: formulas },
  { id: 'stat-tests', title: 'Statistical test selection guide', category: 'Maths & Stats', content: statTests },
  { id: 'ml-algorithms', title: 'ML algorithm selection guide', category: 'Machine Learning', content: mlAlgorithms },
  { id: 'metrics', title: 'Evaluation metric selection guide', category: 'Machine Learning', content: metrics },
  { id: 'glossary', title: 'Data Science glossary', category: 'General', content: glossaryMd },
];

export const referenceById = (id: string) => REFERENCES.find((r) => r.id === id);
