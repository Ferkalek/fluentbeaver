import type { Metadata, Viewport } from 'next';
import { AppProvider } from '@/shared/components/AppShell/AppProvider';
import { AppShell } from '@/shared/components/AppShell/AppShell';
import '../styles/globals.scss';

export const metadata: Metadata = {
  title: 'FluentBeaver — ваша мовна колекція',
  description: 'Вивчайте іноземні слова та фрази зі своїх списків, навіть без інтернету.',
  applicationName: 'FluentBeaver',
  manifest: '/manifest.webmanifest',
  appleWebApp: { capable: true, statusBarStyle: 'default', title: 'FluentBeaver' },
  icons: {
    icon: [
      { url: '/icon.svg', type: 'image/svg+xml' },
      { url: '/icon-192.png', sizes: '192x192', type: 'image/png' },
      { url: '/icon-512.png', sizes: '512x512', type: 'image/png' },
    ],
    apple: '/apple-touch-icon.png',
  },
};

export const viewport: Viewport = {
  themeColor: '#f6faf6',
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang='uk'>
      <body>
        <AppProvider>
          <AppShell>{children}</AppShell>
        </AppProvider>
      </body>
    </html>
  );
}
