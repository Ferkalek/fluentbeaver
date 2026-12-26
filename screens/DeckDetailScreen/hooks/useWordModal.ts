import { useEffect, useId, useMemo, useState } from 'react';
import type { FormEvent } from 'react';

import { useApp } from '@/shared/components/AppShell/AppProvider';
import { useI18n } from '@/shared/i18n';
import { NEW_DECK_DESTINATION } from '@/lib/constants';
import {
  fillMissingDeckLanguages,
  moveWordToDeck,
  moveWordToNewDeck,
} from '@/lib/decks';
import { newId } from '@/lib/ids';
import { detectLanguagePair, normalizeDetectedLanguage } from '@/lib/language-detection';
import { languagePairsDiffer, resolveWordLanguage } from '@/lib/languages';
import type { Deck, Word } from '@/lib/types';

type Modal = 'word' | 'edit-word' | null;

type WordErrors = {
  front?: string;
  back?: string;
  newDeckName?: string;
};

type UseWordModalParams = {
  deck: Deck | null;
};

export function useWordModal({ deck }: UseWordModalParams) {
  const { decks, setDecks, languageSettings } = useApp();
  const { t } = useI18n();

  const [modal, setModal] = useState<Modal>(null);
  const [wordFront, setWordFront] = useState('');
  const [wordBack, setWordBack] = useState('');
  const [editingWordId, setEditingWordId] = useState<string | null>(null);
  const [destinationDeckId, setDestinationDeckId] = useState('');
  const [newDeckName, setNewDeckName] = useState('');
  const [wordErrors, setWordErrors] = useState<WordErrors>({});
  const [wordFrontLanguage, setWordFrontLanguage] = useState<string | null | undefined>(undefined);
  const [wordBackLanguage, setWordBackLanguage] = useState<string | null | undefined>(undefined);

  const modalTitleId = useId();
  const wordFrontId = useId();
  const wordFrontErrorId = useId();
  const wordBackId = useId();
  const wordBackErrorId = useId();
  const wordDeckId = useId();
  const newDeckNameId = useId();
  const newDeckNameErrorId = useId();

  const targetDeck = useMemo(() => {
    if (modal !== 'edit-word') return deck;
    if (destinationDeckId === NEW_DECK_DESTINATION) return null;
    return decks.find((item) => item.id === (destinationDeckId || deck?.id)) ?? null;
  }, [deck, decks, destinationDeckId, modal]);

  const effectiveFrontLanguage = resolveWordLanguage(
    wordFrontLanguage,
    targetDeck?.frontLanguage,
  );
  const effectiveBackLanguage = resolveWordLanguage(
    wordBackLanguage,
    targetDeck?.backLanguage,
  );

  const languageMismatch = useMemo(() => {
    if (!wordFront.trim() || !wordBack.trim()) return null;

    const preferred = [
      effectiveFrontLanguage,
      effectiveBackLanguage,
      targetDeck?.frontLanguage,
      targetDeck?.backLanguage,
    ].filter((code): code is string => Boolean(code));
    const detected = detectLanguagePair([wordFront], [wordBack], preferred);
    const differs = languagePairsDiffer(
      { front: effectiveFrontLanguage, back: effectiveBackLanguage },
      {
        front: normalizeDetectedLanguage(detected.front),
        back: normalizeDetectedLanguage(detected.back),
      },
    );
    return differs ? t('wordModal.langMismatch') : null;
  }, [
    t,
    targetDeck,
    wordBack,
    wordFront,
    effectiveFrontLanguage,
    effectiveBackLanguage,
  ]);

  function closeModal() {
    setModal(null);
    setEditingWordId(null);
    setWordErrors({});
  }

  useEffect(() => {
    if (!modal) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        closeModal();
      }
    };

    window.addEventListener('keydown', onKeyDown);

    return () => window.removeEventListener('keydown', onKeyDown);
  }, [modal]);

  function openAddWord() {
    setEditingWordId(null);
    setWordErrors({});
    setWordFront('');
    setWordBack('');
    setWordFrontLanguage(undefined);
    setWordBackLanguage(undefined);
    setModal('word');
  }

  function openEditWord(word: Word) {
    setEditingWordId(word.id);
    setWordErrors({});
    setWordFront(word.front);
    setWordBack(word.back);
    setWordFrontLanguage(word.frontLanguage);
    setWordBackLanguage(word.backLanguage);
    setDestinationDeckId(deck?.id ?? '');
    setNewDeckName('');
    setModal('edit-word');
  }

  function changeWordFront(value: string) {
    setWordFront(value);

    if (value.trim()) {
      setWordErrors((current) => ({ ...current, front: undefined }));
    }
  }

  function changeWordBack(value: string) {
    setWordBack(value);

    if (value.trim()) {
      setWordErrors((current) => ({ ...current, back: undefined }));
    }
  }

  function changeDestinationDeck(value: string) {
    setDestinationDeckId(value);
    setWordErrors((current) => ({ ...current, newDeckName: undefined }));
  }

  function changeNewDeckName(value: string) {
    setNewDeckName(value);

    if (value.trim()) {
      setWordErrors((current) => ({ ...current, newDeckName: undefined }));
    }
  }

  function changeWordLanguages(
    frontLanguage: string | null,
    backLanguage: string | null,
  ) {
    setWordFrontLanguage(frontLanguage);
    setWordBackLanguage(backLanguage);
  }

  function saveWord(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const front = wordFront.trim();
    const back = wordBack.trim();
    const creatingNewDeck =
      modal === 'edit-word' && destinationDeckId === NEW_DECK_DESTINATION;
    const newName = newDeckName.trim();

    const errors = {
      front: front ? undefined : t('wordModal.errorFront'),
      back: back ? undefined : t('wordModal.errorBack'),
      newDeckName:
        creatingNewDeck && !newName ? t('wordModal.errorNewDeck') : undefined,
    };

    setWordErrors(errors);

    if (!front || !back || errors.newDeckName) return;
    if (!deck) return;

    const preferredLanguages = languageSettings.enabledLanguages;
    const languageUpdates: Pick<Word, 'frontLanguage' | 'backLanguage'> = {};
    if (wordFrontLanguage !== undefined) languageUpdates.frontLanguage = wordFrontLanguage;
    if (wordBackLanguage !== undefined) languageUpdates.backLanguage = wordBackLanguage;
    const wordUpdates = { front, back, ...languageUpdates };

    if (modal === 'edit-word' && editingWordId) {
      if (creatingNewDeck) {
        const newDeck = {
          id: newId(),
          name: newName,
          createdAt: new Date().toISOString(),
        };

        setDecks((current) => {
          const result = moveWordToNewDeck(current, deck.id, editingWordId, wordUpdates, newDeck);
          return [
            fillMissingDeckLanguages(result[0], preferredLanguages),
            ...result.slice(1),
          ];
        });
      } else {
        const targetDeckId = destinationDeckId || deck.id;
        setDecks((current) =>
          moveWordToDeck(
            current,
            deck.id,
            targetDeckId,
            editingWordId,
            wordUpdates,
          ).map((item) =>
            item.id === targetDeckId
              ? fillMissingDeckLanguages(item, preferredLanguages)
              : item,
          ),
        );
      }
    } else {
      setDecks((current) =>
        current.map((item) =>
          item.id === deck.id
            ? fillMissingDeckLanguages(
                {
                  ...item,
                  words: [
                    ...item.words,
                    {
                      id: newId(),
                      ...wordUpdates,
                      level: null,
                      lastSeen: null,
                    },
                  ],
                },
                preferredLanguages,
              )
            : item,
        ),
      );
    }

    setWordFront('');
    setWordBack('');
    setNewDeckName('');
    closeModal();
  }

  return {
    modal,

    wordFront,
    wordBack,
    destinationDeckId,
    newDeckName,
    wordErrors,
    decks,
    wordFrontLanguage: effectiveFrontLanguage,
    wordBackLanguage: effectiveBackLanguage,
    languageMismatch,

    modalTitleId,
    wordFrontId,
    wordFrontErrorId,
    wordBackId,
    wordBackErrorId,
    wordDeckId,
    newDeckNameId,
    newDeckNameErrorId,

    openAddWord,
    openEditWord,
    changeWordFront,
    changeWordBack,
    changeDestinationDeck,
    changeNewDeckName,
    changeWordLanguages,
    saveWord,
    closeModal,
  };
}
