import { useEffect, useState, type ReactNode } from 'react';
import { formatRange, type ResolvedWay } from '../lib/activities';
import { labelOf, purposes } from '../lib/taxonomy';
import { breakawayPixels, breakawayVars } from '../lib/site';

interface Props {
  ways: ResolvedWay[]; // standard way first
  /** Rendered markdown body (why it works). */
  why?: ReactNode;
  /** Everything after the steps: adapting, tips, related, credit. */
  after?: ReactNode;
}

const list = (key: Parameters<typeof labelOf>[0], v: string[]) => v.map((x) => labelOf(key, x)).join(', ');

/** The rows of "At a glance". Values that differ from the standard way get a marker. */
const facts = (w: ResolvedWay): [string, string][] => [
  ['Time', formatRange(w.duration, 'min')],
  ['Group size', formatRange(w.groupSize, 'people')],
  ['Where', w.format.map((f) => labelOf('format', f)).join(' · ')],
  ['What it’s for', w.purpose.map((p) => purposes[p].label).join(', ')],
  ['When', list('slot', w.slot)],
  ['Room energy', labelOf('energy', w.energy)],
  ['Thinking', labelOf('thinking', w.thinking)],
  ['Vibe', labelOf('tone', w.tone)],
  ['Facilitator', labelOf('facilitation', w.facilitation)],
  ['Prep', labelOf('prep', w.prep)],
  ['Materials', list('materials', w.materials)],
];

const outcomePixels = breakawayPixels('out', 9);

export default function WaysView({ ways, why, after }: Props) {
  const [i, setI] = useState(0);
  const [standard, ...variations] = ways;
  const w = ways[i];

  // Arriving from a "via" result opens that variation: ?way=<id>
  useEffect(() => {
    const id = new URLSearchParams(window.location.search).get('way');
    const k = ways.findIndex((x) => x.id === id);
    if (k > 0) setI(k);
  }, [ways]);
  const pick = (k: number) => {
    setI(k);
    const u = new URL(window.location.href);
    if (k === 0) u.searchParams.delete('way'); else u.searchParams.set('way', ways[k].id);
    window.history.replaceState(null, '', u);
  };

  const standardFacts = facts(standard);
  return (
    <>
      {variations.length > 0 && (
        <section aria-label="Ways to run it" className="ways">
          <button type="button" className="way way-standard" aria-pressed={i === 0} onClick={() => pick(0)}>
            <span className="label way-kicker">The standard way</span>
            <span className="way-name">{standard.name}</span>
            <span className="mono">{formatRange(standard.duration, 'min')}</span>
          </button>
          <div className="variations" role="group" aria-labelledby="variations-label">
            <span id="variations-label" className="label">Variations</span>
            <div className="variation-list">
              {variations.map((v, k) => (
                <button key={v.id} type="button" className="way way-variation" aria-pressed={i === k + 1} onClick={() => pick(k + 1)}>
                  <span className="way-vname">{v.name}</span>
                  <span className="mono">{formatRange(v.duration, 'min')}</span>
                </button>
              ))}
            </div>
          </div>
        </section>
      )}

      <div className="activity-cols">
        <article className="activity-body">
          {!w.isStandard && (
            <div className="variation-banner" role="status">
              <span aria-hidden="true" className="sq" />
              <p>
                <strong>Variation: {w.name}.</strong> {w.summary} Anything that differs from the standard way is marked.{' '}
                <button type="button" className="linklike" onClick={() => pick(0)}>Back to the standard way</button>
              </p>
            </div>
          )}

          <div className="breakaway" style={breakawayVars(4, 9, 4, 12)}>
            <span aria-hidden="true" className="bk-a" />
            <span aria-hidden="true" className="bk-b" />
            <span aria-hidden="true" className="bk-px">{outcomePixels.map((on, k) => <span key={k} className={on ? 'on' : undefined} />)}</span>
            <div className="outcome">
              <span className="label">You walk away with</span>
              <span className="outcome-text">{w.outcome}</span>
            </div>
          </div>

          {why && <section className="prose-section">{why}</section>}

          <section className="steps-section">
            <h2>Steps</h2>
            <ol className="steps">
              {w.steps.map((s, k) => (
                <li key={k}><span aria-hidden="true" className="step-n">{k + 1}</span><span>{s}</span></li>
              ))}
            </ol>
          </section>

          {after}
        </article>

        <aside className="card glance" aria-label="At a glance">
          <div className="glance-head">
            <span className="glance-title">At a glance</span>
            {!w.isStandard && <span className="glance-key"><span aria-hidden="true" className="changed-mark" />changed in this variation</span>}
          </div>
          <dl>
            {facts(w).map(([label, value], k) => {
              const changed = !w.isStandard && value !== standardFacts[k][1];
              return (
                <div key={label} className="glance-row">
                  <dt className="label">{label}</dt>
                  <dd>
                    {changed && <span className="changed-mark" role="img" aria-label="changed in this variation" />}
                    {value}
                  </dd>
                </div>
              );
            })}
          </dl>
        </aside>
      </div>
    </>
  );
}
