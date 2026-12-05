import type { ReactNode } from 'react';
import { cx } from '../lib/cx';
import { formatMoney, localizeDigits, type Locale } from '../lib/money';

export type ArtKind = 'mug' | 'tote' | 'candle' | 'bottle';

const SHAPES: Record<ArtKind, ReactNode> = {
  mug: (
    <svg viewBox="0 0 120 120" role="img" aria-hidden="true" focusable="false">
      <rect x="18" y="34" width="60" height="58" rx="10" fill="var(--color-text)" opacity="0.92" />
      <path d="M78 48h12a12 12 0 0 1 0 24H78" fill="none" stroke="var(--color-text)" strokeWidth="7" opacity="0.92" />
      <rect x="18" y="34" width="60" height="12" rx="6" fill="var(--color-accent)" opacity="0.85" />
    </svg>
  ),
  tote: (
    <svg viewBox="0 0 120 120" role="img" aria-hidden="true" focusable="false">
      <path d="M24 40h72l-8 58H32z" fill="var(--color-text)" opacity="0.92" />
      <path d="M44 40a16 16 0 0 1 32 0" fill="none" stroke="var(--color-highlight)" strokeWidth="6" />
      <circle cx="60" cy="70" r="12" fill="var(--color-primary)" opacity="0.9" />
    </svg>
  ),
  candle: (
    <svg viewBox="0 0 120 120" role="img" aria-hidden="true" focusable="false">
      <rect x="38" y="46" width="44" height="52" rx="8" fill="var(--color-text)" opacity="0.92" />
      <ellipse cx="60" cy="46" rx="22" ry="6" fill="var(--color-success)" opacity="0.9" />
      <path d="M60 22c8 8 8 14 0 22-8-8-8-14 0-22z" fill="var(--color-warning)" />
    </svg>
  ),
  bottle: (
    <svg viewBox="0 0 120 120" role="img" aria-hidden="true" focusable="false">
      <rect x="48" y="20" width="24" height="16" rx="4" fill="var(--color-accent)" opacity="0.9" />
      <path d="M48 36h24v14c12 6 14 16 14 30v16H34V80c0-14 2-24 14-30z" fill="var(--color-text)" opacity="0.92" />
      <rect x="40" y="72" width="40" height="10" fill="var(--color-primary)" opacity="0.9" />
    </svg>
  ),
};

/** Placeholder art in the approved tile frame. Real media replaces the SVG only. */
export function ProductArt({
  kind = 'mug',
  label,
  tilt = true,
  children,
}: {
  kind?: ArtKind;
  label?: string;
  tilt?: boolean;
  children?: ReactNode;
}) {
  return (
    <div className={cx('nc-art', tilt && 'nc-art--tilt')} role={label ? 'img' : undefined} aria-label={label}>
      {children ?? SHAPES[kind]}
    </div>
  );
}

export function Price({
  amount,
  compareAt,
  locale = 'en',
  discountLabel,
}: {
  amount: number;
  compareAt?: number;
  locale?: Locale;
  discountLabel?: string;
}) {
  const off = compareAt && compareAt > amount ? Math.round(((compareAt - amount) / compareAt) * 100) : 0;
  return (
    <div className="nc-price">
      <span className="nc-price__now">{formatMoney(amount, locale)}</span>
      {compareAt && compareAt > amount ? (
        <>
          <span className="nc-price__compare">{formatMoney(compareAt, locale)}</span>
          <span className="nc-price__off">{discountLabel ?? `−${localizeDigits(off, locale)}%`}</span>
        </>
      ) : null}
    </div>
  );
}

export function Stat({
  label,
  value,
  note,
  locale = 'en',
}: {
  label: string;
  value: string | number;
  note?: string;
  locale?: Locale;
}) {
  return (
    <div className="nc-stat">
      <span className="nc-stat__label">{label}</span>
      <span className="nc-stat__value">{typeof value === 'number' ? localizeDigits(value, locale) : value}</span>
      {note ? <span className="nc-stat__note">{note}</span> : null}
    </div>
  );
}
