import { NextRequest, NextResponse } from 'next/server';
import { fetchTranscriptionForWord } from '@/lib/transcription';

export async function GET(request: NextRequest) {
  const word = request.nextUrl.searchParams.get('word')?.trim() ?? '';

  if (!word || word.length > 160) {
    return NextResponse.json({ error: 'Word is required.' }, { status: 400 });
  }

  const transcription = await fetchTranscriptionForWord(word);

  return NextResponse.json(
    { transcription },
    {
      headers: {
        'Cache-Control': 'public, max-age=86400, s-maxage=2592000',
      },
    },
  );
}
