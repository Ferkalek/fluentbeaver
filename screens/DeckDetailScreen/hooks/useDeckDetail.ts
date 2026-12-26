import { useEffect } from 'react';
import { useParams } from 'next/navigation';
import { useApp } from '@/shared/components/AppShell/AppProvider';
import {
  removeWordFromDeck,
  reorderDeckWords,
  updateDeckLanguages as updateDeckLanguagesInDecks,
} from '@/lib/decks';
import { setWordHidden } from '@/lib/study';
import { setWordStatus, type WordStatus } from '@/lib/word-table';
import { useLocaleRouter } from '@/shared/navigation';

export function useDeckDetail() {
  const { id } = useParams<{ id: string }>();
  const router = useLocaleRouter();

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

    setDecks((current) => removeWordFromDeck(current, deck.id, wordId));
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

  function updateWordStatus(wordId: string, status: WordStatus) {
    if (!deck) return;

    const now = Date.now();
    setDecks((current) =>
      current.map((item) =>
        item.id === deck.id
          ? { ...item, words: setWordStatus(item.words, wordId, status, now) }
          : item,
      ),
    );
  }

  function reorderWords(wordIds: string[]) {
    if (!deck) return;

    setDecks((current) => reorderDeckWords(current, deck.id, wordIds));
  }

  function renameDeck(name: string) {
    if (!deck) return;

    setDecks((current) =>
      current.map((item) => (item.id === deck.id ? { ...item, name } : item)),
    );
  }

  function updateDeckLanguages(frontLanguage: string | null, backLanguage: string | null) {
    if (!deck) return;

    setDecks((current) => updateDeckLanguagesInDecks(current, deck.id, frontLanguage, backLanguage));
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
    updateWordStatus,
    reorderWords,
    toggleWordHidden,
    renameDeck,
    updateDeckLanguages,
  };
}
