import { FETCH_TIMEOUT_MS, SHEET_HOSTS } from './constants';
import { DEFAULT_UI_LOCALE, translate, type UiLocale } from './i18n';

export function parseSheetUrl(input: string, locale: UiLocale = DEFAULT_UI_LOCALE) {
  let url: URL;
  try {
    url = new URL(input);
  } catch {
    throw new Error(translate(locale, 'sheets.errorMalformed'));
  }
  if (!SHEET_HOSTS.includes(url.hostname)) {
    throw new Error(translate(locale, 'sheets.errorHost'));
  }
  const id = url.pathname.match(/\/spreadsheets\/d\/([a-zA-Z0-9-_]+)/)?.[1];
  if (!id) throw new Error(translate(locale, 'sheets.errorId'));
  const gid = url.searchParams.get('gid') ?? url.hash.match(/gid=(\d+)/)?.[1] ?? '0';
  return `https://docs.google.com/spreadsheets/d/${id}/export?format=csv&gid=${encodeURIComponent(gid)}`;
}

export async function fetchSheetCsv(shareUrl: string, locale: UiLocale = DEFAULT_UI_LOCALE) {
  const exportUrl = parseSheetUrl(shareUrl, locale);
  const response = await fetch(exportUrl, { cache: 'no-store', signal: AbortSignal.timeout(FETCH_TIMEOUT_MS) });
  if (!response.ok) throw new Error(translate(locale, 'sheets.errorAccess'));
  const csv = await response.text();
  if (csv.includes('<!DOCTYPE html') || csv.includes('<html')) {
    throw new Error(translate(locale, 'sheets.errorPrivate'));
  }
  return csv;
}
