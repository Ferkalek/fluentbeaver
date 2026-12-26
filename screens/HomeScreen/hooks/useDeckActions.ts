import { reorderDecks as reorderDecksInLibrary } from '@/lib/decks';
import { useApp } from '@/shared/components/AppShell/AppProvider';
import { useLocaleRouter } from '@/shared/navigation';

export function useDeckActions() {
  const router = useLocaleRouter();
  const { setDecks } = useApp();

  function openDeck(deckId: string) {
    router.push(`/decks/${encodeURIComponent(deckId)}`);
  }

  function removeDeck(deckId: string) {
    setDecks((current) => current.filter((deck) => deck.id !== deckId));
  }

  function renameDeck(deckId: string, name: string) {
    setDecks((current) =>
      current.map((deck) => (deck.id === deckId ? { ...deck, name } : deck)),
    );
  }

  function reorderDecks(orderedVisibleDeckIds: string[]) {
    setDecks((current) => reorderDecksInLibrary(current, orderedVisibleDeckIds));
  }

  return {
    openDeck,
    removeDeck,
    renameDeck,
    reorderDecks,
  };
}
