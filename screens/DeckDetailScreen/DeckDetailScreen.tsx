'use client';

import { useApp } from '@/shared/components/AppShell/AppProvider';
import { useDeckDetail } from './hooks/useDeckDetail';
import { useWordModal } from './hooks/useWordModal';

import { WordModal } from '@/shared/components/WordModal/WordModal';

import DeckHeader from './components/DeckHeader/DeckHeader';
import WordList from './components/WordList/WordList';

const DeckDetailScreen = () => {
  const { deck, ready, goBack, beginStudySession, removeWord, toggleWordHidden, renameDeck } =
    useDeckDetail();

  const { openCreateDeck } = useApp();
  const wordModal = useWordModal({ deck });

  if (!ready || !deck) return null;

  return (
    <>
      <section>
        <DeckHeader
          deckName={deck.name}
          wordCount={deck.words.length}
          canBeginStudy={deck.words.some((word) => !word.hidden)}
          onBack={goBack}
          onAddWord={() => openCreateDeck({ deckId: deck.id })}
          onBeginStudy={beginStudySession}
          onRename={renameDeck}
        />

        <WordList
          words={deck.words}
          onEdit={wordModal.openEditWord}
          onDelete={removeWord}
          onToggleHidden={toggleWordHidden}
          onAddWord={() => openCreateDeck({ deckId: deck.id })}
        />
      </section>

      {wordModal.modal && (
        <WordModal
          titleId={wordModal.modalTitleId}
          wordFrontId={wordModal.wordFrontId}
          wordFrontErrorId={wordModal.wordFrontErrorId}
          wordBackId={wordModal.wordBackId}
          wordBackErrorId={wordModal.wordBackErrorId}
          wordDeckId={wordModal.wordDeckId}
          newDeckNameId={wordModal.newDeckNameId}
          newDeckNameErrorId={wordModal.newDeckNameErrorId}
          editing={wordModal.modal === 'edit-word'}
          wordFront={wordModal.wordFront}
          wordBack={wordModal.wordBack}
          wordErrors={wordModal.wordErrors}
          decks={wordModal.decks}
          destinationDeckId={wordModal.destinationDeckId}
          newDeckName={wordModal.newDeckName}
          onFrontChange={wordModal.changeWordFront}
          onBackChange={wordModal.changeWordBack}
          onDestinationChange={wordModal.changeDestinationDeck}
          onNewDeckNameChange={wordModal.changeNewDeckName}
          onSave={wordModal.saveWord}
          onClose={wordModal.closeModal}
        />
      )}
    </>
  );
};

export default DeckDetailScreen;
