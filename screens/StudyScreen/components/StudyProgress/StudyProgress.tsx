import { useI18n } from '@/shared/i18n';
import { Icon } from '@/shared/components/Icon/Icon';
import styles from '../../StudyScreen.module.scss';

type StudyProgressProps = {
  current: number;
  total: number;
  onClose: () => void;
};

const StudyProgress = ({ current, total, onClose }: StudyProgressProps) => {
  const { t } = useI18n();
  const progress = total > 0 ? (Math.min(current + 1, total) / total) * 100 : 0;

  return (
    <div className={styles.studyProgress}>
      <span>{t('studyProgress.label')}</span>

      <span>
        {total > 0 ? Math.min(current + 1, total) : 0} <i>/</i> {total}
      </span>

      <button
        type='button'
        className={`icon-button ${styles.studyClose}`}
        onClick={onClose}
        aria-label={t('study.closeTrainer')}
        title={t('study.closeTrainer')}
      >
        <Icon name='close' size={18} />
      </button>

      <div className={styles.studyProgressTrack}>
        <span style={{ width: `${progress}%` }} />
      </div>
    </div>
  );
};

export default StudyProgress;
