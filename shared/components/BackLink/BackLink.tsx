'use client';

import type { ComponentPropsWithoutRef, ReactNode } from 'react';
import { Icon } from '@/shared/components/Icon/Icon';
import { useI18n } from '@/shared/i18n';
import styles from './BackLink.module.scss';

type BackLinkProps = {
  label?: ReactNode;
} & ComponentPropsWithoutRef<'button'>;

export const BackLink = ({ label, ...props }: BackLinkProps) => {
  const { t } = useI18n();
  return (
    <button type='button' className={styles.backLink} {...props}>
      <Icon name='back' size={18} />
      {label ?? t('back.allDecks')}
    </button>
  );
};
