'use client';

import { useCallback, useState } from 'react';
import {
  Button as AriaButton,
  ComboBox,
  Group,
  Input,
  Label,
  ListBox,
  ListBoxItem,
  Popover,
  Tag,
  TagGroup,
  TagList,
} from 'react-aria-components';
import type { Key } from 'react-aria-components';
import { LANGUAGES, getLanguage, languageFlag, type Language } from '@/lib/languages';
import { useI18n } from '@/shared/i18n';
import { Icon } from '@/shared/components/Icon/Icon';
import { LanguageLabel } from '@/shared/components/LanguageLabel/LanguageLabel';
import styles from './LanguageSelect.module.scss';

type LanguageSelectProps =
  | {
      label: string;
      value: string | null;
      onChange: (next: string | null) => void;
      multiple?: false;
      placeholder?: string;
      emptyLabel?: string;
      showSelectedHint?: boolean;
      disabled?: boolean;
    }
  | {
      label: string;
      value: string[];
      onChange: (next: string[]) => void;
      multiple: true;
      placeholder?: string;
      emptyLabel?: string;
      showSelectedHint?: boolean;
      disabled?: boolean;
    };

export function LanguageSelect(props: LanguageSelectProps) {
  const { label, placeholder, emptyLabel, showSelectedHint = true, disabled = false } = props;

  const multiple = props.multiple === true;
  const { t, languageName, languageLabel } = useI18n();
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');

  const selectedLabel = multiple
    ? ''
    : props.value
      ? [languageFlag(props.value), languageLabel(props.value)].filter(Boolean).join(' ')
      : '';

  const inputValue = open ? search : selectedLabel;
  const resolvedPlaceholder = placeholder ?? t('languageControls.search');
  const inputPlaceholder =
    open || (multiple ? props.value.length > 0 : Boolean(props.value))
      ? resolvedPlaceholder
      : (emptyLabel ?? resolvedPlaceholder);

  const filterLanguage = useCallback(
    (textValue: string, query: string): boolean => {
      const normalized = query.trim().toLowerCase();
      if (!normalized) return true;

      const code = LANGUAGES.find(
        (language) => `${languageName(language.code)} ${language.nativeName}` === textValue,
      )?.code;
      const language = getLanguage(code);

      if (!language) return textValue.toLowerCase().includes(normalized);

      return [languageName(language.code), language.nativeName, language.code].some((item) =>
        item.toLowerCase().includes(normalized),
      );
    },
    [languageName],
  );

  const optionLabel = useCallback(
    (language: Language) => `${languageName(language.code)} ${language.nativeName}`,
    [languageName],
  );

  function handleOpenChange(isOpen: boolean) {
    setOpen(isOpen);
    if (!isOpen) setSearch('');
  }

  function handleChange(key: Key | Key[] | null) {
    if (multiple) {
      const keys = Array.isArray(key) ? key : key == null ? [] : [key];
      const selected = new Set(keys.map(String));

      props.onChange(
        LANGUAGES.map((language) => language.code).filter((code) => selected.has(code)),
      );

      return;
    }

    const selected = Array.isArray(key) ? key[0] : key;

    props.onChange(selected == null ? null : String(selected));
    setOpen(false);
    setSearch('');
  }

  function handleRemove(keys: Set<Key>) {
    if (!multiple) return;

    const removed = new Set(Array.from(keys, String));

    props.onChange(props.value.filter((code) => !removed.has(code)));
  }

  const selectedLanguages = multiple
    ? LANGUAGES.filter((language) => props.value.includes(language.code))
    : [];

  return (
    <div className={styles.control}>
      <ComboBox
        selectionMode={multiple ? 'multiple' : 'single'}
        value={props.value}
        onChange={handleChange}
        inputValue={inputValue}
        onInputChange={(next) => {
          if (open) setSearch(next);
        }}
        onOpenChange={handleOpenChange}
        allowsEmptyCollection
        menuTrigger='focus'
        defaultFilter={filterLanguage}
        isDisabled={disabled}
        className={`${styles.combo} ${disabled ? styles.disabled : ''}`}
      >
        <Label className={styles.label}>{label}</Label>
        <Group className={styles.group}>
          <Input className={styles.input} placeholder={inputPlaceholder} />
          <AriaButton className={styles.toggle} aria-label={t('languageControls.showLanguages')}>
            <Icon name='chevronDown' size={16} />
          </AriaButton>
        </Group>
        <Popover className={styles.popover} offset={4} shouldFlip>
          <ListBox
            className={styles.listBox}
            renderEmptyState={() => (
              <span className={styles.empty}>{t('languageControls.empty')}</span>
            )}
          >
            {LANGUAGES.map((language) => (
              <ListBoxItem
                key={language.code}
                id={language.code}
                textValue={optionLabel(language)}
                className={styles.option}
              >
                <span className={styles.optionText}>
                  <LanguageLabel code={language.code} showFlag />
                  <small>{language.nativeName}</small>
                </span>
                <span className={styles.check} aria-hidden='true'>
                  <Icon name='check' size={14} />
                </span>
              </ListBoxItem>
            ))}
          </ListBox>
        </Popover>
      </ComboBox>

      {!multiple && showSelectedHint && props.value && (
        <span className={styles.selectedHint}>
          {t('languageControls.selected')} <LanguageLabel code={props.value} showFlag />
        </span>
      )}

      {multiple && selectedLanguages.length > 0 && !open && (
        <TagGroup
          aria-label={t('languageControls.selectedAria', { label })}
          onRemove={handleRemove}
          className={styles.tagGroup}
        >
          <TagList className={styles.tagList}>
            {selectedLanguages.map((language) => (
              <Tag
                key={language.code}
                id={language.code}
                textValue={languageName(language.code)}
                className={styles.tag}
              >
                <LanguageLabel code={language.code} showFlag />
                <AriaButton
                  slot='remove'
                  className={styles.tagRemove}
                  aria-label={t('languageControls.remove', {
                    language: languageName(language.code),
                  })}
                >
                  <Icon name='close' size={12} />
                </AriaButton>
              </Tag>
            ))}
          </TagList>
        </TagGroup>
      )}
    </div>
  );
}
