'use client';

import {
  useId,
  useRef,
  type InputHTMLAttributes,
  type ReactNode,
  type SelectHTMLAttributes,
  type TextareaHTMLAttributes,
} from 'react';
import { cx } from '../lib/cx';

interface FieldShellProps {
  id: string;
  label: string;
  hint?: string;
  error?: string;
  children: ReactNode;
  hintId?: string;
  errorId?: string;
}

function FieldShell({ id, label, hint, error, hintId, errorId, children }: FieldShellProps) {
  return (
    <div className="nc-field">
      <label htmlFor={id}>{label}</label>
      {children}
      {hint && !error ? (
        <span id={hintId} className="nc-field__hint">
          {hint}
        </span>
      ) : null}
      {error ? (
        <span id={errorId} className="nc-field__error" role="alert">
          {error}
        </span>
      ) : null}
    </div>
  );
}

export interface InputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'id'> {
  label: string;
  hint?: string;
  error?: string;
}

export function Input({ label, hint, error, className, ...rest }: InputProps) {
  const auto = useId();
  const id = rest.name ? `${rest.name}-${auto}` : auto;
  const hintId = `${id}-hint`;
  const errorId = `${id}-error`;
  const describedBy = [hint && !error ? hintId : null, error ? errorId : null].filter(Boolean).join(' ') || undefined;
  return (
    <FieldShell id={id} label={label} hint={hint} error={error} hintId={hintId} errorId={errorId}>
      <input
        {...rest}
        id={id}
        className={cx('nc-input', className)}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
      />
    </FieldShell>
  );
}

export interface TextareaProps extends Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, 'id'> {
  label: string;
  hint?: string;
  error?: string;
}

export function Textarea({ label, hint, error, className, rows = 4, ...rest }: TextareaProps) {
  const auto = useId();
  const id = rest.name ? `${rest.name}-${auto}` : auto;
  const hintId = `${id}-hint`;
  const errorId = `${id}-error`;
  const describedBy = [hint && !error ? hintId : null, error ? errorId : null].filter(Boolean).join(' ') || undefined;
  return (
    <FieldShell id={id} label={label} hint={hint} error={error} hintId={hintId} errorId={errorId}>
      <textarea
        {...rest}
        id={id}
        rows={rows}
        className={cx('nc-input', className)}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
      />
    </FieldShell>
  );
}

export interface SelectProps extends Omit<SelectHTMLAttributes<HTMLSelectElement>, 'id' | 'children'> {
  label: string;
  hint?: string;
  error?: string;
  options: Array<{ value: string; label: string }>;
  placeholder?: string;
}

export function Select({ label, hint, error, options, placeholder, className, ...rest }: SelectProps) {
  const auto = useId();
  const id = rest.name ? `${rest.name}-${auto}` : auto;
  const hintId = `${id}-hint`;
  const errorId = `${id}-error`;
  const describedBy = [hint && !error ? hintId : null, error ? errorId : null].filter(Boolean).join(' ') || undefined;
  return (
    <FieldShell id={id} label={label} hint={hint} error={error} hintId={hintId} errorId={errorId}>
      <select
        {...rest}
        id={id}
        className={cx('nc-input', className)}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
      >
        {placeholder ? <option value="">{placeholder}</option> : null}
        {options.map((option) => (
          <option key={option.value} value={option.value} style={{ background: 'var(--color-surface-solid)' }}>
            {option.label}
          </option>
        ))}
      </select>
    </FieldShell>
  );
}

export function Checkbox({
  label,
  description,
  className,
  ...rest
}: Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> & { label: string; description?: string }) {
  const auto = useId();
  const id = rest.name ? `${rest.name}-${auto}` : auto;
  const descId = `${id}-desc`;
  return (
    <div className="nc-field">
      <label className="nc-check" htmlFor={id}>
        <input {...rest} id={id} type="checkbox" aria-describedby={description ? descId : undefined} />
        <span>{label}</span>
      </label>
      {description ? (
        <span id={descId} className="nc-field__hint" style={{ paddingLeft: 30 }}>
          {description}
        </span>
      ) : null}
    </div>
  );
}

export function RadioCard({
  label,
  description,
  value,
  name,
  defaultChecked,
  onChange,
}: {
  label: string;
  description?: string;
  value: string;
  name: string;
  defaultChecked?: boolean;
  onChange?: (value: string) => void;
}) {
  const id = useId();
  const descId = `${id}-desc`;
  return (
    <label className="nc-radio-card" htmlFor={id}>
      <input
        id={id}
        type="radio"
        name={name}
        value={value}
        defaultChecked={defaultChecked}
        aria-describedby={description ? descId : undefined}
        onChange={() => onChange?.(value)}
      />
      <span>
        <strong style={{ display: 'block', fontWeight: 700 }}>{label}</strong>
        {description ? (
          <span id={descId} className="nc-field__hint">
            {description}
          </span>
        ) : null}
      </span>
    </label>
  );
}

