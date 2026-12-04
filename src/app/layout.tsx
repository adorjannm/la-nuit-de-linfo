import type { Metadata, Viewport } from 'next';
import localFont from 'next/font/local';
import { SiteFooter } from '@/components/navigation/site-footer';
import { SiteHeader } from '@/components/navigation/site-header';
import { Aura } from '@/features/aura/aura';
import { VisitorStateHydrator } from '@/state/hydration';
import './globals.css';

const museumSerif = localFont({
  src: '../../public/assets/fonts/cormorant-garamond-medium-latin.woff2',
  weight: '500',
  display: 'swap',
  variable: '--font-museum-serif',
  adjustFontFallback: false,
  fallback: [
    'Iowan Old Style', 'Palatino Linotype', 'Palatino', 'Book Antiqua',
    'URW Palladio L', 'P052', 'Georgia', 'Cambria', 'serif',
  ],
});

export const metadata: Metadata = {
  title: { default: 'MUSEUM 2046', template: '%s · MUSEUM 2046' },
  description:
    'A museum of human achievements from 2006 to 2046 that you walk through in 3D: seven rooms, 28 real achievements, and the future your choices leave.',
};

export const viewport: Viewport = {
  themeColor: '#1e1d19',
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="en" className={`${museumSerif.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:bg-ivory focus:px-4 focus:py-2 focus:text-charcoal"
        >
          Skip to content
        </a>
        <VisitorStateHydrator />
        <SiteHeader />
        {children}
        <SiteFooter />
        <Aura />
      </body>
    </html>
  );
}
