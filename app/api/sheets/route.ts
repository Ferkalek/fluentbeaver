import { NextRequest, NextResponse } from 'next/server';
import { fetchSheetCsv } from '@/lib/sheets';

export async function GET(request: NextRequest) {
  const shareUrl = request.nextUrl.searchParams.get('url');
  if (!shareUrl) return NextResponse.json({ error: 'Додайте посилання на таблицю.' }, { status: 400 });
  try {
    const csv = await fetchSheetCsv(shareUrl);
    return NextResponse.json({ csv });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Не вдалося завантажити таблицю.';
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
