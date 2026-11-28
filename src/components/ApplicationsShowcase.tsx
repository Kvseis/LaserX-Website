import { CarFront, Cog, CookingPot, Factory, Flame, HardHat, Landmark, Plane, Ship, Wrench, Zap } from 'lucide-react';
import type { SiteCopy } from '@/lib/messages/az';
import styles from './ApplicationsShowcase.module.css';

const applicationIcons = [
  Wrench, CarFront, Plane, HardHat, Flame, CookingPot,
  Landmark, Cog, Factory, Ship, PipeElbow, Zap,
];

function PipeElbow() {
  return (
    <svg viewBox="0 0 24 24">
      <path d="M6 14h5a4 4 0 0 0 4-4V6M6 19h5a9 9 0 0 0 9-9V6" />
      <rect x="3" y="12" width="3" height="9" rx="1" />
      <rect x="13" y="3" width="9" height="3" rx="1" />
    </svg>
  );
}

export default function ApplicationsShowcase({ id, copy }: {
  id: string;
  copy: SiteCopy['technology'];
}) {
  return <section className={styles.applications} id={id}>
    <div className={styles.sectionIntro} data-motion-reveal><h2>{copy.applicationsTitle[0]}<br /><em>{copy.applicationsTitle[1]}</em></h2><p>{copy.applicationsDescription}</p></div>
    <div className={styles.applicationGrid}>
      {copy.applications.map((title, index) => {
        const Icon = applicationIcons[index];
        return (
          <article key={title} data-motion-reveal>
            <span aria-hidden="true"><Icon /></span>
            <h3>{title}</h3>
          </article>
        );
      })}
    </div>
  </section>;
}
