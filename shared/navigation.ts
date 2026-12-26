'use client';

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

  function push(path: string) {
    router.push(localePath(locale, path));
  }

  function replace(path: string) {
    router.replace(localePath(locale, path));
  }

  function switchLocale(next: UiLocale) {
    document.cookie = `${UI_LOCALE_COOKIE}=${next}; path=/; max-age=${60 * 60 * 24 * 365}; samesite=lax`;
    const rest = stripLocaleFromPath(pathname);
    router.push(localePath(next, rest));
  }

  return {
    locale,
    pathname: stripLocaleFromPath(pathname),
    push,
    replace,
    switchLocale,
  };
}
