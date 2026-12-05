import GithubSlugger from 'github-slugger';

export interface TocItem {
  depth: 2 | 3;
  text: string;
  id: string;
}

/** Strip inline markdown so heading text matches what rehype-slug sees. */
export function plainHeading(text: string) {
  return text
    .replace(/`([^`]+)`/g, '$1')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/\*([^*]+)\*/g, '$1')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .trim();
}

/** Extract h2/h3 headings (skipping fenced code) with the same slugs rehype-slug generates. */
export function extractToc(md: string): TocItem[] {
  const slugger = new GithubSlugger();
  const items: TocItem[] = [];
  let inFence = false;
  for (const line of md.split('\n')) {
    if (/^\s*(```|~~~)/.test(line)) {
      inFence = !inFence;
      continue;
    }
    if (inFence) continue;
    const m = /^(#{1,6})\s+(.+?)\s*#*\s*$/.exec(line);
    if (!m) continue;
    const text = plainHeading(m[2]);
    const id = slugger.slug(text);
    if (m[1].length === 2 || m[1].length === 3) items.push({ depth: m[1].length as 2 | 3, text, id });
  }
  return items;
}

export function slugFor(md: string, headingText: string): string | null {
  const target = plainHeading(headingText).toLowerCase();
  const hit = extractToc(md).find((t) => t.text.toLowerCase() === target);
  return hit?.id ?? null;
}

/** Convert `> [!NOTE]` style callout markers into a bold label the blockquote renderer recognises. */
export const CALLOUTS: Record<string, string> = {
  NOTE: 'Note',
  TIP: 'Tip',
  WARNING: 'Warning',
  COMPARE: 'Coming from C# / JS / TS',
  INTERNALS: 'Under the hood',
  DS: 'Data Science connection',
};

export function preprocessCallouts(md: string): string {
  return md.replace(/^>\s*\[!(\w+)\]\s*$/gm, (_, kind: string) => `> **${CALLOUTS[kind.toUpperCase()] ?? kind}**`);
}

export function stripMarkdown(md: string): string {
  return md
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/`([^`]*)`/g, '$1')
    .replace(/[#>*_|[\]()-]/g, ' ')
    .replace(/\$+[^$]*\$+/g, ' ')
    .replace(/\s+/g, ' ');
}

export function wordCount(md: string): number {
  return md.replace(/```[\s\S]*?```/g, (m) => m.replace(/\S+/g, 'w')).split(/\s+/).filter(Boolean).length;
}
