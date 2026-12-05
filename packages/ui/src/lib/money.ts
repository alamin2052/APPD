export type Locale = 'en' | 'bn';

export interface MoneyOptions {
  /** Fraction digits; BDT prices are whole taka by default. */
  decimals?: number;
  /** Show an "estimate" marker for display-only currencies. */
  estimate?: string;
}

const INTL_LOCALE: Record<Locale, string> = { en: 'en-US', bn: 'bn-BD' };

/**
 * Central money formatter. BDT is the base and charge currency; the symbol is
 * placed per locale (leading in English, trailing in Bangla) and Bangla uses
 * Bengali digits. Never use `$` or a browser-detected locale.
 */
export function formatMoney(amount: number, locale: Locale = 'en', options: MoneyOptions = {}): string {
  const { decimals = 0, estimate } = options;
  const safe = Number.isFinite(amount) ? amount : 0;
  const value = new Intl.NumberFormat(INTL_LOCALE[locale], {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(safe);
  const money = locale === 'bn' ? `${value}৳` : `৳${value}`;
  return estimate ? `${money} (${estimate})` : money;
}

/** Bangla digits for counters and numerals where Intl is not used. */
export function localizeDigits(value: number | string, locale: Locale): string {
  if (locale !== 'bn') return String(value);
  const digits = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
  return String(value).replace(/\d/g, (d) => digits[Number(d)] ?? d);
}
