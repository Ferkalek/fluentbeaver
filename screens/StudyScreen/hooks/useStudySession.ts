import { useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';

import { useApp } from '@/shared/components/AppShell/AppProvider';
import { applyRating } from '@/lib/study';

type RatingLevel = 1 | 2 | 3;

export function useStudySession() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();

  const { decks, setDecks, ready, studySession, setStudySession, beginStudy } = useApp();

  const deck = decks.find((item) => item.id === id) ?? null;
  const session = studySession?.deckId === id ? studySession : null;

  useEffect(() => {
    if (!ready) return;

    if (!deck) {
      router.replace('/');
      return;
    }

    if (!deck.words.length) {
      router.replace(`/decks/${encodeURIComponent(deck.id)}`);
      return;
    }

    if (!session) {
      router.replace(`/decks/${encodeURIComponent(deck.id)}`);
    }
  }, [ready, deck, session, beginStudy, router]);

  const currentWord =
    deck && session
      ? (deck.words.find((word) => word.id === session.queue[session.index]) ?? null)
      : null;

  function rateWord(level: RatingLevel, onRated?: () => void) {
    if (!deck || !session || !currentWord) return;

    const nextIndex = session.index + 1;
    const now = Date.now();

    setDecks((current) =>
      current.map((item) =>
        item.id === deck.id
          ? {
              ...item,
              words: applyRating(item.words, currentWord.id, session.queue[nextIndex], level, now),
            }
          : item,
      ),
    );

    setStudySession((current) =>
      current && current.deckId === deck.id ? { ...current, index: nextIndex } : current,
    );

    onRated?.();
  }

  function repeatStudy(onRestart?: () => void) {
    if (!deck) return;

    if (beginStudy(deck.id)) {
      onRestart?.();
    }
  }

  function goToDeck() {
    if (!deck) return;

    router.push(`/decks/${encodeURIComponent(deck.id)}`);
  }

  function goToLibrary() {
    router.push('/');
  }

  return {
    deck,
    session,
    currentWord,
    ready,
    rateWord,
    repeatStudy,
    goToDeck,
    goToLibrary,
  };
}
