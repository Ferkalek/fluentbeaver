import type { ComponentPropsWithoutRef } from 'react';
import styles from '../form.module.scss';

type FormLabelProps = ComponentPropsWithoutRef<'label'>;

export function FormLabel({ className, ...props }: FormLabelProps) {
  return <label className={`${styles.formLabel} ${className ?? ''}`} {...props} />;
}
