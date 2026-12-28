'use client';

import { useRef, useState } from 'react';
import { Button as AriaButton, Menu, MenuItem, MenuTrigger, Popover } from 'react-aria-components';
import type { MessageKey } from '@/lib/i18n';
import type { WordRepeatStatus, WordStatus } from '@/lib/word-table';
import { Icon, type IconName } from '@/shared/components/Icon/Icon';
import { useOutsideClickDismiss } from '@/shared/hooks/useOutsideClickDismiss';
import { useI18n } from '@/shared/i18n';
import styles from './StatusIndicator.module.scss';

type StatusIndicatorStatus = WordStatus | WordRepeatStatus;

const statusLabelKey: Record<StatusIndicatorStatus, MessageKey> = {
  new: 'word.level.new',
  seen: 'word.level.seen',
  again: 'word.level.again',
  inProgress: 'word.level.inProgress',
  learned: 'word.level.learned',
  now: 'word.repeat.now',
  later: 'word.repeat.later',
};

const statusIconName: Partial<Record<StatusIndicatorStatus, IconName>> = {
  now: 'calendarClock',
  later: 'timer',
};

const editableStatuses: WordStatus[] = ['new', 'again', 'inProgress', 'learned'];

type StatusIndicatorProps = {
  status: StatusIndicatorStatus;
  dot?: boolean;
  editable?: boolean;
  onChange?: (status: WordStatus) => void;
  ariaLabel?: string;
  title?: string;
  label?: string;
  className?: string;
};

function StatusContent({
  status,
  dot,
  label,
}: {
  status: StatusIndicatorStatus;
  dot: boolean;
  label: string;
}) {
  const iconName = statusIconName[status];

  return (
    <>
      {iconName ? (
        <span className={styles.icon} aria-hidden='true'>
          <Icon name={iconName} size={17} />
        </span>
      ) : (
        dot && <i className={styles.dot} data-status={status} aria-hidden='true' />
      )}
      <span className={styles.label}>{label}</span>
    </>
  );
}

export function StatusIndicator({
  status,
  dot = true,
  editable = false,
  onChange,
  ariaLabel,
  title,
  label,
  className,
}: StatusIndicatorProps) {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);
  const canEdit = editable && Boolean(onChange);
  const statusLabel = label ?? t(statusLabelKey[status]);
  const rootClassName = [styles.statusIndicator, canEdit ? styles.editable : '', className ?? '']
    .filter(Boolean)
    .join(' ');

  useOutsideClickDismiss(open, () => setOpen(false), triggerRef, popoverRef);

  if (!canEdit) {
    return (
      <span className={rootClassName} data-status={status} title={title}>
        <StatusContent status={status} dot={dot} label={statusLabel} />
      </span>
    );
  }

  return (
    <MenuTrigger isOpen={open} onOpenChange={setOpen}>
      <AriaButton
        ref={triggerRef}
        className={rootClassName}
        data-status={status}
        aria-label={ariaLabel ?? statusLabel}
      >
        <StatusContent status={status} dot={dot} label={statusLabel} />
        <Icon name='chevronDown' size={14} />
      </AriaButton>

      <Popover
        ref={popoverRef}
        placement='bottom start'
        offset={4}
        isNonModal
        className={styles.statusPopover}
      >
        <Menu
          aria-label={ariaLabel ?? statusLabel}
          className={styles.statusMenu}
          onAction={(key) => {
            const nextStatus = editableStatuses.find((item) => item === key);
            if (!nextStatus) return;
            setOpen(false);
            onChange?.(nextStatus);
          }}
        >
          {editableStatuses.map((item) => (
            <MenuItem
              key={item}
              id={item}
              textValue={t(statusLabelKey[item])}
              className={styles.statusMenuItem}
            >
              <i className={styles.dot} data-status={item} aria-hidden='true' />
              <span className={styles.statusMenuItemLabel}>{t(statusLabelKey[item])}</span>
              {status === item && (
                <span className={styles.statusCheck} aria-hidden='true'>
                  <Icon name='check' size={14} />
                </span>
              )}
            </MenuItem>
          ))}
        </Menu>
      </Popover>
    </MenuTrigger>
  );
}
