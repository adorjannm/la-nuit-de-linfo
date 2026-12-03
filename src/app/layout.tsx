import type { Metadata, Viewport } from 'next';
import { Aura } from '@/features/aura/aura';
import { VisitorStateHydrator } from '@/state/hydration';
import './globals.css';

export const metadata: Metadata = {
  title: { default: 'MUSEUM 2046', template: '%s · MUSEUM 2046' },
  description:
    'A virtual museum of science and society: 2006–2025, 2026 and possible 2046 scenarios.',
};

export const viewport: Viewport = {
  themeColor: '#35483d',
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="flex min-h-full flex-col">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:bg-ivory focus:px-4 focus:py-2"
        >
          Skip to content
        </a>
        <VisitorStateHydrator />
        {children}
        <Aura />
      </body>
    </html>
  );
}
