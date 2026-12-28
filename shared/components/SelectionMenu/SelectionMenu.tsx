'use client';

import { useMemo, type ReactNode } from 'react';
import {
  Button as AriaButton,
  Menu,
  MenuItem,
  MenuTrigger,
  Popover,
  type Selection,
} from 'react-aria-components';
import styles from './SelectionMenu.module.scss';
import { Icon, IconName } from '../Icon/Icon';

export type SelectionMenuOption<T extends string> = {
  id: T;
  label: string;
  icon?: IconName;
};

type SelectionMenuProps<T extends string> = {
  options: SelectionMenuOption<T>[];
  selectedKeys: Selection;
  onSelectionChange: (keys: Selection) => void;
  selectionMode: 'single' | 'multiple';

  trigger: ReactNode;
  ariaLabel: string;

  renderOption: (option: SelectionMenuOption<T>, isSelected: boolean) => ReactNode;

  triggerClassName?: string;
  popoverClassName?: string;
  menuClassName?: string;
  itemClassName?: string;
  shouldCloseOnSelect?: boolean;
  bordered?: boolean;
  noPadding?: boolean;
};

export function SelectionMenu<T extends string>({
  options,
  selectedKeys,
  onSelectionChange,
  selectionMode,
  trigger,
  ariaLabel,
  renderOption,
  triggerClassName,
  popoverClassName,
  menuClassName,
  itemClassName,
  shouldCloseOnSelect = selectionMode === 'single',
  bordered = false,
  noPadding = false,
}: SelectionMenuProps<T>) {
  const selectedIds = useMemo(
    () =>
      selectedKeys === 'all'
        ? new Set(options.map(({ id }) => id))
        : new Set([...selectedKeys].filter((key): key is T => typeof key === 'string')),
    [selectedKeys, options],
  );

  return (
    <MenuTrigger>
      <AriaButton
        className={[
          styles.trigger,
          triggerClassName,
          bordered && styles.bordered,
          noPadding && styles.noPadding,
        ]
          .filter(Boolean)
          .join(' ')}
        aria-label={ariaLabel}
      >
        {trigger}
      </AriaButton>

      <Popover
        className={[styles.popover, popoverClassName].filter(Boolean).join(' ')}
        placement='bottom end'
        offset={4}
      >
        <Menu
          aria-label={ariaLabel}
          className={[styles.menu, menuClassName, styles[selectionMode]].filter(Boolean).join(' ')}
          selectionMode={selectionMode}
          selectedKeys={selectedKeys}
          onSelectionChange={onSelectionChange}
          shouldCloseOnSelect={shouldCloseOnSelect}
        >
          {options.map((option) => (
            <MenuItem
              key={option.id}
              id={option.id}
              textValue={option.label}
              className={[styles.item, itemClassName].filter(Boolean).join(' ')}
            >
              {selectionMode === 'multiple' && (
                <span
                  className={`${styles.checkbox} ${
                    selectedIds.has(option.id) ? styles.checkboxChecked : ''
                  }`}
                  aria-hidden='true'
                >
                  {selectedIds.has(option.id) && <Icon name='check' size={12} />}
                </span>
              )}
              {renderOption(option, selectedIds.has(option.id))}
            </MenuItem>
          ))}
        </Menu>
      </Popover>
    </MenuTrigger>
  );
}