export interface PhoneInputProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  hint?: string;
  error?: string;
  disabled?: boolean;
  autoFocus?: boolean;
}

/** +880 is fixed; the customer types the national number. */
export function PhoneInput({ label, value, onChange, hint, error, disabled, autoFocus }: PhoneInputProps) {
  const auto = useId();
  const id = `phone-${auto}`;
  const hintId = `${id}-hint`;
  const errorId = `${id}-error`;
  const describedBy = [hint && !error ? hintId : null, error ? errorId : null].filter(Boolean).join(' ') || undefined;
  return (
    <FieldShell id={id} label={label} hint={hint} error={error} hintId={hintId} errorId={errorId}>
      <div className="nc-phone">
        <span className="nc-phone__prefix" aria-hidden="true">
          +880
        </span>
        <input
          id={id}
          type="tel"
          inputMode="numeric"
          autoComplete="tel-national"
          autoFocus={autoFocus}
          disabled={disabled}
          value={value}
          onChange={(event) => onChange(event.target.value.replace(/[^\d]/g, '').slice(0, 10))}
          aria-label={`${label}, Bangladesh number`}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          placeholder="1XXXXXXXXX"
        />
      </div>
    </FieldShell>
  );
}

export function OTPInput({
  label,
  length = 6,
  value,
  onChange,
  disabled,
  error,
}: {
  label: string;
  length?: number;
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
  error?: string;
}) {
  const refs = useRef<Array<HTMLInputElement | null>>([]);
  const id = useId();
  const errorId = `${id}-error`;

  const setAt = (index: number, digit: string) => {
    const chars = value.padEnd(length, ' ').split('');
    chars[index] = digit || ' ';
    onChange(chars.join('').replace(/\s+$/g, '').replace(/\s/g, ''));
  };

  return (
    <div className="nc-field" role="group" aria-label={label} aria-describedby={error ? errorId : undefined}>
      <span aria-hidden="true">{label}</span>
      <div className="nc-otp">
        {Array.from({ length }, (_, index) => (
          <input
            key={index}
            ref={(node) => {
              refs.current[index] = node;
            }}
            value={value[index] ?? ''}
            disabled={disabled}
            inputMode="numeric"
            autoComplete={index === 0 ? 'one-time-code' : 'off'}
            maxLength={1}
            aria-label={`${label} digit ${index + 1} of ${length}`}
            aria-invalid={error ? true : undefined}
            onChange={(event) => {
              const digit = event.target.value.replace(/\D/g, '').slice(-1);
              setAt(index, digit);
              if (digit && index < length - 1) refs.current[index + 1]?.focus();
            }}
            onKeyDown={(event) => {
              if (event.key === 'Backspace' && !value[index] && index > 0) {
                refs.current[index - 1]?.focus();
              }
              if (event.key === 'ArrowLeft' && index > 0) refs.current[index - 1]?.focus();
              if (event.key === 'ArrowRight' && index < length - 1) refs.current[index + 1]?.focus();
            }}
            onPaste={(event) => {
              const pasted = event.clipboardData.getData('text').replace(/\D/g, '').slice(0, length);
              if (!pasted) return;
              event.preventDefault();
              onChange(pasted);
              refs.current[Math.min(pasted.length, length - 1)]?.focus();
            }}
          />
        ))}
      </div>
      {error ? (
        <span id={errorId} className="nc-field__error" role="alert">
          {error}
        </span>
      ) : null}
    </div>
  );
}

export function FilterChips({
  options,
  selected,
  onToggle,
  label,
}: {
  options: Array<{ value: string; label: string; count?: number }>;
  selected: string[];
  onToggle: (value: string) => void;
  label: string;
}) {
  return (
    <div className="row" role="group" aria-label={label} style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
      {options.map((option) => {
        const pressed = selected.includes(option.value);
        return (
          <button
            key={option.value}
            type="button"
            className="nc-chip"
            aria-pressed={pressed}
            onClick={() => onToggle(option.value)}
          >
            {option.label}
            {typeof option.count === 'number' ? (
              <span style={{ fontVariantNumeric: 'tabular-nums', fontWeight: 700 }}>{option.count}</span>
            ) : null}
          </button>
        );
      })}
    </div>
  );
}
