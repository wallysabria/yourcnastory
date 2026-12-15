import Image from 'next/image';
import { AwardCalculator } from './award-calculator';
import copy from '@/content/ui/train-and-gain-alt-1-hero.json';
import styles from './train-and-gain-alt-hero.module.css';
export function TrainAndGainAltHero() {
  return (
    <section className={styles.hero} aria-labelledby="alt-1-hero-title" data-alt-1-hero>
      <div className={styles.overlay} data-alt-1-background-overlay aria-hidden="true" />
      <div className={styles.grid}>
        <div className={styles.copy}>
          <p className={styles.eyebrow}>{copy.eyebrow}</p>
          <h1 id="alt-1-hero-title">{copy.title}</h1>
          <p className={styles.description}>{copy.description}</p>
          <div className={styles.proof} aria-label={copy.proofLabel}>
            <strong>{copy.proofAmount}</strong>
            <p>
              {copy.proof}
              <small>{copy.proofDetail}</small>
            </p>
          </div>
          <figure className={styles.story}>
            <Image
              src="/images/content/the-pine-at-placerville-v2-300x200-de419782.png"
              alt=""
              className={styles.photo}
              width={120}
              height={80}
              sizes="120px"
            />
            <figcaption>
              <span className={styles.result}>{copy.result}</span>
              <blockquote className={styles.quote}>“{copy.quote}”</blockquote>
              <p>
                {copy.author}
                <small>{copy.facility}</small>
              </p>
            </figcaption>
          </figure>
        </div>
        <AwardCalculator embedded />
      </div>
    </section>
  );
}
