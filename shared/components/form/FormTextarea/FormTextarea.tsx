import type { ComponentPropsWithoutRef } from 'react';
import styles from '../form.module.scss';

type FormTextareaProps = ComponentPropsWithoutRef<'textarea'>;

export function FormTextarea({ className, ...props }: FormTextareaProps) {
  return <textarea className={`${styles.formTextarea} ${className ?? ''}`} {...props} />;
}
