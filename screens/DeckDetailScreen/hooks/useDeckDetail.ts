import { useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useApp } from '@/shared/components/AppShell/AppProvider';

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
    renameDeck,
  };
}
