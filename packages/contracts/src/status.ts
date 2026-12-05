/**
 * Enumerations shared by the API, admin and storefront.
 * These are the single source for status labels, tone mapping and API guards.
 * Values match the state machines in WORKPLAN.md (sections 6 and 9).
 */

export const ORDER_STATUSES = [
  'AWAITING_PAYMENT',
  'PLACED',
  'CONFIRMED',
  'PROCESSING',
  'PACKED',
  'SHIPPED',
  'DELIVERED',
  'DELIVERY_FAILED',
  'CANCELLED',
] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

export const PAYMENT_ATTEMPT_STATUSES = [
  'INITIATED',
  'PENDING',
  'SUCCEEDED',
  'FAILED',
  'CANCELLED',
  'EXPIRED',
  'REQUIRES_RECONCILIATION',
] as const;
export type PaymentAttemptStatus = (typeof PAYMENT_ATTEMPT_STATUSES)[number];

export const ORDER_PAYMENT_STATUSES = [
  'UNPAID',
  'COD_PENDING',
  'PAID',
  'COD_COLLECTED',
  'PARTIALLY_REFUNDED',
  'REFUNDED',
  'REQUIRES_RECONCILIATION',
] as const;
export type OrderPaymentStatus = (typeof ORDER_PAYMENT_STATUSES)[number];

export const SHIPMENT_STATUSES = [
  'CREATED',
  'PICKUP_PENDING',
  'PICKED_UP',
  'IN_TRANSIT',
  'OUT_FOR_DELIVERY',
  'DELIVERED',
  'DELIVERY_FAILED',
  'RETURNING',
  'RETURNED_TO_SELLER',
  'CANCELLED',
] as const;
export type ShipmentStatus = (typeof SHIPMENT_STATUSES)[number];

export const RETURN_STATUSES = [
  'REQUESTED',
  'APPROVED',
  'RECEIVED',
  'INSPECTED',
  'CLOSED',
  'REJECTED',
  'CANCELLED',
] as const;
export type ReturnStatus = (typeof RETURN_STATUSES)[number];

export const REFUND_STATUSES = [
  'REQUESTED',
  'MANUAL_PENDING',
  'SUBMITTED',
  'MANUAL_PAID',
  'SUCCEEDED',
  'FAILED',
] as const;
export type RefundStatus = (typeof REFUND_STATUSES)[number];

export const STOCK_LEVELS = ['IN_STOCK', 'LOW_STOCK', 'OUT_OF_STOCK'] as const;
export type StockLevel = (typeof STOCK_LEVELS)[number];

export type Tone = 'success' | 'info' | 'attention' | 'warning' | 'error';

export interface StatusMachines {
  order: OrderStatus;
  paymentAttempt: PaymentAttemptStatus;
  orderPayment: OrderPaymentStatus;
  shipment: ShipmentStatus;
  return: ReturnStatus;
  refund: RefundStatus;
}

/**
 * Tone per state machine. The same word can mean different things in different
 * machines (CANCELLED, REQUESTED, PENDING), so tones are keyed by machine.
 * Typed as Record<enum, Tone>: adding a status without a tone is a type error,
 * and the unit test iterates the enums as a runtime guard.
 */
export const TONE_MAP: { readonly [M in keyof StatusMachines]: Record<StatusMachines[M], Tone> } = {
  order: {
    AWAITING_PAYMENT: 'attention',
    PLACED: 'info',
    CONFIRMED: 'info',
    PROCESSING: 'info',
    PACKED: 'info',
    SHIPPED: 'info',
    DELIVERED: 'success',
    DELIVERY_FAILED: 'attention',
    CANCELLED: 'error',
  },
  paymentAttempt: {
    INITIATED: 'info',
    PENDING: 'warning',
    SUCCEEDED: 'success',
    FAILED: 'error',
    CANCELLED: 'error',
    EXPIRED: 'error',
    REQUIRES_RECONCILIATION: 'attention',
  },
  orderPayment: {
    UNPAID: 'attention',
    COD_PENDING: 'warning',
    PAID: 'success',
    COD_COLLECTED: 'success',
    PARTIALLY_REFUNDED: 'attention',
    REFUNDED: 'success',
    REQUIRES_RECONCILIATION: 'attention',
  },
  shipment: {
    CREATED: 'info',
    PICKUP_PENDING: 'warning',
    PICKED_UP: 'info',
    IN_TRANSIT: 'info',
    OUT_FOR_DELIVERY: 'info',
    DELIVERED: 'success',
    DELIVERY_FAILED: 'attention',
    RETURNING: 'attention',
    RETURNED_TO_SELLER: 'info',
    CANCELLED: 'error',
  },
  return: {
    REQUESTED: 'warning',
    APPROVED: 'info',
    RECEIVED: 'warning',
    INSPECTED: 'warning',
    CLOSED: 'success',
    REJECTED: 'error',
    CANCELLED: 'error',
  },
  refund: {
    REQUESTED: 'warning',
    MANUAL_PENDING: 'attention',
    SUBMITTED: 'info',
    MANUAL_PAID: 'success',
    SUCCEEDED: 'success',
    FAILED: 'error',
  },
};

