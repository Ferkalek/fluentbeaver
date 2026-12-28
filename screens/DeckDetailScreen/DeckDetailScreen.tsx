'use client';

import { useState } from 'react';
import { computeVocabularyStats } from '@/lib/statistics';
import type { Word } from '@/lib/types';
import { useApp } from '@/shared/components/AppShell/AppProvider';
import { Icon } from '@/shared/components/Icon/Icon';
import { StatisticsModal } from '@/shared/components/StatisticsModal/StatisticsModal';
import { useI18n } from '@/shared/i18n';
import { useDeckDetail } from './hooks/useDeckDetail';
import { useWordModal } from './hooks/useWordModal';

import { LanguageBar } from '@/shared/components/LanguageBar/LanguageBar';
import { WordModal } from '@/shared/components/WordModal/WordModal';
import WordTable from '@/shared/components/WordTable/WordTable';

import DeckHeader from './components/DeckHeader/DeckHeader';
import { DeleteWordModal } from './components/DeleteWordModal/DeleteWordModal';
import styles from './DeckDetailScreen.module.scss';

const DeckDetailScreen = () => {
  const {
    deck,
    ready,
    goBack,
    beginStudySession,
    removeWord,
    updateWordStatus,
    reorderWords,
    toggleWordHidden,
    renameDeck,
    updateDeckLanguages,
  } = useDeckDetail();

  const { openCreateDeck } = useApp();
  const { t } = useI18n();
  const wordModal = useWordModal({ deck });
  const [pendingDeleteWord, setPendingDeleteWord] = useState<Word | null>(null);
  const [statsOpen, setStatsOpen] = useState(false);
  const [now] = useState(() => Date.now());

  if (!ready || !deck) return null;

  const vocabularyStats = computeVocabularyStats(deck.words, now);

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

        <div className={styles.deckToolbar}>
          <LanguageBar
            className={styles.deckLanguageBar}
            frontLanguage={deck.frontLanguage}
            backLanguage={deck.backLanguage}
            words={deck.words}
            onSave={updateDeckLanguages}
          />

          <button
            type='button'
            className={`icon-button ${styles.statsButton}`}
            aria-label={t('deck.stats.openAria')}
            title={t('deck.stats.openAria')}
            onClick={() => setStatsOpen(true)}
          >
            <Icon name='chart' size={18} />
          </button>
        </div>

        <WordTable
          words={deck.words}
          frontLanguage={deck.frontLanguage}
          backLanguage={deck.backLanguage}
          searchable
          sortable
          draggable
          onReorder={reorderWords}
          onEdit={wordModal.openEditWord}
          onStatusChange={(word, status) => updateWordStatus(word.id, status)}
          onDelete={(word) => setPendingDeleteWord(word)}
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

      {statsOpen && (
        <StatisticsModal stats={vocabularyStats} onClose={() => setStatsOpen(false)} />
      )}

      {pendingDeleteWord && (
        <DeleteWordModal
          word={pendingDeleteWord.front}
          onCancel={() => setPendingDeleteWord(null)}
          onConfirm={() => {
            removeWord(pendingDeleteWord.id);
            setPendingDeleteWord(null);
          }}
        />
      )}
    </>
  );
};

export default DeckDetailScreen;
