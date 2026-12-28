import styles from './ProgressBar.module.scss';

type ProgressBarProps = {
  value: number;
  className?: string;
  ariaLabel?: string;
};

export function ProgressBar({ value, className, ariaLabel }: ProgressBarProps) {
  const clamped = Math.max(0, Math.min(100, Math.round(value)));
  const rootClassName = [styles.progressBar, className ?? ''].filter(Boolean).join(' ');

  return (
    <div
      className={rootClassName}
      role={ariaLabel ? 'progressbar' : undefined}
      aria-label={ariaLabel}
      aria-valuemin={ariaLabel ? 0 : undefined}
      aria-valuemax={ariaLabel ? 100 : undefined}
      aria-valuenow={ariaLabel ? clamped : undefined}
      aria-hidden={ariaLabel ? undefined : true}
    >
      <span style={{ width: `${clamped}%` }} />
    </div>
  );
}
