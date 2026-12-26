'use client';

import { useEffect, useId, useState } from 'react';
import { getInstallPlatform, type InstallPlatform } from '@/lib/install';
import { useI18n } from '@/shared/i18n';
import { Button } from '@/shared/components/Button/Button';
import { Modal } from '@/shared/components/Modal/Modal';
import { FormActions } from '@/shared/components/form/FormActions/FormActions';
import styles from './InstallInstructionsModal.module.scss';

type InstallInstructionsModalProps = {
  onClose: () => void;
};

const APPLE_INSTRUCTIONS_URL = 'https://support.apple.com/uk-ua/guide/iphone/iph42ab2f3a7/ios';

export function InstallInstructionsModal({ onClose }: InstallInstructionsModalProps) {
  const titleId = useId();
  const { t } = useI18n();
  const instructions: Record<InstallPlatform, string> = {
    iphone: t('install.iphone'),
    android: t('install.android'),
    desktop: t('install.desktop'),
  };
  const [platform] = useState<InstallPlatform>(() =>
    getInstallPlatform({
      userAgent: navigator.userAgent,
      maxTouchPoints: navigator.maxTouchPoints,
    }),
  );

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };

    window.addEventListener('keydown', onKeyDown);

    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  return (
    <Modal titleId={titleId} eyebrow={t('install.eyebrow')} title={t('install.title')} onClose={onClose}>
      <p className={styles.instructions}>{instructions[platform]}</p>
      {platform === 'iphone' && (
        <p className={styles.appleLink}>
          <a href={APPLE_INSTRUCTIONS_URL} target='_blank' rel='noreferrer'>
            {t('install.apple')}
          </a>
        </p>
      )}
      <FormActions>
        <Button type='button' variant='primary' onClick={onClose}>
          {t('install.ok')}
        </Button>
      </FormActions>
    </Modal>
  );
}
