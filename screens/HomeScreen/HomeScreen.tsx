'use client';

import { useEffect, useId, useMemo, useState } from 'react';
import { useApp } from '@/shared/components/AppShell/AppProvider';
import { CreateDeckModal } from '@/shared/components/CreateDeckModal/CreateDeckModal';
import { isLearned } from '@/lib/study';

import { useDeckActions } from './hooks/useDeckActions';
import { useDeckImport } from './hooks/useDeckImport';

import HomeHero from './components/HomeHero/HomeHero';
import LearningStats from './components/LearningStats/LearningStats';
import DeckLibrary from './components/DeckLibrary/DeckLibrary';

import styles from './HomeScreen.module.scss';

const HomeScreen = () => {
  const { decks } = useApp();

  const [createOpen, setCreateOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [deckName, setDeckName] = useState('');

  const {
    sheetUrl,
    importMethod,
    vocabularyText,
    textImportError,
    previewWords,
    importError,
    loadingImport,
    changeSheetUrl,
    selectImportMethod,
    changeVocabularyText,
    importSheet,
    importTextList,
    resetImport,
    clearImportError,
    requireTextPreview,
  } = useDeckImport();

  const { openDeck, createDeck, removeDeck } = useDeckActions();

  const modalTitleId = useId();
  const deckNameId = useId();
  const sheetUrlId = useId();
  const vocabularyTextId = useId();
  const vocabularyHelpId = useId();

  useEffect(() => {
    if (!createOpen) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        closeCreateModal();
      }
    };

    window.addEventListener('keydown', onKeyDown);

    return () => window.removeEventListener('keydown', onKeyDown);
  }, [createOpen]);

  const filteredDecks = useMemo(
    () => decks.filter((deck) => deck.name.toLowerCase().includes(query.toLowerCase())),
    [decks, query],
  );

  const totalWords = decks.reduce((sum, deck) => sum + deck.words.length, 0);

  const allWords = decks.flatMap((deck) => deck.words);

  const learnedCount = allWords.filter((word) => isLearned(word.level)).length;

  function closeCreateModal() {
    setCreateOpen(false);
    clearImportError();
  }

  function handleCreateDeck(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    createDeck({
      deckName,
      importMethod,
      sheetUrl,
      vocabularyText,
      previewWords,
      onInvalidTextImport: requireTextPreview,
      onCreated: () => {
        closeCreateModal();
        setDeckName('');
        resetImport();
      },
    });
  }

  return (
    <>
      <HomeHero onCreateDeck={() => setCreateOpen(true)} />

      <LearningStats totalWords={totalWords} learnedCount={learnedCount} />

      <section className={styles.librarySection}>
        <DeckLibrary
          decks={filteredDecks}
          query={query}
          onQueryChange={setQuery}
          onOpenDeck={openDeck}
          onRemoveDeck={removeDeck}
          onCreateDeck={() => setCreateOpen(true)}
          totalDeckCount={decks.length}
        />
      </section>

      {createOpen && (
        <CreateDeckModal
          titleId={modalTitleId}
          deckNameId={deckNameId}
          sheetUrlId={sheetUrlId}
          vocabularyTextId={vocabularyTextId}
          vocabularyHelpId={vocabularyHelpId}
          deckName={deckName}
          sheetUrl={sheetUrl}
          importMethod={importMethod}
          vocabularyText={vocabularyText}
          textImportError={textImportError}
          importError={importError}
          loadingImport={loadingImport}
          previewWords={previewWords}
          onDeckNameChange={setDeckName}
          onSheetUrlChange={changeSheetUrl}
          onSelectImportMethod={selectImportMethod}
          onVocabularyTextChange={changeVocabularyText}
          onImportSheet={importSheet}
          onImportTextList={importTextList}
          onCreateDeck={handleCreateDeck}
          onClose={closeCreateModal}
        />
      )}
    </>
  );
};

export default HomeScreen;
