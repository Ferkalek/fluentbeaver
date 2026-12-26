import { NextRequest, NextResponse } from 'next/server';
import {
  DEFAULT_UI_LOCALE,
  UI_LOCALE_COOKIE,
  detectUiLocale,
  isUiLocale,
  localePath,
  normalizeUiLocale,
  parseAcceptLanguage,
} from '@/lib/i18n';

const COOKIE_MAX_AGE = 60 * 60 * 24 * 365;

function detectRequestLocale(request: NextRequest) {
  const cookieLocale = normalizeUiLocale(request.cookies.get(UI_LOCALE_COOKIE)?.value);
  if (cookieLocale) return cookieLocale;
  return detectUiLocale(parseAcceptLanguage(request.headers.get('accept-language')));
}

export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const firstSegment = pathname.split('/')[1];

  if (isUiLocale(firstSegment)) {
    const response = NextResponse.next();
    if (request.cookies.get(UI_LOCALE_COOKIE)?.value !== firstSegment) {
      response.cookies.set(UI_LOCALE_COOKIE, firstSegment, {
        path: '/',
        maxAge: COOKIE_MAX_AGE,
        sameSite: 'lax',
      });
    }
    return response;
  }

  const locale = detectRequestLocale(request) ?? DEFAULT_UI_LOCALE;
  const target = `${localePath(locale, pathname)}${search}`;
  const url = request.nextUrl.clone();
  url.pathname = localePath(locale, pathname);
  url.search = '';
  return NextResponse.redirect(new URL(target, request.url), 307);
}

export const config = {
  matcher: [
    '/((?!api|_next/static|_next/image|favicon.ico|manifest\\.webmanifest|sw\\.js|icon\\.svg|icon-192\\.png|icon-512\\.png|apple-touch-icon\\.png).*)',
  ],
};
