import Image from 'next/image';
import type { AboutCopy } from '@/lib/about-copy';
import styles from './AboutPage.module.css';

export default function AboutStory({ about }: {
  about: Pick<AboutCopy, 'storyLabel' | 'storyTitle' | 'storyDescription' | 'storyImage'>;
}) {
  return (
    <section className={styles.storySection} aria-labelledby="story-title">
      <div className={`${styles.container} ${styles.story}`}>
        <div className={styles.storyCopy}>
          <p className={styles.eyebrow}>{about.storyLabel}</p>
          <h2 id="story-title">{about.storyTitle}</h2>
          <div className={styles.storyBody}>
            {about.storyDescription.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
          </div>
        </div>
        <figure className={styles.storyFigure}>
          <Image
            src="/images/about-machined-steel.webp"
            alt={about.storyImage.alt}
            width={1440}
            height={1080}
            sizes="(min-width: 1400px) 620px, (min-width: 900px) 46vw, (min-width: 730px) 680px, 93vw"
          />
          <figcaption>{about.storyImage.caption}</figcaption>
        </figure>
      </div>
    </section>
  );
}
