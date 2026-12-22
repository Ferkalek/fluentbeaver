import type { ComponentPropsWithoutRef } from 'react';
import { Icon } from '@/shared/components/Icon/Icon';
import styles from '../form.module.scss';

type FormSelectProps = ComponentPropsWithoutRef<'select'>;

export function FormSelect({ className, children, ...props }: FormSelectProps) {
  return (
    <span className={styles.selectWrap}>
      <select className={`${styles.formSelect} ${className ?? ''}`} {...props}>
        {children}
      </select>
      <span className={styles.selectChevron} aria-hidden='true'>
        <Icon name='chevronDown' size={16} />
      </span>
    </span>
  );
}
