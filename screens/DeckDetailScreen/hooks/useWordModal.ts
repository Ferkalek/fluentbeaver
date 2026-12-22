import { useEffect, useId, useState } from 'react';
import type { FormEvent } from 'react';

import { useApp } from '@/shared/components/AppShell/AppProvider';
import { NEW_DECK_DESTINATION } from '@/lib/constants';
import { moveWordToDeck, moveWordToNewDeck } from '@/lib/decks';
import { newId } from '@/lib/ids';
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
  const { decks, setDecks } = useApp();

  const [modal, setModal] = useState<Modal>(null);
  const [wordFront, setWordFront] = useState('');
  const [wordBack, setWordBack] = useState('');
  const [editingWordId, setEditingWordId] = useState<string | null>(null);
  const [destinationDeckId, setDestinationDeckId] = useState('');
  const [newDeckName, setNewDeckName] = useState('');
  const [wordErrors, setWordErrors] = useState<WordErrors>({});

  const modalTitleId = useId();
  const wordFrontId = useId();
  const wordFrontErrorId = useId();
  const wordBackId = useId();
  const wordBackErrorId = useId();
  const wordDeckId = useId();
  const newDeckNameId = useId();
  const newDeckNameErrorId = useId();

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
    setModal('word');
  }

  function openEditWord(word: Word) {
    setEditingWordId(word.id);
    setWordErrors({});
    setWordFront(word.front);
    setWordBack(word.back);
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

  function saveWord(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const front = wordFront.trim();
    const back = wordBack.trim();
    const creatingNewDeck =
      modal === 'edit-word' && destinationDeckId === NEW_DECK_DESTINATION;
    const newName = newDeckName.trim();

    const errors = {
      front: front ? undefined : 'Введіть іноземне слово або фразу.',
      back: back ? undefined : 'Введіть переклад.',
      newDeckName:
        creatingNewDeck && !newName ? 'Введіть назву нової колоди.' : undefined,
    };

    setWordErrors(errors);

    if (!front || !back || errors.newDeckName) return;
    if (!deck) return;

    if (modal === 'edit-word' && editingWordId) {
      if (creatingNewDeck) {
        const newDeck = {
          id: newId(),
          name: newName,
          createdAt: new Date().toISOString(),
        };

        setDecks((current) =>
          moveWordToNewDeck(current, deck.id, editingWordId, { front, back }, newDeck),
        );
      } else {
        setDecks((current) =>
          moveWordToDeck(
            current,
            deck.id,
            destinationDeckId || deck.id,
            editingWordId,
            { front, back },
          ),
        );
      }
    } else {
      setDecks((current) =>
        current.map((item) =>
          item.id === deck.id
            ? {
                ...item,
                words: [
                  ...item.words,
                  {
                    id: newId(),
                    front,
                    back,
                    level: null,
                    lastSeen: null,
                  },
                ],
              }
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
    saveWord,
    closeModal,
  };
}
