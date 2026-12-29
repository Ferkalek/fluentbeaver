'use client';

import type { ReactNode } from 'react';
import type { Selection } from 'react-aria-components';
import { Icon } from '@/shared/components/Icon/Icon';
import {
  SelectionMenu,
  type SelectionMenuOption,
} from '@/shared/components/SelectionMenu/SelectionMenu';
import styles from './FilterMenu.module.scss';

type FilterMenuProps<T extends string> = {
  options: SelectionMenuOption<T>[];
  selectedOptions: T[];
  onChange: (selected: T[]) => void;

  trigger: ReactNode;
  ariaLabel: string;
  clearLabel: string;

  renderOption: (option: SelectionMenuOption<T>, isSelected: boolean) => ReactNode;

  exclusiveOptionId?: T;
  triggerClassName?: string;
  className?: string;
};

export function FilterMenu<T extends string>({
  options,
  selectedOptions,
  onChange,
  trigger,
  ariaLabel,
  clearLabel,
  renderOption,
  exclusiveOptionId,
  triggerClassName,
  className,
}: FilterMenuProps<T>) {
  function handleSelection(keys: Selection) {
    const selected =
      keys === 'all'
        ? options.map(({ id }) => id)
        : options.filter(({ id }) => keys.has(id)).map(({ id }) => id);

    if (exclusiveOptionId && selected.includes(exclusiveOptionId) && selected.length > 1) {
      onChange(
        selectedOptions.includes(exclusiveOptionId)
          ? selected.filter((id) => id !== exclusiveOptionId)
          : [exclusiveOptionId],
      );
      return;
    }

    onChange(selected);
  }

  return (
    <div className={[styles.filterControl, className].filter(Boolean).join(' ')}>
      <SelectionMenu
        options={options}
        selectedKeys={new Set(selectedOptions)}
        onSelectionChange={handleSelection}
        selectionMode='multiple'
        shouldCloseOnSelect={false}
        bordered
        noPadding
        ariaLabel={ariaLabel}
        triggerClassName={triggerClassName}
        trigger={trigger}
        renderOption={renderOption}
      />

      {selectedOptions.length > 0 && (
        <button
          type='button'
          className={styles.clearBadge}
          onClick={() => onChange([])}
          aria-label={clearLabel}
        >
          <Icon name='close' size={12} />
        </button>
      )}
    </div>
  );
}
