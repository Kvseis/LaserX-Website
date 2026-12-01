'use client';

import Image from 'next/image';
import { motion, useScroll } from 'framer-motion';
import { useRef } from 'react';
import type { AboutCopy } from '@/lib/about-copy';
import { aboutReveal, aboutViewport } from './about-section-motion';
import styles from './AboutPage.module.css';

type StepsProps = { title: string; titles: AboutCopy['process']; details: AboutCopy['processDetails'] };

const images = [
  '/images/process/reference-photo.webp',
  '/images/process/test-patch.webp',
  '/images/process/laser-cleaning.webp',
  '/images/process/final-inspection.webp',
];
const imageReveal = {
  hidden: { opacity: 0.45, y: 22 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.62, delay: 0.09 } },
};

export default function Steps({ title, titles, details }: StepsProps) {
  const timeline = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: timeline, offset: ['start 62%', 'end 62%'] });

  return (
    <section className={styles.process} aria-labelledby="process-title">
      <div className={styles.container}>
        <motion.h2 id="process-title" className={`${styles.stepHeading} ${styles.featureReveal}`}
          variants={aboutReveal} initial="hidden" whileInView="visible" viewport={aboutViewport}>
          {title}
        </motion.h2>
        <div ref={timeline} className={styles.stepTimeline}>
          <div className={styles.stepSpine} aria-hidden="true">
            <motion.span className={styles.stepTrack} style={{ scaleY: scrollYProgress }} />
          </div>
          <ol className={styles.stepList} role="list">
            {titles.map((step, index) => (
              <motion.li key={step} className={styles.stepRow} initial="hidden" whileInView="visible"
                viewport={{ once: true, amount: 0.18 }}>
                <motion.div className={`${styles.stepCopy} ${styles.featureReveal}`} variants={aboutReveal}>
                  <span className={styles.stepNumber} aria-hidden="true">0{index + 1}</span>
                  <h3>{step}</h3>
                  <p className={styles.stepDetail}>{details[index]}</p>
                </motion.div>
                <motion.div className={`${styles.stepImage} ${styles.featureReveal}`} variants={imageReveal}>
                  <Image src={images[index]} alt="" fill sizes="(max-width: 767px) 84vw, (max-width: 1360px) 40vw, 540px" />
                </motion.div>
              </motion.li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
