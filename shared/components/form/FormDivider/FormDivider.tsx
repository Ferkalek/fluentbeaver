import styles from '../form.module.scss';

type FormDividerProps = {
  text: string;
  className?: string;
};

export function FormDivider({ text, className }: FormDividerProps) {
  return (
    <div className={`${styles.formDivider} ${className ?? ''}`}>
      <span>{text}</span>
    </div>
  );
}
