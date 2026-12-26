import { NextRequest, NextResponse } from 'next/server';
import { fetchSheetCsv } from '@/lib/sheets';
import { DEFAULT_UI_LOCALE, isUiLocale, translate } from '@/lib/i18n';

export async function GET(request: NextRequest) {
  const shareUrl = request.nextUrl.searchParams.get('url');
  const rawLocale = request.nextUrl.searchParams.get('locale');
  const locale = isUiLocale(rawLocale) ? rawLocale : DEFAULT_UI_LOCALE;
  if (!shareUrl) {
    return NextResponse.json({ error: translate(locale, 'import.errorUrlMissing') }, { status: 400 });
  }
  try {
    const csv = await fetchSheetCsv(shareUrl, locale);
    return NextResponse.json({ csv });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : translate(locale, 'import.errorLoad');
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
