import { useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useApp } from '@/shared/components/AppShell/AppProvider';
import { setWordHidden } from '@/lib/study';

export function useDeckDetail() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();

  const { decks, setDecks, ready, beginStudy } = useApp();

  const deck = decks.find((item) => item.id === id) ?? null;

  useEffect(() => {
    if (ready && !deck) {
      router.replace('/');
    }
  }, [ready, deck, router]);

  function beginStudySession() {
    if (!deck) return;

    if (beginStudy(deck.id)) {
      router.push(`/decks/${encodeURIComponent(deck.id)}/study`);
    }
  }

  function removeWord(wordId: string) {
    if (!deck) return;

    setDecks((current) =>
      current.map((item) =>
        item.id === deck.id
          ? {
              ...item,
              words: item.words.filter((word) => word.id !== wordId),
            }
          : item,
      ),
    );
  }

  function toggleWordHidden(wordId: string) {
    if (!deck) return;

    setDecks((current) =>
      current.map((item) => {
        if (item.id !== deck.id) return item;

        const word = item.words.find((entry) => entry.id === wordId);
        if (!word) return item;

        return { ...item, words: setWordHidden(item.words, wordId, !word.hidden) };
      }),
    );
  }

  function renameDeck(name: string) {
    if (!deck) return;

    setDecks((current) =>
      current.map((item) => (item.id === deck.id ? { ...item, name } : item)),
    );
  }

  function goBack() {
    router.push('/');
  }

  return {
    deck,
    ready,
    goBack,
    beginStudySession,
    removeWord,
    toggleWordHidden,
    renameDeck,
  };
}
