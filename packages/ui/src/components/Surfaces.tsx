import type { HTMLAttributes, ReactNode } from 'react';
import { statusLabel, statusTone, type StatusMachines, type StockLevel, stockTone } from '@novacart/contracts';
import { cx } from '../lib/cx';
import type { Locale } from '../lib/money';

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  variant?: 'glass' | 'flat';
  interactive?: boolean;
  children?: ReactNode;
}

export function Card({ variant = 'glass', interactive = false, className, children, ...rest }: CardProps) {
  return (
    <div
      {...rest}
      className={cx(
        'nc-card',
        variant === 'flat' && 'nc-card--flat',
        interactive && 'nc-card--interactive',
        className,
      )}
    >
      {children}
    </div>
  );
}

export interface TagProps extends HTMLAttributes<HTMLSpanElement> {
  tone?: 'accent' | 'success' | 'attention' | 'warning' | 'neutral';
}

export function Tag({ tone = 'accent', className, children, ...rest }: TagProps) {
  return (
    <span {...rest} className={cx('nc-tag', tone !== 'accent' && `nc-tag--${tone}`, className)}>
      {children}
    </span>
  );
}

export function Badge({ count, label, className }: { count: number; label?: string; className?: string }) {
  const text = count > 99 ? '99+' : String(count);
  return (
    <span className={cx('nc-badge', className)} aria-label={label ?? `${count} items`}>
      {text}
    </span>
  );
}

type AnyMachine = keyof StatusMachines;

export interface StatusTagProps {
  machine: AnyMachine;
  status: StatusMachines[AnyMachine];
  locale?: Locale;
  className?: string;
}

/** Colour is never the only signal: the label is always rendered. */
export function StatusTag({ machine, status, locale = 'en', className }: StatusTagProps) {
  const tone = statusTone(machine, status as never);
  return (
    <span className={cx('nc-status', `nc-status--${tone}`, className)} data-tone={tone}>
      {statusLabel(String(status), locale)}
    </span>
  );
}

export function StockTag({ level, locale = 'en' }: { level: StockLevel; locale?: Locale }) {
  return (
    <span className={cx('nc-status', `nc-status--${stockTone(level)}`)} data-tone={stockTone(level)}>
      {statusLabel(level, locale)}
    </span>
  );
}

export function Meter({
  value,
  max = 100,
  label,
}: {
  value: number;
  max?: number;
  label: string;
}) {
  const pct = max <= 0 ? 0 : Math.min(100, Math.max(0, (value / max) * 100));
  return (
    <div
      className="nc-meter"
      role="progressbar"
      aria-label={label}
      aria-valuenow={value}
      aria-valuemin={0}
      aria-valuemax={max}
    >
      <span className="nc-meter__fill" style={{ width: `${pct}%` }} />
    </div>
  );
}

export function Skeleton({
  width = '100%',
  height = 16,
  radius,
  className,
}: {
  width?: number | string;
  height?: number | string;
  radius?: string;
  className?: string;
}) {
  return (
    <span
      className={cx('nc-skeleton', className)}
      aria-hidden="true"
      style={{ width, height, borderRadius: radius }}
    />
  );
}
