import { durationBuckets, filterDefs, groupBuckets, type FilterKey, type Purpose } from './taxonomy';

type Range = { min: number; max: number };

/** One way to run an activity, with everything inherited from the standard way filled in. */
export interface ResolvedWay {
  id: string; // 'standard' for the standard way
  name: string;
  isStandard: boolean;
  summary?: string; // variations only
  outcome: string;
  steps: string[];
  purpose: Purpose[];
  slot: string[];
  energy: string;
  thinking: string;
  tone: string;
  format: string[];
  facilitation: string;
  prep: string;
  groupSize: Range;
  duration: Range;
  materials: string[];
}

/** What the bank needs to know about an activity: small enough to ship to the browser. */
export interface BankItem {
  slug: string;
  title: string;
  summary: string;
  search: string; // lowercase text to search in
  ways: ResolvedWay[]; // standard way first
}

/** "1. Do this\n2. Then this" → ["Do this", "Then this"] */
export const parseSteps = (s: string): string[] =>
  s.split(/\n(?=\s*\d+\.\s)/).map((line) => line.replace(/^\s*\d+\.\s+/, '').replace(/\s+/g, ' ').trim()).filter(Boolean);

const TAG_KEYS = ['purpose', 'slot', 'energy', 'thinking', 'tone', 'format', 'facilitation', 'prep', 'groupSize', 'duration', 'materials'] as const;

// Loose input type so this file doesn't depend on astro:content (it also runs in the browser bundle).
type ActivityData = Record<string, any> & { ways: Record<string, any>[] };

export function resolveWays(d: ActivityData): ResolvedWay[] {
  const pick = (src: Record<string, any>) => Object.fromEntries(TAG_KEYS.filter((k) => src[k] !== undefined).map((k) => [k, src[k]]));
  const standard = {
    id: 'standard', name: d.mainWay, isStandard: true, outcome: d.outcome, steps: parseSteps(d.steps), ...pick(d),
  } as ResolvedWay;
  return [
    standard,
    ...d.ways.map((w) => ({
      ...standard,
      ...pick(w),
      id: w.id,
      name: w.name,
      isStandard: false,
      summary: w.summary,
      outcome: w.outcome ?? standard.outcome,
      steps: w.steps ? parseSteps(w.steps) : standard.steps,
    })),
  ];
}

export type Selection = Partial<Record<FilterKey, string[]>>;

const overlaps = (r: Range, lo: number, hi: number) => r.min <= hi && r.max >= lo;

/** A way matches when it satisfies every active field: OR within a field, AND across fields. */
export function wayMatches(w: ResolvedWay, sel: Selection): boolean {
  for (const def of filterDefs) {
    const picked = sel[def.key];
    if (!picked?.length) continue;
    if (def.key === 'duration' || def.key === 'groupSize') {
      const buckets = def.key === 'duration' ? durationBuckets : groupBuckets;
      const r = w[def.key];
      if (!buckets.some(([v, , lo, hi]) => picked.includes(v) && overlaps(r, lo, hi))) return false;
      continue;
    }
    const have = ([] as string[]).concat(w[def.key] as string | string[]);
    if (!picked.some((v) => have.includes(v))) return false;
  }
  return true;
}

export interface Match { item: BankItem; way: ResolvedWay; via: boolean }

/** Standard-way matches first, then activities that only match through a variation. */
export function search(items: BankItem[], sel: Selection, query: string): { best: Match[]; via: Match[] } {
  const q = query.trim().toLowerCase();
  const best: Match[] = [];
  const via: Match[] = [];
  for (const item of items) {
    if (q && !item.search.includes(q)) continue;
    const [standard, ...variations] = item.ways;
    if (wayMatches(standard, sel)) { best.push({ item, way: standard, via: false }); continue; }
    const hit = variations.find((w) => wayMatches(w, sel));
    if (hit) via.push({ item, way: hit, via: true });
  }
  return { best, via };
}

export const formatRange = (r: Range, unit: string) => (r.min === r.max ? `${r.min} ${unit}` : `${r.min}–${r.max} ${unit}`);
