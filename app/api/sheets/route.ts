import { NextRequest, NextResponse } from 'next/server';

function parseSheetUrl(input: string) {
  let url: URL;
  try { url = new URL(input); } catch { throw new Error('Введіть коректне посилання на Google Таблицю.'); }
  if (!['docs.google.com', 'drive.google.com'].includes(url.hostname)) throw new Error('Підтримуються лише посилання Google Таблиць.');
  const id = url.pathname.match(/\/spreadsheets\/d\/([a-zA-Z0-9-_]+)/)?.[1];
  if (!id) throw new Error('Не вдалося знайти ідентифікатор таблиці в посиланні.');
  const gid = url.searchParams.get('gid') ?? url.hash.match(/gid=(\d+)/)?.[1] ?? '0';
  return `https://docs.google.com/spreadsheets/d/${id}/export?format=csv&gid=${encodeURIComponent(gid)}`;
}

export async function GET(request: NextRequest) {
  const shareUrl = request.nextUrl.searchParams.get('url');
  if (!shareUrl) return NextResponse.json({ error: 'Додайте посилання на таблицю.' }, { status: 400 });
  try {
    const exportUrl = parseSheetUrl(shareUrl);
    const response = await fetch(exportUrl, { cache: 'no-store', signal: AbortSignal.timeout(12000) });
    if (!response.ok) throw new Error('Google не надав доступ до таблиці. Перевірте, чи відкрито перегляд за посиланням.');
    const csv = await response.text();
    if (csv.includes('<!DOCTYPE html') || csv.includes('<html')) throw new Error('Таблиця приватна або посилання не працює. Відкрийте доступ «Усі, хто має посилання — читач».');
    return NextResponse.json({ csv });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Не вдалося завантажити таблицю.';
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
