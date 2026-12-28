import type { ButtonHTMLAttributes } from 'react';
import { Icon, type IconName } from '@/shared/components/Icon/Icon';

type IconButtonProps = Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'aria-label' | 'name'> & {
  label: string;
  icon: IconName;
  size?: number;
};

export function IconButton({
  label,
  icon,
  size = 20,
  className,
  type = 'button',
  ...props
}: IconButtonProps) {
  const classes = ['icon-button', className].filter(Boolean).join(' ');

  return (
    <button {...props} type={type} className={classes} aria-label={label}>
      <Icon name={icon} size={size} />
    </button>
  );
}
