import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { cx } from '../lib/cx';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: 'default' | 'small';
  iconOnly?: boolean;
  loading?: boolean;
  children?: ReactNode;
}

export function buttonClass({
  variant = 'secondary',
  size = 'default',
  iconOnly = false,
  className,
}: {
  variant?: ButtonVariant;
  size?: 'default' | 'small';
  iconOnly?: boolean;
  className?: string;
} = {}): string {
  return cx(
    'nc-btn',
    variant !== 'secondary' && `nc-btn--${variant}`,
    size === 'small' && 'nc-btn--small',
    iconOnly && 'nc-btn--icon',
    className,
  );
}

export function Button({
  variant = 'secondary',
  size = 'default',
  iconOnly = false,
  loading = false,
  disabled,
  className,
  children,
  type = 'button',
  ...rest
}: ButtonProps) {
  return (
    <button
      {...rest}
      type={type}
      className={buttonClass({ variant, size, iconOnly, className })}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
    >
      {loading ? <span className="nc-btn__spinner" aria-hidden="true" /> : null}
      {children}
    </button>
  );
}
