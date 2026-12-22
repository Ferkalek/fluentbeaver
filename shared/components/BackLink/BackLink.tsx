import type { ComponentPropsWithoutRef, ReactNode } from 'react';
import { Icon } from '@/shared/components/Icon/Icon';
import styles from './BackLink.module.scss';

type BackLinkProps = {
  label?: ReactNode;
} & ComponentPropsWithoutRef<'button'>;

export const BackLink = ({ label = 'Усі колоди', ...props }: BackLinkProps) => {
  return (
    <button type='button' className={styles.backLink} {...props}>
      <Icon name='back' size={18} />
      {label}
    </button>
  );
};
