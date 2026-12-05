// Writes the synthetic playground datasets to a directory so lesson examples that read them can be verified.
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { datasetFiles } from '../src/content/datasets';

const dir = process.argv[2] ?? 'datasets-out';
mkdirSync(dir, { recursive: true });
for (const f of datasetFiles()) writeFileSync(join(dir, f.name), f.content);
console.log(`wrote ${datasetFiles().length} files to ${dir}`);
