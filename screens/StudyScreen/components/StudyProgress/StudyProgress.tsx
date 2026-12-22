import styles from '../../StudyScreen.module.scss';

type StudyProgressProps = {
  current: number;
  total: number;
};

const StudyProgress = ({ current, total }: StudyProgressProps) => {
  const progress = total > 0 ? (Math.min(current + 1, total) / total) * 100 : 0;

  return (
    <div className={styles.studyProgress}>
      <span>ПОВТОРЕННЯ</span>

      <span>
        {Math.min(current + 1, total)} <i>/</i> {total}
      </span>

      <div className={styles.studyProgressTrack}>
        <span style={{ width: `${progress}%` }} />
      </div>
    </div>
  );
};

export default StudyProgress;
