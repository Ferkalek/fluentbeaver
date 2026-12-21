import type { ComponentPropsWithoutRef } from 'react';
import styles from '../form.module.scss';

type FormLabelProps = ComponentPropsWithoutRef<'label'>;

export function FormLabel(props: FormLabelProps) {
  return <label className={styles.formLabel} {...props} />;
}
