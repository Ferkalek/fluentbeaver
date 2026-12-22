import { useRouter } from 'next/navigation';
import { useApp } from '@/shared/components/AppShell/AppProvider';

export function useDeckActions() {
  const router = useRouter();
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

  return {
    openDeck,
    removeDeck,
    renameDeck,
  };
}
