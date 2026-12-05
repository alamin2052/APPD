import { describe, expect, it } from 'vitest';
import { contrast } from '../scripts/contrast.mjs';
import { color } from './tokens';

describe('approved token contrast', () => {
  it('keeps the corrected primary gradient at AA with white labels', () => {
    expect(contrast(color.onPrimary, color.primary)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(color.onPrimary, color.primaryEnd)).toBeGreaterThanOrEqual(4.5);
  });

  it('meets the old sample values only after correction', () => {
    // Documents why #8b6cff / #c154e8 were replaced (UI-002).
    expect(contrast('#ffffff', '#8b6cff')).toBeLessThan(4.5);
    expect(contrast('#ffffff', '#c154e8')).toBeLessThan(4.5);
  });

  it('keeps body and muted text legible on every surface', () => {
    expect(contrast(color.text, color.bg)).toBeGreaterThanOrEqual(7);
    expect(contrast(color.textMuted, color.bg)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(color.textMuted, color.surfaceSolid)).toBeGreaterThanOrEqual(4.5);
  });

  it('keeps feedback colours distinguishable on the page', () => {
    for (const tone of [color.success, color.warning, color.error, color.accent, color.highlight]) {
      expect(contrast(tone, color.bg)).toBeGreaterThanOrEqual(3);
    }
  });
});