export const STOCK_TONES: Record<StockLevel, Tone> = {
  IN_STOCK: 'success',
  LOW_STOCK: 'warning',
  OUT_OF_STOCK: 'error',
};

export function statusTone<M extends keyof StatusMachines>(
  machine: M,
  status: StatusMachines[M],
): Tone {
  const map = TONE_MAP[machine] as Record<string, Tone>;
  const tone = map[status];
  if (!tone) {
    throw new Error(`No tone for ${machine}:${status}`);
  }
  return tone;
}

export function stockTone(level: StockLevel): Tone {
  return STOCK_TONES[level];
}

/** Human labels. `bn` copy is machine-assisted and awaits native review
 *  (see OWNER_ACTIONS.md); English is the default. */
const LABELS: Record<string, { en: string; bn: string }> = {
  AWAITING_PAYMENT: { en: 'Awaiting payment', bn: 'পেমেন্টের অপেক্ষায়' },
  PLACED: { en: 'Placed', bn: 'অর্ডার হয়েছে' },
  CONFIRMED: { en: 'Confirmed', bn: 'নিশ্চিত' },
  PROCESSING: { en: 'Processing', bn: 'প্রস্তুত হচ্ছে' },
  PACKED: { en: 'Packed', bn: 'প্যাক হয়েছে' },
  SHIPPED: { en: 'Shipped', bn: 'পাঠানো হয়েছে' },
  DELIVERED: { en: 'Delivered', bn: 'ডেলিভারি হয়েছে' },
  DELIVERY_FAILED: { en: 'Delivery failed', bn: 'ডেলিভারি ব্যর্থ' },
  CANCELLED: { en: 'Cancelled', bn: 'বাতিল' },
  INITIATED: { en: 'Initiated', bn: 'শুরু হয়েছে' },
  PENDING: { en: 'Pending', bn: 'অপেক্ষমাণ' },
  SUCCEEDED: { en: 'Succeeded', bn: 'সফল' },
  FAILED: { en: 'Failed', bn: 'ব্যর্থ' },
  EXPIRED: { en: 'Expired', bn: 'মেয়াদ শেষ' },
  REQUIRES_RECONCILIATION: { en: 'Needs reconciliation', bn: 'মিলন প্রয়োজন' },
  UNPAID: { en: 'Unpaid', bn: 'অপরিশোধিত' },
  COD_PENDING: { en: 'COD due', bn: 'ক্যাশ অন ডেলিভারি বাকি' },
  PAID: { en: 'Paid', bn: 'পরিশোধিত' },
  COD_COLLECTED: { en: 'COD collected', bn: 'ক্যাশ সংগ্রহ হয়েছে' },
  PARTIALLY_REFUNDED: { en: 'Partially refunded', bn: 'আংশিক ফেরত' },
  REFUNDED: { en: 'Refunded', bn: 'ফেরত দেওয়া হয়েছে' },
  CREATED: { en: 'Created', bn: 'তৈরি' },
  PICKUP_PENDING: { en: 'Pickup pending', bn: 'পিকআপের অপেক্ষায়' },
  PICKED_UP: { en: 'Picked up', bn: 'পিকআপ হয়েছে' },
  IN_TRANSIT: { en: 'In transit', bn: 'পথে আছে' },
  OUT_FOR_DELIVERY: { en: 'Out for delivery', bn: 'ডেলিভারির পথে' },
  RETURNING: { en: 'Returning', bn: 'ফেরত আসছে' },
  RETURNED_TO_SELLER: { en: 'Returned to seller', bn: 'বিক্রেতার কাছে ফেরত' },
  REQUESTED: { en: 'Requested', bn: 'অনুরোধ করা হয়েছে' },
  APPROVED: { en: 'Approved', bn: 'অনুমোদিত' },
  RECEIVED: { en: 'Received', bn: 'গৃহীত' },
  INSPECTED: { en: 'Inspected', bn: 'পরীক্ষিত' },
  CLOSED: { en: 'Closed', bn: 'সম্পন্ন' },
  REJECTED: { en: 'Rejected', bn: 'প্রত্যাখ্যাত' },
  MANUAL_PENDING: { en: 'Manual payout pending', bn: 'ম্যানুয়াল পেমেন্ট অপেক্ষমাণ' },
  SUBMITTED: { en: 'Submitted', bn: 'জমা দেওয়া হয়েছে' },
  MANUAL_PAID: { en: 'Paid manually', bn: 'ম্যানুয়ালি পরিশোধিত' },
  IN_STOCK: { en: 'In stock', bn: 'স্টকে আছে' },
  LOW_STOCK: { en: 'Low stock', bn: 'স্টক কম' },
  OUT_OF_STOCK: { en: 'Out of stock', bn: 'স্টক নেই' },
};

export function statusLabel(status: string, locale: 'en' | 'bn' = 'en'): string {
  return LABELS[status]?.[locale] ?? status;
}
