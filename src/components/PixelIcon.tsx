import { purposeIcons } from '../lib/icons';
import { purposes, type Purpose } from '../lib/taxonomy';

interface Props {
  purpose: Purpose;
  /** Pixel size in px. */
  size?: number;
  gap?: number;
}

/** The pixel icon for a purpose, in that purpose's color. Decorative: the text next to it carries the meaning. */
export default function PixelIcon({ purpose, size = 7, gap = 2 }: Props) {
  const grid = purposeIcons[purpose];
  const color = purposes[purpose].color;
  return (
    <span
      aria-hidden="true"
      className="pixels"
      style={{ gridTemplateColumns: `repeat(${grid[0].length}, ${size}px)`, gridAutoRows: `${size}px`, gap }}
    >
      {grid.join('').split('').map((ch, i) => (
        <span key={i} style={{ background: ch === '#' ? color : 'transparent' }} />
      ))}
    </span>
  );
}
