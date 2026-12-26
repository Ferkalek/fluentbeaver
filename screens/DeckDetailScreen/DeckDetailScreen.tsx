'use client';

import { useApp } from '@/shared/components/AppShell/AppProvider';
import { useDeckDetail } from './hooks/useDeckDetail';
import { useWordModal } from './hooks/useWordModal';

import { LanguageBar } from '@/shared/components/LanguageBar/LanguageBar';
import { WordModal } from '@/shared/components/WordModal/WordModal';
import WordTable from '@/shared/components/WordTable/WordTable';

import DeckHeader from './components/DeckHeader/DeckHeader';

const DeckDetailScreen = () => {
  const {
    deck,
    ready,
    goBack,
    beginStudySession,
    removeWord,
    reorderWords,
    toggleWordHidden,
    renameDeck,
    updateDeckLanguages,
  } = useDeckDetail();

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

        <LanguageBar
          frontLanguage={deck.frontLanguage}
          backLanguage={deck.backLanguage}
          words={deck.words}
          onSave={updateDeckLanguages}
        />

        <WordTable
          words={deck.words}
          frontLanguage={deck.frontLanguage}
          backLanguage={deck.backLanguage}
          searchable
          sortable
          draggable
          onReorder={reorderWords}
          onEdit={wordModal.openEditWord}
          onDelete={(word) => removeWord(word.id)}
          onToggleHidden={(word) => toggleWordHidden(word.id)}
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
          wordFrontLanguage={wordModal.wordFrontLanguage}
          wordBackLanguage={wordModal.wordBackLanguage}
          languageMismatch={wordModal.languageMismatch}
          onFrontChange={wordModal.changeWordFront}
          onBackChange={wordModal.changeWordBack}
          onDestinationChange={wordModal.changeDestinationDeck}
          onNewDeckNameChange={wordModal.changeNewDeckName}
          onLanguagesChange={wordModal.changeWordLanguages}
          onSave={wordModal.saveWord}
          onClose={wordModal.closeModal}
        />
      )}
    </>
  );
};

export default DeckDetailScreen;
