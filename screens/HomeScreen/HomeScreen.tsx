'use client';

import { useMemo, useState } from 'react';
import { useApp } from '@/shared/components/AppShell/AppProvider';
import { isLearned } from '@/lib/study';

import { useDeckActions } from './hooks/useDeckActions';

import HomeHero from './components/HomeHero/HomeHero';
import LearningStats from './components/LearningStats/LearningStats';
import DeckLibrary from './components/DeckLibrary/DeckLibrary';
import { DeleteDeckModal } from './components/DeleteDeckModal/DeleteDeckModal';

const HomeScreen = () => {
  const { decks, openCreateDeck } = useApp();

  const [query, setQuery] = useState('');
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);

  const { openDeck, removeDeck, renameDeck, reorderDecks } = useDeckActions();
  const pendingDeleteDeck = decks.find((deck) => deck.id === pendingDeleteId) ?? null;

  const filteredDecks = useMemo(
    () => decks.filter((deck) => deck.name.toLowerCase().includes(query.toLowerCase())),
    [decks, query],
  );

  const totalWords = decks.reduce((sum, deck) => sum + deck.words.length, 0);

  const allWords = decks.flatMap((deck) => deck.words);

  const learnedCount = allWords.filter((word) => isLearned(word.level)).length;

  return (
    <>
      <HomeHero onCreateDeck={() => openCreateDeck({ mode: 'new' })} />
      <LearningStats totalWords={totalWords} learnedCount={learnedCount} />
      <DeckLibrary
        decks={filteredDecks}
        query={query}
        onQueryChange={setQuery}
        onOpenDeck={openDeck}
        onRemoveDeck={setPendingDeleteId}
        onRenameDeck={renameDeck}
        onAddWords={(deckId) => openCreateDeck({ deckId })}
        onReorderDecks={reorderDecks}
        onCreateDeck={() => openCreateDeck({ mode: 'new' })}
        totalDeckCount={decks.length}
      />

      {pendingDeleteDeck && (
        <DeleteDeckModal
          deckName={pendingDeleteDeck.name}
          onCancel={() => setPendingDeleteId(null)}
          onConfirm={() => {
            removeDeck(pendingDeleteDeck.id);
            setPendingDeleteId(null);
          }}
        />
      )}
    </>
  );
};

export default HomeScreen;
