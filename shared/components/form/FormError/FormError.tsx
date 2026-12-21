import type { ComponentPropsWithoutRef } from 'react';
import styles from '../form.module.scss';

type FormErrorProps = Omit<ComponentPropsWithoutRef<'p'>, 'role'>;

export function FormError({ children, className, ...props }: FormErrorProps) {
  return (
    <p className={`${styles.formError} ${className ?? ''}`} role='alert' {...props}>
      {children}
    </p>
  );
}
