import type { Metadata, Viewport } from 'next';
import localFont from 'next/font/local';
import { SiteFooter } from '@/components/navigation/site-footer';
import { SiteHeader } from '@/components/navigation/site-header';
import { Aura } from '@/features/aura/aura';
import { VisitorStateHydrator } from '@/state/hydration';
import './globals.css';

// Self-hosted, SIL OFL 1.1 (registered in src/content/assets.ts). Latin subset only; the
// fallback stacks in globals.css cover any other glyph.
const brygada = localFont({
  src: [
    { path: '../../public/assets/fonts/brygada-1918-latin-wght-normal.woff2', weight: '400 700', style: 'normal' },
    { path: '../../public/assets/fonts/brygada-1918-latin-wght-italic.woff2', weight: '400 700', style: 'italic' },
  ],
  variable: '--font-brygada',
  display: 'swap',
  adjustFontFallback: 'Times New Roman',
});

const archivo = localFont({
  src: '../../public/assets/fonts/archivo-latin-wdth-wght-normal.woff2',
  weight: '100 900',
  variable: '--font-archivo',
  display: 'swap',
  declarations: [{ prop: 'font-stretch', value: '62% 125%' }],
});

export const metadata: Metadata = {
  title: { default: 'MUSEUM 2046', template: '%s · MUSEUM 2046' },
  description:
    'A virtual museum of science and society: 2006–2025, 2026 and possible 2046 scenarios.',
};

export const viewport: Viewport = {
  themeColor: '#1e1d19',
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="en" className={`h-full antialiased ${brygada.variable} ${archivo.variable}`}>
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
