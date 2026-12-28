'use client';

import {
  Autocomplete,
  Button as AriaButton,
  Input,
  ListBox,
  ListBoxItem,
  Popover,
  SearchField,
  Select,
  SelectValue,
  useFilter,
} from 'react-aria-components';
import { Icon } from '@/shared/components/Icon/Icon';
import styles from '../form.module.scss';

export type FormSelectOption = {
  value: string;
  label: string;
};

type FormSelectProps = {
  id: string;
  value: string;
  onChange: (value: string) => void;
  options: FormSelectOption[];
  searchable?: boolean;
  placeholder?: string;
  searchPlaceholder?: string;
  disabled?: boolean;
  className?: string;
  'aria-invalid'?: boolean;
  'aria-describedby'?: string;
};

export function FormSelect({
  id,
  value,
  onChange,
  options,
  searchable = false,
  placeholder = 'Select an option',
  searchPlaceholder = 'Search options',
  disabled = false,
  className,
  'aria-invalid': ariaInvalid,
  'aria-describedby': ariaDescribedBy,
}: FormSelectProps) {
  const { contains } = useFilter({ sensitivity: 'base' });

  return (
    <Select
      id={id}
      value={value}
      onChange={(key) => {
        if (key !== null) {
          onChange(String(key));
        }
      }}
      isDisabled={disabled}
      isInvalid={ariaInvalid}
      aria-describedby={ariaDescribedBy}
      placeholder={placeholder}
      className={({ isOpen }) =>
        `${styles.select} ${isOpen ? styles.selectOpen : ''} ${className ?? ''}`
      }
    >
      <AriaButton className={styles.selectTrigger}>
        <SelectValue className={styles.selectValue} />
        <Icon name='chevronDown' size={16} />
      </AriaButton>

      <Popover className={styles.selectPopover} offset={4} shouldFlip>
        {searchable ? (
          <Autocomplete filter={contains}>
            <SearchField aria-label={searchPlaceholder} className={styles.selectSearch}>
              <Input
                className={styles.selectSearchInput}
                placeholder={searchPlaceholder}
                autoFocus
              />
            </SearchField>

            <ListBox
              className={styles.selectListBox}
              renderEmptyState={() => <span className={styles.selectEmpty}>No options found</span>}
            >
              {options.map((option) => (
                <ListBoxItem
                  key={option.value}
                  id={option.value}
                  textValue={option.label}
                  className={styles.selectOption}
                >
                  <span>{option.label}</span>
                  <span className={styles.selectCheck} aria-hidden='true'>
                    <Icon name='check' size={14} />
                  </span>
                </ListBoxItem>
              ))}
            </ListBox>
          </Autocomplete>
        ) : (
          <ListBox className={styles.selectListBox}>
            {options.map((option) => (
              <ListBoxItem
                key={option.value}
                id={option.value}
                textValue={option.label}
                className={styles.selectOption}
              >
                <span>{option.label}</span>
                <span className={styles.selectCheck} aria-hidden='true'>
                  <Icon name='check' size={14} />
                </span>
              </ListBoxItem>
            ))}
          </ListBox>
        )}
      </Popover>
    </Select>
  );
}
