import { useEffect, useId, useState } from 'react';
import type { FormEvent } from 'react';

import { useApp } from '@/shared/components/AppShell/AppProvider';
import { newId } from '@/lib/ids';
import type { Deck, Word } from '@/lib/types';

type Modal = 'word' | 'edit-word' | null;

type WordErrors = {
  front?: string;
  back?: string;
};

type UseWordModalParams = {
  deck: Deck | null;
};

export function useWordModal({ deck }: UseWordModalParams) {
  const { setDecks } = useApp();

  const [modal, setModal] = useState<Modal>(null);
  const [wordFront, setWordFront] = useState('');
  const [wordBack, setWordBack] = useState('');
  const [editingWordId, setEditingWordId] = useState<string | null>(null);
  const [wordErrors, setWordErrors] = useState<WordErrors>({});

  const modalTitleId = useId();
  const wordFrontId = useId();
  const wordFrontErrorId = useId();
  const wordBackId = useId();
  const wordBackErrorId = useId();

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

  function saveWord(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const front = wordFront.trim();
    const back = wordBack.trim();

    const errors = {
      front: front ? undefined : 'Введіть іноземне слово або фразу.',
      back: back ? undefined : 'Введіть переклад.',
    };

    setWordErrors(errors);

    if (!front || !back) return;
    if (!deck) return;

    if (modal === 'edit-word' && editingWordId) {
      setDecks((current) =>
        current.map((item) =>
          item.id === deck.id
            ? {
                ...item,
                words: item.words.map((word) =>
                  word.id === editingWordId ? { ...word, front, back } : word,
                ),
              }
            : item,
        ),
      );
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
    closeModal();
  }

  return {
    modal,

    wordFront,
    wordBack,
    wordErrors,

    modalTitleId,
    wordFrontId,
    wordFrontErrorId,
    wordBackId,
    wordBackErrorId,

    openAddWord,
    openEditWord,
    changeWordFront,
    changeWordBack,
    saveWord,
    closeModal,
  };
}
