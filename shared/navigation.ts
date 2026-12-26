'use client';

import { useCallback } from 'react';
import { usePathname, useParams, useRouter } from 'next/navigation';
import {
  DEFAULT_UI_LOCALE,
  UI_LOCALE_COOKIE,
  isUiLocale,
  localePath,
  stripLocaleFromPath,
  type UiLocale,
} from '@/lib/i18n';

export function useLocaleRouter() {
  const router = useRouter();
  const pathname = usePathname();
  const params = useParams<{ locale?: string | string[] }>();
  const rawLocale = Array.isArray(params.locale) ? params.locale[0] : params.locale;
  const locale: UiLocale = isUiLocale(rawLocale) ? rawLocale : DEFAULT_UI_LOCALE;

  const push = useCallback(
    (path: string) => {
      router.push(localePath(locale, path));
    },
    [locale, router],
  );

  const replace = useCallback(
    (path: string) => {
      router.replace(localePath(locale, path));
    },
    [locale, router],
  );

  const switchLocale = useCallback(
    (next: UiLocale) => {
      document.cookie = `${UI_LOCALE_COOKIE}=${next}; path=/; max-age=${60 * 60 * 24 * 365}; samesite=lax`;
      const rest = stripLocaleFromPath(pathname);
      router.push(localePath(next, rest));
    },
    [pathname, router],
  );

  const prefetch = useCallback(
    (path: string) => {
      router.prefetch(localePath(locale, path));
    },
    [locale, router],
  );

  return {
    locale,
    pathname: stripLocaleFromPath(pathname),
    push,
    replace,
    switchLocale,
    prefetch,
  };
}
