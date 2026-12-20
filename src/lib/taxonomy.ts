// Every filter field, its visitor-facing label and its values.
// docs/taxonomy.md explains the choices; keep the two in sync.

export const colors = {
  orange: '#E0600B',
  purple: '#AC68E6',
  green: '#11A35B',
} as const;

export const tints: Record<string, string> = {
  [colors.orange]: '#FFE7D1',
  [colors.purple]: '#EEDDFC',
  [colors.green]: '#D2F4E3',
};

export const purposes = {
  ideation: { label: 'Ideation', color: colors.orange },
  'understanding-users': { label: 'Understanding users', color: colors.green },
  'problem-framing': { label: 'Framing the problem', color: colors.purple },
  alignment: { label: 'Alignment', color: colors.purple },
  prioritization: { label: 'Prioritizing', color: colors.orange },
  'decision-making': { label: 'Making a decision', color: colors.orange },
  'getting-unstuck': { label: 'Getting unstuck', color: colors.green },
  reflection: { label: 'Reflection', color: colors.purple },
  connection: { label: 'Connection', color: colors.green },
  energizing: { label: 'Energizing', color: colors.orange },
} as const;
export type Purpose = keyof typeof purposes;

const opts = <const T extends Record<string, string>>(o: T) => o;

export const formats = opts({ 'in-person': 'In person', remote: 'Remote', hybrid: 'Hybrid' });
export const slots = opts({ opener: 'Opener', main: 'Main activity', closer: 'Closer', reset: 'Mid-session reset' });
export const energies = opts({ calm: 'Calm', active: 'Active', high: 'High-energy' });
export const thinkings = opts({ quick: 'Quick reactions', some: 'Some thinking', deep: 'Deep thinking' });
export const tones = opts({ straightforward: 'Straightforward', playful: 'Playful', 'delightfully-weird': 'Delightfully weird' });
export const facilitations = opts({ 'first-timer': 'First-timer friendly', some: 'Some experience helps', experienced: 'For experienced facilitators' });
export const preps = opts({ none: 'No prep', quick: 'Under 15 min', involved: 'More involved' });
export const materials = opts({
  none: 'No materials',
  'sticky-notes': 'Sticky notes',
  markers: 'Markers',
  whiteboard: 'Whiteboard',
  'digital-whiteboard': 'Digital whiteboard',
  'printed-template': 'Printed template',
  timer: 'Timer',
  'index-cards': 'Index cards',
  'dot-stickers': 'Dot stickers',
  tape: 'Tape',
  paper: 'Paper',
});
export const adaptationWhen = opts({
  'in-person': 'In person',
  remote: 'Remote',
  hybrid: 'Hybrid',
  pair: 'Pair',
  'small-group': 'Small group · 3–8',
  'medium-group': 'Medium group · 9–20',
  'large-group': 'Large group · 20+',
});

/** Range buckets: [value, label, min, max]. A range matches a bucket when they overlap. */
export const durationBuckets = [
  ['up15', 'Up to 15 min', 0, 15],
  ['15-45', '15–45 min', 15, 45],
  ['45-90', '45–90 min', 45, 90],
  ['90+', '90+ min', 90, Infinity],
] as const;
export const groupBuckets = [
  ['pair', 'Solo or pair (1–2)', 1, 2],
  ['small', 'Small (3–8)', 3, 8],
  ['medium', 'Medium (9–20)', 9, 20],
  ['large', 'Large (20+)', 20, Infinity],
] as const;

const keys = <T extends Record<string, unknown>>(o: T) => Object.keys(o) as [keyof T & string, ...(keyof T & string)[]];
export const enums = {
  purpose: keys(purposes),
  format: keys(formats),
  slot: keys(slots),
  energy: keys(energies),
  thinking: keys(thinkings),
  tone: keys(tones),
  facilitation: keys(facilitations),
  prep: keys(preps),
  materials: keys(materials),
  adaptationWhen: keys(adaptationWhen),
};

export type FilterKey =
  | 'purpose' | 'duration' | 'groupSize' | 'format'
  | 'slot' | 'energy' | 'thinking' | 'tone' | 'facilitation' | 'prep' | 'materials';

export interface FilterDef {
  key: FilterKey;
  label: string;
  /** Primary filters are open by default and shown on result cards. */
  primary?: boolean;
  /** Present for range fields (duration, groupSize). */
  range?: boolean;
  options: { value: string; label: string; min?: number; max?: number }[];
}

const list = (o: Record<string, string>) => Object.entries(o).map(([value, label]) => ({ value, label }));
const buckets = (b: readonly (readonly [string, string, number, number])[]) =>
  b.map(([value, label, min, max]) => ({ value, label, min, max }));

export const filterDefs: FilterDef[] = [
  { key: 'purpose', label: 'What it’s for', primary: true, options: Object.entries(purposes).map(([value, p]) => ({ value, label: p.label })) },
  { key: 'duration', label: 'Time', primary: true, range: true, options: buckets(durationBuckets) },
  { key: 'groupSize', label: 'Group size', primary: true, range: true, options: buckets(groupBuckets) },
  { key: 'format', label: 'Where', primary: true, options: list(formats) },
  { key: 'slot', label: 'When in the session', options: list(slots) },
  { key: 'energy', label: 'Room energy', options: list(energies) },
  { key: 'thinking', label: 'Thinking required', options: list(thinkings) },
  { key: 'tone', label: 'Vibe', options: list(tones) },
  { key: 'facilitation', label: 'Facilitator experience', options: list(facilitations) },
  { key: 'prep', label: 'Prep', options: list(preps) },
  { key: 'materials', label: 'Materials', options: list(materials) },
];

export const labelOf = (key: FilterKey, value: string): string =>
  filterDefs.find((d) => d.key === key)?.options.find((o) => o.value === value)?.label ?? value;
