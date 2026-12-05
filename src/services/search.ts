export interface SearchDoc {
  id: string;
  kind: 'chapter' | 'lesson' | 'reference' | 'glossary' | 'project' | 'note' | 'flashcard' | 'page';
  title: string;
  keywords?: string;
  body?: string;
  url: string;
}

export interface SearchHit {
  doc: SearchDoc;
  score: number;
  snippet?: string;
}

const normalise = (s: string) => s.toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '');
export const tokenize = (q: string) => normalise(q).split(/[^a-z0-9_.()#+]+/).filter((t) => t.length > 1 || /\d/.test(t));

function countOccurrences(haystack: string, needle: string, cap = 10) {
  let n = 0;
  let i = haystack.indexOf(needle);
  while (i !== -1 && n < cap) {
    n += 1;
    i = haystack.indexOf(needle, i + needle.length);
  }
  return n;
}

function makeSnippet(body: string, token: string) {
  const lower = normalise(body);
  const i = lower.indexOf(token);
  if (i < 0) return undefined;
  const start = Math.max(0, i - 60);
  return `${start > 0 ? '…' : ''}${body.slice(start, i + 100).trim()}…`;
}

/**
 * Ranked keyword search. Every query token must appear in the title, keywords or body (AND semantics).
 * Weights: title 10 (+15 for exact phrase in title), keywords 4, body 1 per occurrence (capped).
 */
export function search(query: string, docs: SearchDoc[], limit = 30): SearchHit[] {
  const tokens = tokenize(query);
  if (!tokens.length) return [];
  const phrase = normalise(query.trim());
  const hits: SearchHit[] = [];
  for (const doc of docs) {
    const title = normalise(doc.title);
    const kw = normalise(doc.keywords ?? '');
    const body = normalise(doc.body ?? '');
    let score = 0;
    let all = true;
    for (const t of tokens) {
      const s = (title.includes(t) ? 10 : 0) + (kw.includes(t) ? 4 : 0) + countOccurrences(body, t);
      if (s === 0) {
        all = false;
        break;
      }
      score += s;
    }
    if (!all) continue;
    if (title.includes(phrase)) score += 15;
    if (title === phrase) score += 20;
    hits.push({ doc, score, snippet: doc.body ? makeSnippet(doc.body, tokens[0]) : undefined });
  }
  return hits.sort((a, b) => b.score - a.score || a.doc.title.localeCompare(b.doc.title)).slice(0, limit);
}
