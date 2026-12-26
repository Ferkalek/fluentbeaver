import type { Metadata, Viewport } from 'next';
import { notFound } from 'next/navigation';
import { AppProvider } from '@/shared/components/AppShell/AppProvider';
import { AppShell } from '@/shared/components/AppShell/AppShell';
import {
  DEFAULT_UI_LOCALE,
  MESSAGES,
  UI_LOCALES,
  isUiLocale,
  type UiLocale,
} from '@/lib/i18n';
import '../../styles/globals.scss';

type LocaleParams = { params: Promise<{ locale: string }> };

export function generateStaticParams() {
  return UI_LOCALES.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: LocaleParams): Promise<Metadata> {
  const { locale: rawLocale } = await params;
  const locale: UiLocale = isUiLocale(rawLocale) ? rawLocale : DEFAULT_UI_LOCALE;
  const messages = MESSAGES[locale];

  return {
    title: messages['meta.title'],
    description: messages['meta.description'],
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
    alternates: {
      languages: {
        uk: '/uk',
        en: '/en',
        pl: '/pl',
      },
    },
  };
}

export const viewport: Viewport = {
  themeColor: '#f6faf6',
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
};

export default async function RootLayout({
  children,
  params,
}: Readonly<{ children: React.ReactNode } & LocaleParams>) {
  const { locale: rawLocale } = await params;
  if (!isUiLocale(rawLocale)) notFound();
  const locale = rawLocale;

  return (
    <html lang={locale}>
      <body>
        <AppProvider locale={locale}>
          <AppShell>{children}</AppShell>
        </AppProvider>
      </body>
    </html>
  );
}
