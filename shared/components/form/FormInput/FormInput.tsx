import type { ComponentPropsWithoutRef } from 'react';
import styles from '../form.module.scss';

type FormInputProps = ComponentPropsWithoutRef<'input'>;

export function FormInput({ className, ...props }: FormInputProps) {
  return <input className={`${styles.formInput} ${className ?? ''}`} {...props} />;
}
