import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { Gallery } from './gallery';

export const metadata: Metadata = {
  title: 'UI gallery',
  robots: { index: false, follow: false },
};

/**
 * Development-only component gallery. It is excluded from production builds
 * unless UI_GALLERY_EVIDENCE=1 is set for a local, non-deployed build used to
 * capture accessibility/keyboard evidence (npm run build:ui-evidence).
 */
export default function DevUIPage() {
  const allowed =
    process.env.NODE_ENV !== 'production' || process.env.UI_GALLERY_EVIDENCE === '1';
  if (!allowed) {
    notFound();
  }
  return <Gallery />;
}
