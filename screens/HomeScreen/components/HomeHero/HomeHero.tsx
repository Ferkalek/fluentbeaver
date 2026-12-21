import { Button } from '@/shared/components/Button/Button';
import { Icon } from '@/shared/components/Icon/Icon';

import styles from '../../HomeScreen.module.scss';

type HomeHeroProps = {
  onCreateDeck: () => void;
};

const HomeHero = ({ onCreateDeck }: HomeHeroProps) => {
  return (
    <section className={styles.heroRow}>
      <div className={styles.heroCopy}>
        <p className='eyebrow'>
          <span className={styles.eyebrowDot} />
          ТВОЯ ЛЕКСИКА. ТВОЇ ПРАВИЛА.
        </p>

        <h1>
          Слова, що залишаються <span>з тобою.</span>
        </h1>

        <p className={styles.heroText}>
          Збирай власні колоди, вчися у своєму темпі та повертайся до слів навіть без інтернету.
        </p>

        <Button variant='primary' className={styles.heroCta} onClick={onCreateDeck}>
          <Icon name='plus' size={18} />
          Створити колоду
        </Button>
      </div>

      <div className={styles.heroArt} aria-hidden='true'>
        <div className={`${styles.artOrbit} ${styles.orbitOne}`} />
        <div className={`${styles.artOrbit} ${styles.orbitTwo}`} />

        <div className={`${styles.artCard} ${styles.backCard}`}>
          <span className={styles.artCardLabel}>FRANÇAIS · NOM</span>

          <strong>la lumière</strong>

          <span className={styles.artDivider} />

          <span className={styles.artTranslation}>світло</span>
        </div>

        <div className={`${styles.artCard} ${styles.frontCard}`}>
          <span className={styles.artCardLabel}>ENGLISH · VERB</span>

          <strong>to wander</strong>

          <span className={styles.artPhonetic}>/ˈwɒn.dər/</span>

          <span className={styles.artHint}>
            побачити переклад <span>↗</span>
          </span>
        </div>

        <div className={styles.artSpark}>✳</div>
      </div>
    </section>
  );
};

export default HomeHero;
