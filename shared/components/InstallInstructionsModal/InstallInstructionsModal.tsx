'use client';

import { useEffect, useId, useState } from 'react';
import { getInstallPlatform, type InstallPlatform } from '@/lib/install';
import { Button } from '@/shared/components/Button/Button';
import { Modal } from '@/shared/components/Modal/Modal';
import { FormActions } from '@/shared/components/form/FormActions/FormActions';
import { FormBody } from '@/shared/components/form/FormBody/FormBody';
import styles from './InstallInstructionsModal.module.scss';

type InstallInstructionsModalProps = {
  onClose: () => void;
};

const APPLE_INSTRUCTIONS_URL = 'https://support.apple.com/uk-ua/guide/iphone/iph42ab2f3a7/ios';

const INSTRUCTIONS: Record<InstallPlatform, string> = {
  iphone:
    'Відкрийте меню «Поділитися» у браузері та виберіть «На екран «Домівка»».',
  android:
    'Відкрийте меню браузера та виберіть «Встановити застосунок» або «Додати на головний екран».',
  desktop:
    'Відкрийте меню браузера та виберіть пункт встановлення застосунку, якщо він доступний (у Chrome це значок встановлення в адресному рядку).',
};

export function InstallInstructionsModal({ onClose }: InstallInstructionsModalProps) {
  const titleId = useId();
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
    <Modal titleId={titleId} eyebrow='ВСТАНОВЛЕННЯ' title='Встановити застосунок' onClose={onClose}>
      <FormBody>
        <p className={styles.instructions}>{INSTRUCTIONS[platform]}</p>
        {platform === 'iphone' && (
          <p className={styles.appleLink}>
            <a href={APPLE_INSTRUCTIONS_URL} target='_blank' rel='noreferrer'>
              Інструкції Apple
            </a>
          </p>
        )}
      </FormBody>
      <FormActions>
        <Button type='button' variant='primary' onClick={onClose}>
          Зрозуміло
        </Button>
      </FormActions>
    </Modal>
  );
}
