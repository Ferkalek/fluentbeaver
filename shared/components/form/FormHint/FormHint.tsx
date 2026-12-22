import type { ComponentPropsWithoutRef } from 'react';
import { Icon, type IconName } from '@/shared/components/Icon/Icon';
import styles from '../form.module.scss';

type FormHintProps = ComponentPropsWithoutRef<'p'> & {
  icon?: IconName;
};

export function FormHint({ icon = 'info', children, className, ...props }: FormHintProps) {
  return (
    <p className={`${styles.formHint} ${styles.formHintWithIcon} ${className ?? ''}`} {...props}>
      <span className={styles.formHintIcon} aria-hidden='true'>
        <Icon name={icon} size={14} />
      </span>
      <span>{children}</span>
    </p>
  );
}
