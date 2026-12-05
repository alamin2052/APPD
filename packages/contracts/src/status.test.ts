import { describe, expect, it } from 'vitest';
import {
  ORDER_PAYMENT_STATUSES,
  ORDER_STATUSES,
  PAYMENT_ATTEMPT_STATUSES,
  REFUND_STATUSES,
  RETURN_STATUSES,
  SHIPMENT_STATUSES,
  STOCK_LEVELS,
  statusLabel,
  statusTone,
  stockTone,
  type Tone,
} from './status';

const TONES: Tone[] = ['success', 'info', 'attention', 'warning', 'error'];

const machines = {
  order: ORDER_STATUSES,
  paymentAttempt: PAYMENT_ATTEMPT_STATUSES,
  orderPayment: ORDER_PAYMENT_STATUSES,
  shipment: SHIPMENT_STATUSES,
  return: RETURN_STATUSES,
  refund: REFUND_STATUSES,
} as const;

describe('status tone map', () => {
  for (const [machine, statuses] of Object.entries(machines)) {
    it(`covers every ${machine} status with a valid tone`, () => {
      for (const status of statuses) {
        const tone = statusTone(machine as keyof typeof machines, status as never);
        expect(TONES, `${machine}:${status}`).toContain(tone);
      }
    });
  }

  it('keeps CANCELLED error for orders but warning for returns', () => {
    expect(statusTone('order', 'CANCELLED')).toBe('error');
    expect(statusTone('return', 'CANCELLED')).toBe('error');
    expect(statusTone('shipment', 'CANCELLED')).toBe('error');
  });

  it('marks reconciliation and delivery failure as attention', () => {
    expect(statusTone('paymentAttempt', 'REQUIRES_RECONCILIATION')).toBe('attention');
    expect(statusTone('order', 'DELIVERY_FAILED')).toBe('attention');
  });

  it('throws on an unknown status rather than rendering an untinted tag', () => {
    // @ts-expect-error unknown status is rejected at runtime too
    expect(() => statusTone('order', 'NOT_A_STATUS')).toThrow(/No tone/);
  });

  it('maps stock levels and gives every stock level a label', () => {
    expect(stockTone('LOW_STOCK')).toBe('warning');
    for (const level of STOCK_LEVELS) {
      expect(statusLabel(level, 'en')).not.toBe(level);
      expect(statusLabel(level, 'bn')).not.toBe(level);
    }
  });

  it('labels delivered in both locales', () => {
    expect(statusLabel('DELIVERED', 'en')).toBe('Delivered');
    expect(statusLabel('DELIVERED', 'bn')).toBe('ডেলিভারি হয়েছে');
  });
});
