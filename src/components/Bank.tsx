import { useEffect, useMemo, useState } from 'react';
import ResultCard from './ResultCard';
import { search, type BankItem, type Selection } from '../lib/activities';
import { filterDefs, labelOf, type FilterKey } from '../lib/taxonomy';

const KEYS = filterDefs.map((d) => d.key);

/** ?purpose=ideation,alignment&duration=up15 ⇄ { purpose: [...], duration: [...] } */
const readUrl = (): { sel: Selection; query: string } => {
  const params = new URLSearchParams(window.location.search);
  const sel: Selection = {};
  for (const key of KEYS) {
    const valid = filterDefs.find((d) => d.key === key)!.options.map((o) => o.value);
    const values = (params.get(key) ?? '').split(',').filter((v) => valid.includes(v));
    if (values.length) sel[key] = values;
  }
  return { sel, query: params.get('q') ?? '' };
};
const writeUrl = (sel: Selection, query: string) => {
  const params = new URLSearchParams();
  if (query) params.set('q', query);
  for (const key of KEYS) if (sel[key]?.length) params.set(key, sel[key]!.join(','));
  const qs = params.toString().replace(/%2C/g, ',');
  window.history.replaceState(null, '', qs ? `?${qs}` : window.location.pathname);
};

export default function Bank({ items }: { items: BankItem[] }) {
  const [sel, setSel] = useState<Selection>({});
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState<Partial<Record<FilterKey, boolean>>>(
    Object.fromEntries(filterDefs.map((d) => [d.key, !!d.primary])),
  );
  const [ready, setReady] = useState(false);
  const [showFilters, setShowFilters] = useState(false); // phones only: filters fold away so results come first

  // Filters live in the URL so results can be linked to (the home page's shortcuts rely on this).
  useEffect(() => {
    const fromUrl = readUrl();
    setSel(fromUrl.sel);
    setQuery(fromUrl.query);
    // Open any folded group that arrives with a filter already on.
    setOpen((o) => ({ ...o, ...Object.fromEntries(Object.keys(fromUrl.sel).map((k) => [k, true])) }));
    setReady(true);
  }, []);
  useEffect(() => { if (ready) writeUrl(sel, query); }, [sel, query, ready]);

  const toggle = (key: FilterKey, value: string) =>
    setSel((s) => {
      const cur = s[key] ?? [];
      return { ...s, [key]: cur.includes(value) ? cur.filter((v) => v !== value) : [...cur, value] };
    });

  const { best, via } = useMemo(() => search(items, sel, query), [items, sel, query]);
  const total = best.length + via.length;
  const active = KEYS.flatMap((key) => (sel[key] ?? []).map((value) => ({ key, value, label: labelOf(key, value) })));

  const group = (d: (typeof filterDefs)[number]) => {
    const picked = sel[d.key] ?? [];
    const isOpen = !!open[d.key];
    const id = `filter-${d.key}`;
    return (
      <div key={d.key} className="fgroup">
        <button type="button" className="fgroup-head" aria-expanded={isOpen} aria-controls={id} onClick={() => setOpen((o) => ({ ...o, [d.key]: !isOpen }))}>
          <span className="label fgroup-label">{d.label}</span>
          <span className="fgroup-right">
            {picked.length > 0 && <span className="fgroup-count">{picked.length} on</span>}
            <span aria-hidden="true" className="fgroup-sign">{isOpen ? '−' : '+'}</span>
          </span>
        </button>
        {isOpen && (
          <div id={id} role="group" aria-label={d.label} className="fgroup-options">
            {d.options.map((o) => (
              <button key={o.value} type="button" className="toggle" aria-pressed={picked.includes(o.value)} onClick={() => toggle(d.key, o.value)}>
                <span aria-hidden="true" className="box" />{o.label}
              </button>
            ))}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="bank">
      <aside className={`filters${showFilters ? ' open' : ''}`} aria-label="Filters">
        <label className="search">
          <svg aria-hidden="true" width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="square"><rect x="2" y="2" width="10" height="10" /><path d="M12 12l4 4" /></svg>
          <span className="visually-hidden">Search activities</span>
          <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search for activities" />
        </label>
        <button type="button" className="filters-toggle toggle" aria-expanded={showFilters} aria-controls="filter-groups" onClick={() => setShowFilters((s) => !s)}>
          {showFilters ? 'Hide filters' : 'Filters'}{active.length > 0 ? ` · ${active.length} on` : ''}
        </button>
        <div id="filter-groups" className="filter-groups">
        {filterDefs.filter((d) => d.primary).map(group)}
        <h2 className="more">More filters</h2>
        {filterDefs.filter((d) => !d.primary).map(group)}
        </div>
      </aside>

      <div className="results">
        <div className="results-head">
          <h1 aria-live="polite">{total === 1 ? '1 activity' : `${total} activities`}</h1>
          {active.map((a) => (
            <button key={a.key + a.value} type="button" className="active-chip" onClick={() => toggle(a.key, a.value)} aria-label={`Remove filter ${a.label}`}>
              {a.label}<span aria-hidden="true" className="mono">×</span>
            </button>
          ))}
          {(active.length > 0 || query) && (
            <button type="button" className="clear" onClick={() => { setSel({}); setQuery(''); }}>Clear all</button>
          )}
        </div>

        {total === 0 && <p className="empty">Nothing matches all of these filters. Try removing one.</p>}

        {best.length > 0 && (
          <section className="rsection" aria-labelledby="best-h">
            <h2 id="best-h" className="label">Best matches · {best.length}</h2>
            {best.map((m) => <ResultCard key={m.item.slug} match={m} />)}
          </section>
        )}
        {via.length > 0 && (
          <section className="rsection via-section" aria-labelledby="via-h">
            <div>
              <h2 id="via-h" className="label">Also works as a variation · {via.length}</h2>
              <p className="via-note">These match through one of their variations, not the standard way.</p>
            </div>
            {via.map((m) => <ResultCard key={m.item.slug} match={m} />)}
          </section>
        )}
      </div>
    </div>
  );
}
