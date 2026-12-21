import type { ComponentPropsWithoutRef } from 'react';
import styles from '../form.module.scss';

type FormHintProps = ComponentPropsWithoutRef<'p'>;

export function FormHint({ className, ...props }: FormHintProps) {
  return <p className={`${styles.formHint} ${className ?? ''}`} {...props} />;
}
