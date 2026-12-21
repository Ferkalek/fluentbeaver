import type { ComponentPropsWithoutRef, ReactNode } from 'react';
import styles from '../form.module.scss';

type FormActionsProps = {
  children: ReactNode;
  className?: string;
} & ComponentPropsWithoutRef<'div'>;

export function FormActions({ children, className, ...props }: FormActionsProps) {
  return (
    <div className={`${styles.formActions} ${className ?? ''}`} {...props}>
      {children}
    </div>
  );
}
