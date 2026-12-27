import { useEffect } from 'react';
import { useParams } from 'next/navigation';

import { useApp } from '@/shared/components/AppShell/AppProvider';
import { useLocaleRouter } from '@/shared/navigation';
import {
  applyRating,
  isLearned,
  isWordDue,
  markWordSeen,
  selectStudyQueue,
  setWordHidden,
} from '@/lib/study';

type RatingLevel = 1 | 2 | 3;

export function useStudySession() {
  const { id } = useParams<{ id: string }>();
  const router = useLocaleRouter();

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

    const now = Date.now();

    setDecks((current) =>
      current.map((item) =>
        item.id === deck.id
          ? {
              ...item,
              words: applyRating(item.words, currentWord.id, level, now),
            }
          : item,
      ),
    );

    setStudySession((current) => {
      if (!current || current.deckId !== deck.id) return current;

      const reviewedIds = current.reviewedIds.includes(currentWord.id)
        ? current.reviewedIds
        : [...current.reviewedIds, currentWord.id];
      let nextIndex = current.index + 1;

      if (nextIndex >= current.queue.length) {
        const firstUnreviewed = current.queue.findIndex((wordId) => !reviewedIds.includes(wordId));
        nextIndex = firstUnreviewed === -1 ? current.queue.length : firstUnreviewed;
      }

      return { ...current, index: nextIndex, reviewedIds };
    });

    onRated?.();
  }

  function toggleCurrentWordHidden() {
    if (!deck || !currentWord) return;

    setDecks((current) =>
      current.map((item) =>
        item.id === deck.id
          ? {
              ...item,
              words: setWordHidden(item.words, currentWord.id, !currentWord.hidden),
            }
          : item,
      ),
    );
  }

  function toggleHiddenCards() {
    if (!deck || !session) return;

    const includeHidden = !session.includeHidden;
    const hiddenIds = deck.words
      .filter((word) => word.hidden)
      .map((word) => word.id);

    setStudySession((current) => {
      if (!current || current.deckId !== deck.id) return current;

      if (includeHidden) {
        const queue = [...current.queue];

        hiddenIds.forEach((wordId) => {
          if (!queue.includes(wordId)) queue.push(wordId);
        });

        return { ...current, includeHidden: true, queue };
      }

      const currentWordId = current.queue[current.index];
      const queue = current.queue.filter((wordId) => !hiddenIds.includes(wordId));
      const index =
        currentWordId && !hiddenIds.includes(currentWordId)
          ? queue.indexOf(currentWordId)
          : Math.min(current.index, Math.max(queue.length - 1, 0));

      return {
        ...current,
        includeHidden: false,
        queue,
        index: Math.max(index, 0),
        reviewedIds: current.reviewedIds.filter((wordId) => !hiddenIds.includes(wordId)),
      };
    });
  }

  function toggleLearnedCards() {
    if (!deck || !session) return;

    const includeLearned = !session.includeLearned;
    const now = Date.now();

    setStudySession((current) => {
      if (!current || current.deckId !== deck.id) return current;

      if (includeLearned) {
        const queue = [...current.queue];

        deck.words.forEach((word) => {
          if (isLearned(word.level) && !word.hidden && !queue.includes(word.id)) {
            queue.push(word.id);
          }
        });

        return { ...current, includeLearned: true, queue };
      }

      const removableIds = new Set(
        deck.words
          .filter((word) => isLearned(word.level) && !word.hidden && !isWordDue(word, now))
          .map((word) => word.id),
      );
      const currentWordId = current.queue[current.index];
      const queue = current.queue.filter((wordId) => !removableIds.has(wordId));
      const index =
        currentWordId && !removableIds.has(currentWordId)
          ? queue.indexOf(currentWordId)
          : Math.min(current.index, Math.max(queue.length - 1, 0));

      return {
        ...current,
        includeLearned: false,
        queue,
        index: Math.max(index, 0),
        reviewedIds: current.reviewedIds.filter((wordId) => !removableIds.has(wordId)),
      };
    });
  }

  function toggleAllCards() {
    if (!deck || !session) return;

    const includeAll = !session.includeAll;
    const now = Date.now();

    setStudySession((current) => {
      if (!current || current.deckId !== deck.id) return current;

      if (includeAll) {
        const queue = [...current.queue];

        deck.words.forEach((word) => {
          if (!queue.includes(word.id)) queue.push(word.id);
        });

        return { ...current, includeAll: true, queue };
      }

      const allowed = new Set(selectStudyQueue(deck.words, now));

      if (current.includeHidden) {
        deck.words.forEach((word) => {
          if (word.hidden) allowed.add(word.id);
        });
      }

      if (current.includeLearned) {
        deck.words.forEach((word) => {
          if (!word.hidden && isLearned(word.level)) allowed.add(word.id);
        });
      }

      const currentWordId = current.queue[current.index];
      const queue = current.queue.filter((wordId) => allowed.has(wordId));
      const index =
        currentWordId && allowed.has(currentWordId)
          ? queue.indexOf(currentWordId)
          : Math.min(current.index, Math.max(queue.length - 1, 0));

      return {
        ...current,
        includeAll: false,
        queue,
        index: Math.max(index, 0),
        reviewedIds: current.reviewedIds.filter((wordId) => allowed.has(wordId)),
      };
    });
  }

  function goToAdjacentWord(offset: -1 | 1, onNavigate?: () => void) {
    if (!deck || !session) return;

    const nextIndex = session.index + offset;
    if (nextIndex < 0 || nextIndex >= session.queue.length) return;

    const currentWordId = session.queue[session.index];
    const now = Date.now();

    setDecks((current) =>
      current.map((item) =>
        item.id === deck.id
          ? { ...item, words: markWordSeen(item.words, currentWordId, now) }
          : item,
      ),
    );

    setStudySession((current) =>
      current && current.deckId === deck.id ? { ...current, index: nextIndex } : current,
    );

    onNavigate?.();
  }

  function goToPreviousWord(onNavigate?: () => void) {
    goToAdjacentWord(-1, onNavigate);
  }

  function goToNextWord(onNavigate?: () => void) {
    goToAdjacentWord(1, onNavigate);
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

  return {
    deck,
    session,
    currentWord,
    ready,
    rateWord,
    toggleCurrentWordHidden,
    toggleHiddenCards,
    toggleLearnedCards,
    toggleAllCards,
    goToPreviousWord,
    goToNextWord,
    repeatStudy,
    goToDeck,
  };
}
