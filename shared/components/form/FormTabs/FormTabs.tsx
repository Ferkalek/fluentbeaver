import { Icon } from '@/shared/components/Icon/Icon';
import type { IconName } from '@/shared/components/Icon/Icon';
import styles from '../form.module.scss';

export type FormTab<T extends string> = {
  value: T;
  label: string;
  icon: IconName;
};

type FormTabsProps<T extends string> = {
  tabs: FormTab<T>[];
  value: T;
  onChange: (value: T) => void;
  ariaLabel: string;
  className?: string;
};

export function FormTabs<T extends string>({
  tabs,
  value,
  onChange,
  ariaLabel,
  className,
}: FormTabsProps<T>) {
  return (
    <div className={`${styles.tabs} ${className ?? ''}`} role='group' aria-label={ariaLabel}>
      {tabs.map((tab) => (
        <button
          key={tab.value}
          type='button'
          className={styles.tab}
          aria-pressed={value === tab.value}
          onClick={() => onChange(tab.value)}
        >
          <Icon name={tab.icon} size={16} />
          {tab.label}
        </button>
      ))}
    </div>
  );
}
