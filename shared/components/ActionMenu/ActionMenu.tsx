'use client';

import { useRef, useState, type ReactNode } from 'react';
import {
  Button as AriaButton,
  Menu,
  MenuItem,
  MenuTrigger,
  Popover,
  type Key,
} from 'react-aria-components';
import { Icon, type IconName } from '@/shared/components/Icon/Icon';
import { useOutsideClickDismiss } from '@/shared/hooks/useOutsideClickDismiss';
import styles from './ActionMenu.module.scss';

export type ActionMenuItem = {
  id: string;
  label: ReactNode;
  textValue?: string;
  icon?: IconName;
  leading?: ReactNode;
  trailing?: ReactNode;
  danger?: boolean;
};

type ActionMenuProps = {
  ariaLabel: string;
  trigger: ReactNode;
  triggerClassName?: string;
  triggerAriaLabel?: string;
  triggerDataStatus?: string;
  items: readonly ActionMenuItem[];
  onAction: (key: string) => void;
  placement?: 'bottom start' | 'bottom end';
  offset?: number;
  minWidth?: number;
  hoverNoneItems?: boolean;
  itemClassName?: string;
  stopTriggerPropagation?: boolean;
};

export function ActionMenu({
  ariaLabel,
  trigger,
  triggerClassName,
  triggerAriaLabel,
  triggerDataStatus,
  items,
  onAction,
  placement = 'bottom end',
  offset = 4,
  minWidth = 170,
  hoverNoneItems = false,
  itemClassName,
  stopTriggerPropagation = false,
}: ActionMenuProps) {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);

  useOutsideClickDismiss(open, () => setOpen(false), triggerRef, popoverRef);

  function handleAction(key: Key) {
    setOpen(false);
    onAction(String(key));
  }

  const itemClasses = [styles.item, itemClassName].filter(Boolean).join(' ');

  return (
    <MenuTrigger isOpen={open} onOpenChange={setOpen}>
      <AriaButton
        ref={triggerRef}
        className={triggerClassName}
        aria-label={triggerAriaLabel ?? ariaLabel}
        data-status={triggerDataStatus}
        onClick={
          stopTriggerPropagation
            ? (event) => {
                event.stopPropagation();
              }
            : undefined
        }
      >
        {trigger}
      </AriaButton>

      <Popover
        ref={popoverRef}
        placement={placement}
        offset={offset}
        isNonModal
        className={`${styles.popover}${hoverNoneItems ? ` ${styles.hoverNone}` : ''}`}
        style={{ minWidth }}
      >
        <Menu aria-label={ariaLabel} className={styles.menu} onAction={handleAction}>
          {items.map((item) => (
            <MenuItem
              key={item.id}
              id={item.id}
              textValue={item.textValue}
              className={`${itemClasses}${item.danger ? ` ${styles.danger}` : ''}`}
            >
              {item.leading}
              {item.icon && <Icon name={item.icon} size={15} />}
              {item.label}
              {item.trailing}
            </MenuItem>
          ))}
        </Menu>
      </Popover>
    </MenuTrigger>
  );
}
