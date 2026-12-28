'use client';

import { useEffect, useRef, useState } from 'react';
import { useI18n } from '@/shared/i18n';
import styles from '../../StudyScreen.module.scss';

type StudyTimerProps = {
  durationMs: number;
  resetKey: string;
  onExpire: () => void;
};

export function StudyTimer({ durationMs, resetKey, onExpire }: StudyTimerProps) {
  const { t } = useI18n();
  const onExpireRef = useRef(onExpire);
  const totalSeconds = Math.ceil(durationMs / 1000);
  const [remainingSeconds, setRemainingSeconds] = useState(totalSeconds);

  useEffect(() => {
    onExpireRef.current = onExpire;
  }, [onExpire]);

  useEffect(() => {
    const startedAt = Date.now();

    const tick = window.setInterval(() => {
      const remainingMs = Math.max(0, durationMs - (Date.now() - startedAt));
      setRemainingSeconds(Math.ceil(remainingMs / 1000));
    }, 100);

    const timeout = window.setTimeout(() => {
      setRemainingSeconds(0);
      onExpireRef.current();
    }, durationMs);

    return () => {
      window.clearInterval(tick);
      window.clearTimeout(timeout);
    };
  }, [durationMs, resetKey, totalSeconds]);

  return (
    <div
      className={styles.studyTimer}
      role='timer'
      aria-label={t('study.timerAria', { seconds: remainingSeconds })}
    >
      <span className={styles.studyTimerTrack} aria-hidden='true'>
        <span
          key={resetKey}
          className={styles.studyTimerFill}
          style={{ animationDuration: `${durationMs}ms` }}
        />
      </span>
      <span className={styles.studyTimerLabel} aria-hidden='true'>
        {t('study.timerSeconds', { seconds: remainingSeconds })}
      </span>
    </div>
  );
}
