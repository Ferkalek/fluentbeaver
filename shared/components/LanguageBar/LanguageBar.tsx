'use client';

import { useId, useState, type FormEvent } from 'react';
import { detectLanguagePair, normalizeDetectedLanguage } from '@/lib/language-detection';
import { useApp } from '@/shared/components/AppShell/AppProvider';
import { Button } from '@/shared/components/Button/Button';
import { Icon } from '@/shared/components/Icon/Icon';
import { LanguageLabel } from '@/shared/components/LanguageLabel/LanguageLabel';
import { LanguageSelect } from '@/shared/components/LanguageSettingsModal/LanguageControls';
import { Modal } from '@/shared/components/Modal/Modal';
import { FormActions } from '@/shared/components/form/FormActions/FormActions';
import { useI18n } from '@/shared/i18n';
import styles from './LanguageBar.module.scss';

type LanguageModalProps = {
  titleId: string;
  eyebrow: string;
  title: string;
  frontLanguage: string;
  backLanguage: string;
  onFrontChange: (value: string) => void;
  onBackChange: (value: string) => void;
  onSave: (event: FormEvent<HTMLFormElement>) => void;
  onClose: () => void;
};

function LanguageModal({
  titleId,
  eyebrow,
  title,
  frontLanguage,
  backLanguage,
  onFrontChange,
  onBackChange,
  onSave,
  onClose,
}: LanguageModalProps) {
  const { t } = useI18n();
  const canSave = Boolean(frontLanguage && backLanguage);

  return (
    <Modal titleId={titleId} eyebrow={eyebrow} title={title} onClose={onClose}>
      <form onSubmit={onSave}>
        <div className={styles.languageFields}>
          <LanguageSelect
            label={t('deck.lang.front')}
            value={frontLanguage || null}
            onChange={(value) => onFrontChange(value ?? '')}
            emptyLabel={t('deck.lang.notSpecified')}
            showSelectedHint={false}
          />

          <LanguageSelect
            label={t('deck.lang.back')}
            value={backLanguage || null}
            onChange={(value) => onBackChange(value ?? '')}
            emptyLabel={t('deck.lang.notSpecified')}
            showSelectedHint={false}
          />
        </div>

        <FormActions>
          <Button type='button' variant='outline' onClick={onClose}>
            {t('common.cancel')}
          </Button>
          <Button type='submit' variant='primary' disabled={!canSave}>
            {t('common.save')}
          </Button>
        </FormActions>
      </form>
    </Modal>
  );
}

type LanguageBarProps = {
  frontLanguage?: string | null;
  backLanguage?: string | null;
  words?: readonly { front: string; back: string }[];
  onSave: (frontLanguage: string | null, backLanguage: string | null) => void;
  detectionWords?: readonly { front: string; back: string }[];
};

type ModalMode = 'edit' | 'auto';

export function LanguageBar({
  frontLanguage,
  backLanguage,
  words,
  onSave,
  detectionWords,
}: LanguageBarProps) {
  const { languageSettings } = useApp();
  const { t } = useI18n();
  const titleId = useId();
  const missingMetadata = !frontLanguage || !backLanguage;
  const [modalMode, setModalMode] = useState<ModalMode | null>(null);
  const [draftFront, setDraftFront] = useState(frontLanguage ?? '');
  const [draftBack, setDraftBack] = useState(backLanguage ?? '');

  function startEditing() {
    setDraftFront(frontLanguage ?? '');
    setDraftBack(backLanguage ?? '');
    setModalMode('edit');
  }

  function startAutoDetection() {
    const detectionSource = detectionWords ?? words ?? [];
    const detected = detectLanguagePair(
      detectionSource.map((word) => word.front),
      detectionSource.map((word) => word.back),
      languageSettings.enabledLanguages,
    );
    setDraftFront(normalizeDetectedLanguage(detected.front) ?? '');
    setDraftBack(normalizeDetectedLanguage(detected.back) ?? '');
    setModalMode('auto');
  }

  function saveManual(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!draftFront || !draftBack) return;
    onSave(draftFront, draftBack);
    setModalMode(null);
  }

  const editAriaLabel = missingMetadata ? t('deck.lang.manual') : t('deck.lang.editAria');
  const editTitle = missingMetadata ? t('deck.lang.manual') : t('deck.lang.editTitle');
  const modalTitle =
    modalMode === 'auto'
      ? t('deck.lang.auto')
      : missingMetadata
        ? t('deck.lang.manual')
        : t('deck.lang.editTitle');

  return (
    <>
      <div className={styles.languageBar}>
        {missingMetadata ? (
          <span className={styles.languageSummary}>
            <Icon name='language' size={16} />
            {t('deck.lang.missing')}
          </span>
        ) : (
          <span className={styles.languageSummary}>
            <LanguageLabel code={frontLanguage} />
            <span aria-hidden='true'>→</span>
            <LanguageLabel code={backLanguage} />
          </span>
        )}

        <div className={styles.languageActions}>
          <button
            type='button'
            className={`icon-button ${styles.languageIconButton}`}
            onClick={startEditing}
            aria-label={editAriaLabel}
            title={editTitle}
          >
            <Icon name='pencil' size={15} />
          </button>
          <button
            type='button'
            className={`icon-button ${styles.languageIconButton}`}
            onClick={startAutoDetection}
            aria-label={t('deck.lang.auto')}
            title={t('deck.lang.auto')}
          >
            <Icon name='spark' size={15} />
          </button>
          {!missingMetadata && (
            <button
              type='button'
              className={`icon-button ${styles.languageIconButton} ${styles.languageClearButton}`}
              onClick={() => onSave(null, null)}
              aria-label={t('deck.lang.clear')}
              title={t('deck.lang.clear')}
            >
              <Icon name='erase' size={15} />
            </button>
          )}
        </div>
      </div>

      {modalMode && (
        <LanguageModal
          titleId={titleId}
          eyebrow={t('deck.eyebrow')}
          title={modalTitle}
          frontLanguage={draftFront}
          backLanguage={draftBack}
          onFrontChange={setDraftFront}
          onBackChange={setDraftBack}
          onSave={saveManual}
          onClose={() => setModalMode(null)}
        />
      )}
    </>
  );
}
