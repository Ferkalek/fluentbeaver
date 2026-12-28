import { useEffect } from 'react';
import { useParams } from 'next/navigation';

import { useApp, type StudySession } from '@/shared/components/AppShell/AppProvider';
import { useLocaleRouter } from '@/shared/navigation';
import {
  applyRating,
  EMPTY_STUDY_SESSION_STATS,
  isLearned,
  markWordSeen,
  recordStudyRating,
  selectStudyQueue,
  setWordHidden,
  shuffleIdsDifferently,
  type StudyFilter,
  type StudyMode,
  type StudyRating,
  type StudySelection,
} from '@/lib/study';

function selectionOf(session: StudySession): StudySelection {
  return { filters: session.filters };
}

function reconcileSession(
  session: StudySession,
  queue: string[],
  selection: StudySelection,
  mode: StudyMode,
  preserveReviewedIds = false,
  resetIfMissing = false,
): StudySession {
  const currentWordId = session.queue[session.index];
  const foundIndex = currentWordId ? queue.indexOf(currentWordId) : -1;
  const index =
    foundIndex >= 0
      ? foundIndex
      : resetIfMissing
        ? 0
        : Math.min(session.index, Math.max(queue.length - 1, 0));
  const allowedIds = new Set(queue);

  return {
    ...session,
    queue,
    index: Math.max(index, 0),
    reviewedIds: preserveReviewedIds
      ? session.reviewedIds
      : session.reviewedIds.filter((wordId) => allowedIds.has(wordId)),
    filters: selection.filters,
    mode,
  };
}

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

  function applySelection(selection: StudySelection, words = deck?.words) {
    if (!deck || !session || !words) return;

    const queue = selectStudyQueue(words, Date.now(), selection);
    setStudySession((current) => {
      if (!current || current.deckId !== deck.id) return current;
      return reconcileSession(current, queue, selection, session.mode);
    });
  }

  function setFilters(filters: StudyFilter[]) {
    applySelection({ filters });
  }

  function shuffleQueue() {
    if (!deck || !session || session.queue.length - session.index < 2) return;

    const prefix = session.queue.slice(0, session.index);
    const shuffledTail = shuffleIdsDifferently(session.queue.slice(session.index));
    const queue = [...prefix, ...shuffledTail];

    setStudySession((current) => {
      if (!current || current.deckId !== deck.id) return current;
      return { ...current, queue };
    });
  }

  function setMode(mode: StudyMode) {
    if (!deck || !session || session.mode === mode) return;

    const selection = selectionOf(session);
    const queue = selectStudyQueue(deck.words, Date.now(), selection);

    setStudySession((current) => {
      if (!current || current.deckId !== deck.id) return current;
      return reconcileSession(current, queue, selection, mode, true, true);
    });
  }

  function rateWord(level: StudyRating, onRated?: () => void) {
    if (!deck || !session || !currentWord) return;

    const now = Date.now();
    const currentWordId = currentWord.id;
    const wasLearned = isLearned(currentWord.level);

    setDecks((current) =>
      current.map((item) =>
        item.id === deck.id
          ? {
              ...item,
              words: applyRating(item.words, currentWordId, level, now),
            }
          : item,
      ),
    );

    setStudySession((current) => {
      if (!current || current.deckId !== deck.id) return current;

      const reviewedIds = current.reviewedIds.includes(currentWordId)
        ? current.reviewedIds
        : [...current.reviewedIds, currentWordId];
      let nextIndex = current.index + 1;

      if (nextIndex >= current.queue.length) {
        const firstUnreviewed = current.queue.findIndex((wordId) => !reviewedIds.includes(wordId));
        nextIndex = firstUnreviewed === -1 ? current.queue.length : firstUnreviewed;
      }

      return {
        ...current,
        index: nextIndex,
        reviewedIds,
        stats: recordStudyRating(current.stats ?? EMPTY_STUDY_SESSION_STATS, level, wasLearned),
      };
    });

    onRated?.();
  }

  function toggleCurrentWordHidden() {
    if (!deck || !session || !currentWord) return;

    const nextWords = setWordHidden(deck.words, currentWord.id, !currentWord.hidden);
    setDecks((current) =>
      current.map((item) => (item.id === deck.id ? { ...item, words: nextWords } : item)),
    );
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

  function timeOutCurrentWord(onTimeout?: () => void) {
    if (!deck || !session) return;

    setStudySession((current) => {
      if (!current || current.deckId !== deck.id) return current;
      return { ...current, index: Math.min(current.index + 1, current.queue.length) };
    });

    onTimeout?.();
  }

  function goToPreviousWord(onNavigate?: () => void) {
    goToAdjacentWord(-1, onNavigate);
  }

  function goToNextWord(onNavigate?: () => void) {
    goToAdjacentWord(1, onNavigate);
  }

  function repeatStudy(onRestart?: () => void) {
    if (!deck || !session) return;

    if (beginStudy(deck.id, selectionOf(session), session.mode)) {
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
    setFilters,
    shuffleQueue,
    setMode,
    timeOutCurrentWord,
    toggleCurrentWordHidden,
    goToPreviousWord,
    goToNextWord,
    repeatStudy,
    goToDeck,
  };
}
