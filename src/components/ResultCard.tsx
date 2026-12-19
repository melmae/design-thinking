import PixelIcon from './PixelIcon';
import { formatRange, type Match } from '../lib/activities';
import { purposes, tints, labelOf } from '../lib/taxonomy';
import { url } from '../lib/site';

export default function ResultCard({ match }: { match: Match }) {
  const { item, way, via } = match;
  const href = url(`/activities/${item.slug}`) + (via ? `?way=${way.id}` : '');
  return (
    <a href={href} className={`result ${via ? 'via' : 'card press'}`}>
      <PixelIcon purpose={item.ways[0].purpose[0]} />
      <span className="result-body">
        <span className="result-head">
          <span className="result-title">{item.title}</span>
          {via && (
            <span className="via-tag">
              <svg aria-hidden="true" width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="square"><path d="M2 2v5h7M6 4l3 3-3 3" /></svg>
              via {way.name}
            </span>
          )}
        </span>
        <span className="result-summary">{via && way.summary ? way.summary : item.summary}</span>
        <span className="result-meta mono">
          <span>{formatRange(way.duration, 'min')}</span>
          <span>{formatRange(way.groupSize, 'people')}</span>
          <span>{way.format.map((f) => labelOf('format', f)).join(' · ')}</span>
        </span>
        <span className="result-tags">
          {way.purpose.map((p) => (
            <span key={p} className="tag" style={{ background: tints[purposes[p].color] }}>{purposes[p].label}</span>
          ))}
        </span>
      </span>
    </a>
  );
}
