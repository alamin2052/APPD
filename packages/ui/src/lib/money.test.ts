import { describe, expect, it } from 'vitest';
import { formatMoney, localizeDigits } from './money';

describe('formatMoney', () => {
  it('formats BDT with a leading symbol in English', () => {
    expect(formatMoney(1250, 'en')).toBe('৳1,250');
  });

  it('uses Bengali digits and a trailing symbol in Bangla', () => {
    expect(formatMoney(1250, 'bn')).toBe('১,২৫০৳');
  });

  it('respects decimals and the estimate marker', () => {
    expect(formatMoney(99.5, 'en', { decimals: 2 })).toBe('৳99.50');
    expect(formatMoney(100, 'en', { estimate: 'estimate' })).toBe('৳100 (estimate)');
  });

  it('never emits a dollar sign', () => {
    expect(formatMoney(10, 'en')).not.toContain('$');
    expect(formatMoney(10, 'bn')).not.toContain('$');
  });
});

describe('localizeDigits', () => {
  it('converts digits only for Bangla', () => {
    expect(localizeDigits(2026, 'bn')).toBe('২০২৬');
    expect(localizeDigits(2026, 'en')).toBe('2026');
  });
});
