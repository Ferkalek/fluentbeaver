import styles from './Footer.module.scss';

const Footer = () => {
  return (
    <footer className={`${styles.pageFooter} ${styles.mainFooter}`}>
      <span>
        FLUENTBEAVER <span className={styles.footerDot}>·</span> ТВОЯ МОВА, ТВОЄ ВІДЧУТТЯ
      </span>
      <span>
        Працює офлайн <span className={styles.footerHeart}>✳</span>
      </span>
    </footer>
  );
};

export default Footer;
