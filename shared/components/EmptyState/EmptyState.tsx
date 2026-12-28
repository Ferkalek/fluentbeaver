import type { ReactNode } from 'react';
import { Icon, type IconName } from '@/shared/components/Icon/Icon';

type EmptyStateProps = {
  icon: IconName;
  title: ReactNode;
  text: ReactNode;
  actions?: ReactNode;
  className?: string;
  markClassName?: string;
  iconSize?: number;
  headingAs?: 'h1' | 'h3';
};

export function EmptyState({
  icon,
  title,
  text,
  actions,
  className,
  markClassName = 'empty-mark',
  iconSize = 22,
  headingAs = 'h3',
}: EmptyStateProps) {
  const Heading = headingAs;

  return (
    <div className={className}>
      <span className={markClassName}>
        <Icon name={icon} size={iconSize} />
      </span>

      <Heading>{title}</Heading>

      <p>{text}</p>

      {actions}
    </div>
  );
}
