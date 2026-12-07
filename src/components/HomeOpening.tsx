'use client';

import { useEffect, useRef, type ReactNode } from 'react';
import { staticFilmConnectionTypes } from './ScrollFilmAssets';
import styles from './HomeOpening.module.css';

const responseMs = 100;
const stickyTailPx = 180;
// The request has no fragment or connection details, so resolve these before the opening paints.
const initialFilmModeScript = `{
  const connection = navigator.connection;
  const mode = connection?.saveData || ${JSON.stringify(staticFilmConnectionTypes)}.includes(connection?.effectiveType)
    ? 'static' : location.hash === '#proses' ? 'anchor' : '';
  if (mode) document.currentScript.parentElement.dataset.initialFilmMode = mode;
}`;

function clampProgress(value: number) {
  return Math.max(0, Math.min(1, value));
}

function easeBetween(value: number, start: number, end: number) {
  const progress = clampProgress((value - start) / (end - start));
  return progress * progress * (3 - 2 * progress);
}

export default function HomeOpening({ hero, children }: { hero: ReactNode; children: ReactNode }) {
  const openingRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const opening = openingRef.current;
    const stage = stageRef.current;
    const track = stage?.parentElement;
    const hero = stage?.firstElementChild;
    if (!opening || !stage || !track || !hero) return;

    let frame = 0;
    let travel = 0;
    let stickyTop = 0;
    let displayedProgress: number | undefined;
    let previousFrameTime = 0;
    let hasPainted = false;

    const update = (now: number) => {
      frame = 0;
      if (!travel) return;

      const offset = stickyTop - opening.getBoundingClientRect().top;
      // Complete the reveal just before the film begins following the scroll.
      const target = clampProgress(offset / (travel * .94));
      const previous = displayedProgress ?? target;
      const elapsed = Math.min(now - previousFrameTime, 34);
      const gap = target - previous;
      const outsideTrack = offset < -stickyTailPx || offset > travel + stickyTailPx;
      const progress = outsideTrack || Math.abs(gap) < .002
        ? target
        : previous + gap * (1 - Math.exp(-elapsed / responseMs));
      previousFrameTime = now;
      if (progress !== target) scheduleUpdate();
      if (progress === displayedProgress) return;
      displayedProgress = progress;
      // The CSS already represents the resting scene on first paint.
      if (!hasPainted && progress === 0) return;
      hasPainted = true;

      const copy = easeBetween(progress, .24, .57);
      const reveal = clampProgress((progress - .59) / .4);
      stage.style.setProperty('--hero-expansion', String(easeBetween(progress, 0, .29)));
      stage.style.setProperty('--hero-cloud', String(easeBetween(progress, .13, .81)));
      stage.style.setProperty('--hero-mist', String(easeBetween(progress, .29, .68)));
      stage.style.setProperty('--hero-copy-exit', String(copy));
      stage.style.setProperty('--hero-reveal', `${10 + reveal * 81}%`);
      stage.style.setProperty('--hero-scene-opacity', String(1 - easeBetween(progress, .88, 1)));
      stage.style.setProperty('--hero-mobile-opacity', String(1 - easeBetween(progress, .55, .96)));
      stage.toggleAttribute('data-hero-copy-hidden', copy === 1);
      stage.toggleAttribute('data-hero-revealing', reveal > 0 && progress < 1);
    };

    const scheduleUpdate = () => {
      if (travel && !frame) frame = window.requestAnimationFrame(update);
    };

    const measure = () => {
      travel = Number.parseFloat(getComputedStyle(opening).getPropertyValue('--hero-scroll')) || 0;
      opening.toggleAttribute('data-hero-transition', travel > 0);
      if (!travel) {
        displayedProgress = undefined;
        return;
      }
      stickyTop = Number.parseFloat(getComputedStyle(stage).top) || 0;
      const stageBox = stage.getBoundingClientRect();
      const heroBox = hero.getBoundingClientRect();
      stage.style.setProperty('--hero-top-edge', `${heroBox.top - stageBox.top}px`);
      stage.style.setProperty('--hero-side-edge', `${heroBox.left - stageBox.left}px`);
      stage.style.setProperty('--hero-bottom-edge', `${stageBox.bottom - heroBox.bottom}px`);
      scheduleUpdate();
    };

    const resizeObserver = new ResizeObserver(measure);
    resizeObserver.observe(track);
    resizeObserver.observe(stage);
    resizeObserver.observe(hero);
    window.addEventListener('scroll', scheduleUpdate, { passive: true });
    window.addEventListener('resize', measure);
    window.addEventListener('hashchange', measure);

    return () => {
      resizeObserver.disconnect();
      window.cancelAnimationFrame(frame);
      window.removeEventListener('scroll', scheduleUpdate);
      window.removeEventListener('resize', measure);
      window.removeEventListener('hashchange', measure);
    };
  }, []);

  return <div ref={openingRef} className={`home-opening ${styles.opening}`} suppressHydrationWarning>
    <div className={styles.track}>
      <div ref={stageRef} className={styles.stage}>{hero}</div>
    </div>
    <script dangerouslySetInnerHTML={{ __html: initialFilmModeScript }} />
    {children}
  </div>;
}
