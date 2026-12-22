import type { ComponentPropsWithoutRef } from 'react';
import styles from '../form.module.scss';

export function FormBody({ className, children, ...props }: ComponentPropsWithoutRef<'div'>) {
  return (
    <div className={`${styles.formBody} ${className ?? ''}`} {...props}>
      {children}
    </div>
  );
}
