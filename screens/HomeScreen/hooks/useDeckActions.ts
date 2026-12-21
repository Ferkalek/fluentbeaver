import { useRouter } from 'next/navigation';
import { useApp } from '@/shared/components/AppShell/AppProvider';
import { newId } from '@/lib/ids';
import type { Deck, Word } from '@/lib/types';
import type { ImportMethod } from './useDeckImport';

type CreateDeckParams = {
  deckName: string;
  importMethod: ImportMethod;
  sheetUrl: string;
  vocabularyText: string;
  previewWords: Word[];
  onInvalidTextImport: () => void;
  onCreated?: () => void;
};

export function useDeckActions() {
  const router = useRouter();
  const { setDecks } = useApp();

  function openDeck(deckId: string) {
    router.push(`/decks/${encodeURIComponent(deckId)}`);
  }

  function createDeck({
    deckName,
    importMethod,
    sheetUrl,
    vocabularyText,
    previewWords,
    onInvalidTextImport,
    onCreated,
  }: CreateDeckParams) {
    const name = deckName.trim();

    if (!name) return;

    if (importMethod === 'text' && vocabularyText.trim() && !previewWords.length) {
      onInvalidTextImport();
      return;
    }

    const deck: Deck = {
      id: newId(),
      name,
      createdAt: new Date().toISOString(),
      words: previewWords,
      source: importMethod === 'google' && previewWords.length ? sheetUrl.trim() : undefined,
    };

    setDecks((current) => [deck, ...current]);

    onCreated?.();
    openDeck(deck.id);
  }

  function removeDeck(deckId: string) {
    setDecks((current) => current.filter((deck) => deck.id !== deckId));
  }

  return {
    openDeck,
    createDeck,
    removeDeck,
  };
}
