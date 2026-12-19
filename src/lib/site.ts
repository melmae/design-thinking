export const SITE = {
  name: 'Design Thinking Academy',
  description: 'Workshop activities for teams, sorted by what you need: purpose, time, group size and format.',
  author: 'Melissa Schmidt',
};

/** Prefix a site path with the GitHub Pages base path. url('/bank') → '/design-thinking/bank' */
export const url = (path = '/') => {
  const base = import.meta.env.BASE_URL.replace(/\/$/, '');
  return `${base}${path.startsWith('/') ? path : `/${path}`}`;
};

/** FNV-1a hash, used to place the pixels in the breakaway shadows the same way on every build. */
export const hash = (s: string) => {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
};

/** Which cells of a breakaway shadow's corner are filled: solid near the shadow, thinning to strays. */
export const breakawayPixels = (seed: string, cells: number): boolean[] => {
  const out: boolean[] = [];
  for (let y = 0; y < cells; y++) for (let x = 0; x < cells; x++) {
    const t = (x + y) / (2 * (cells - 1));
    const p = 1 - Math.max(0, t - 0.35) * 1.8;
    out.push((hash(seed + x + ',' + y) % 100) / 100 < p);
  }
  return out;
};

/** CSS variables for a breakaway shadow; pair with the .breakaway classes in global.css. */
export const breakawayVars = (offset: number, cells: number, cell: number, out: number) => {
  const field = cells * cell;
  return { '--o': `${offset}px`, '--cut': `${field - out}px`, '--out': `${-out}px`, '--field': `${field}px`, '--cell': `${cell}px`, '--n': `${cells}` } as Record<string, string>;
};
