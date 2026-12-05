import type { Metadata, Viewport } from 'next';
import { color } from '@novacart/design-tokens';
import '@fontsource-variable/sora';
import '@fontsource-variable/manrope';
import '@fontsource/hind-siliguri/400.css';
import '@fontsource/hind-siliguri/600.css';
import './globals.css';

export const metadata: Metadata = {
  title: {
    default: 'Novacart',
    template: '%s · Novacart',
  },
  description: 'Online store for Bangladesh — cash on delivery and online payment.',
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: color.bg,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <a className="skip-link" href="#main">
          Skip to content
        </a>
        {children}
      </body>
    </html>
  );
}
