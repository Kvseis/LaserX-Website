'use client';

import { useEffect, useRef, type CSSProperties } from 'react';
import Image from 'next/image';
import type { SiteCopy } from '@/lib/messages/az';
import { filmFrameRate, filmSheets, getFilmConnection, metalSource, usesStaticFilm, woodSource } from './ScrollFilmAssets';
import { createScrollFilmFrames } from './ScrollFilmFrames';
import MotionWords from './MotionWords';
import styles from './ScrollCleaningFilm.module.css';

const metalEnd = 0.396;
const woodStart = 0.55;
const dustStart = 0.32;
const dustEnd = 0.60;
const woodPreloadStart = 0.14;
const dustPreloadStart = 0.22;
const woodCaptionStart = 0.76;
const captionFrameCount = 26;
const metalScrollExtra = 0.48;
const metalScrollDistance = metalEnd + metalScrollExtra;
const woodScrollScale = metalScrollDistance / (1 - woodStart);
const filmScrollLength = woodStart + metalScrollExtra + metalScrollDistance;
const scrollResponseMs = 52;
const mobileFrameWaitMs = 620;
const metalFraming = [[0, .85], [96, .71], [156, .58], [191, .63]] as const;

function clampProgress(value: number) {
  return Math.min(1, Math.max(0, value));
}

function easeBetween(value: number, start: number, end: number) {
  const progress = clampProgress((value - start) / (end - start));
  return progress * progress * (3 - 2 * progress);
}

function metalSubjectX(frame: number) {
  // Follow the laser tip, then settle on the cleaned edge as the tool lifts away.
  for (let index = 1; index < metalFraming.length; index++) {
    const [endFrame, endX] = metalFraming[index];
    if (frame > endFrame) continue;
    const [startFrame, startX] = metalFraming[index - 1];
    return startX + (endX - startX) * (frame - startFrame) / (endFrame - startFrame);
  }
  return metalFraming[metalFraming.length - 1][1];
}

function preloadVideo(video: HTMLVideoElement, source: string) {
  if (video.hasAttribute('src')) return;
  video.preload = 'auto';
  video.src = source;
}

function seekVideo(video: HTMLVideoElement, progress: number) {
  if (!Number.isFinite(video.duration) || video.duration <= 0 || video.seeking) return;
  const lastFrame = Math.max(0, Math.round(video.duration * filmFrameRate) - 1);
  const frame = Math.round(progress * lastFrame);
  // Seek just inside the selected frame to avoid rounding to the previous one.
  const target = (frame + 0.1) / filmFrameRate;
  if (Math.abs(video.currentTime - target) > 0.5 / filmFrameRate) video.currentTime = target;
}

export default function ScrollCleaningFilm({ copy, heroImageId }: { copy: SiteCopy['home']; heroImageId: string }) {
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const woodRef = useRef<HTMLVideoElement>(null);
  const metalRef = useRef<HTMLVideoElement>(null);
  const woodCanvasRef = useRef<HTMLCanvasElement>(null);
  const metalCanvasRef = useRef<HTMLCanvasElement>(null);
  const dustCanvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const stage = stageRef.current;
    const wood = woodRef.current;
    const metal = metalRef.current;
    const woodCanvas = woodCanvasRef.current;
    const metalCanvas = metalCanvasRef.current;
    const dustCanvas = dustCanvasRef.current;
    if (!section || !stage || !wood || !metal || !woodCanvas || !metalCanvas || !dustCanvas) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const narrowViewport = window.matchMedia('(max-width: 760px)');
    const connection = getFilmConnection();
    const heroImage = document.getElementById(heroImageId);
    let heroReady = !(heroImage instanceof HTMLImageElement);
    let frame = 0;
    let isStatic = false;
    let isNear = false;
    let mounted = true;
    let displayedProgress: number | undefined;
    let previousFrameTime = 0;
    let heroScroll = 0;
    let stickyTop = 0;
    let travel = 0;

    const scheduleUpdate = () => {
      if (mounted && isNear && !isStatic && !frame) frame = window.requestAnimationFrame(update);
    };

    const woodFrames = createScrollFilmFrames(woodCanvas, 'wood', scheduleUpdate);
    const metalFrames = createScrollFilmFrames(metalCanvas, 'metal', scheduleUpdate);
    const dustFrames = createScrollFilmFrames(dustCanvas, 'dust', scheduleUpdate);

    const timers = new Set<number>();
    const paintMobileScene = (
      frames: ReturnType<typeof createScrollFilmFrames>,
      canvas: HTMLCanvasElement,
      video: HTMLVideoElement,
      source: string,
    ) => {
      let timer: number | undefined;
      let useVideo = false;

      return (progress: number) => {
        const paintedFrame = frames.paint(progress);
        if (canvas.hasAttribute('data-frame')) {
          if (timer !== undefined) {
            window.clearTimeout(timer);
            timers.delete(timer);
            timer = undefined;
          }
        } else if (useVideo) {
          video.dataset.fallback = '';
          preloadVideo(video, source);
          seekVideo(video, progress);
        } else if (timer === undefined) {
          timer = window.setTimeout(() => {
            if (timer !== undefined) timers.delete(timer);
            useVideo = true;
            scheduleUpdate();
          }, mobileFrameWaitMs);
          timers.add(timer);
        }
        return paintedFrame;
      };
    };

    const paintMobileMetal = paintMobileScene(metalFrames, metalCanvas, metal, metalSource);
    const paintMobileWood = paintMobileScene(woodFrames, woodCanvas, wood, woodSource);

    const warmMobileOpening = () => {
      if (heroReady && !isStatic && narrowViewport.matches && window.scrollY === 0 && !window.location.hash) {
        metalFrames.preload();
      }
    };

    const showDecodedVideo = (event: Event) => {
      const video = event.currentTarget as HTMLVideoElement;
      video.dataset.ready = '';
      scheduleUpdate();
    };

    const measure = () => {
      heroScroll = Number.parseFloat(getComputedStyle(section).getPropertyValue('--hero-scroll')) || 0;
      stickyTop = Number.parseFloat(getComputedStyle(stage).top) || 0;
      travel = (section.offsetHeight - stage.offsetHeight - heroScroll) / filmScrollLength;
      scheduleUpdate();
    };

    const update = (now: number) => {
      frame = 0;
      if (isStatic || !isNear) return;

      // The mobile opening covers the film until scrolling starts. Deep links
      // and short viewports can show the film directly.
      const mobileOpening = narrowViewport.matches && heroScroll > 0;
      if (mobileOpening && window.scrollY <= 0 && displayedProgress === undefined) return;
      const offset = stickyTop - section.getBoundingClientRect().top;
      const approachingFilm = offset >= heroScroll * .25;
      if (!heroReady && !approachingFilm && !narrowViewport.matches) return;
      if ((approachingFilm || mobileOpening) && !section.hasAttribute('data-metal-near')) {
        section.setAttribute('data-metal-near', '');
      }
      const scroll = travel > 0 ? (offset - heroScroll) / travel : 0;
      let filmProgress = scroll - metalScrollExtra;
      if (scroll <= dustStart + metalScrollExtra) {
        filmProgress = scroll * dustStart / (dustStart + metalScrollExtra);
      } else if (filmProgress > woodStart) {
        filmProgress = woodStart + (filmProgress - woodStart) / woodScrollScale;
      }
      const target = clampProgress(filmProgress);
      const previous = displayedProgress ?? target;
      const elapsed = Math.min(now - previousFrameTime, 32);
      const gap = target - previous;
      // Follow native scrolling without carrying an unfinished scene past either edge.
      const progress = target === 0 || target === 1 || Math.abs(gap) < 0.001
        ? target
        : previous + gap * (1 - Math.exp(-elapsed / scrollResponseMs));
      const progressChanged = progress !== displayedProgress;
      displayedProgress = progress;
      previousFrameTime = now;
      if (progress !== target) scheduleUpdate();
      const transition = clampProgress((progress - metalEnd) / (woodStart - metalEnd));
      const metalProgress = clampProgress(progress / metalEnd);
      const woodProgress = clampProgress((progress - woodStart) / (1 - woodStart));
      const dustProgress = clampProgress((progress - dustStart) / (dustEnd - dustStart));
      const dustActive = dustProgress > 0 && dustProgress < 1;
      const veil = 0.88 * easeBetween(transition, 0.16, 0.48) * (1 - easeBetween(transition, 0.52, 0.84));
      const woodCaptionProgress = clampProgress((transition - woodCaptionStart) / (1 - woodCaptionStart));
      const woodTitleOpacity = easeBetween(transition, woodCaptionStart, 1) * (1 - easeBetween(woodProgress, 0.73, 0.91));

      if (progressChanged) {
        section.style.setProperty('--wood-opacity', String(easeBetween(transition, 0.46, 0.54)));
        section.style.setProperty('--dust-veil', String(veil));
        section.style.setProperty('--dust-opacity', dustActive ? '1' : '0');
        section.style.setProperty('--wood-title-opacity', String(woodTitleOpacity));
        section.style.setProperty('--metal-title-opacity', String(1 - easeBetween(transition, 0, 0.42)));
        section.style.setProperty('--film-progress', String(metalProgress));
        section.style.setProperty('--metal-caption-frame', String(Math.round(metalProgress * (filmSheets.metal.frames - 1))));
        section.style.setProperty('--wood-caption-frame', String(Math.round(woodCaptionProgress * captionFrameCount)));
      }

      if (target >= dustPreloadStart && target < dustEnd) dustFrames.preload();
      if (dustActive) dustFrames.paint(dustProgress);
      if (narrowViewport.matches) {
        if (target >= woodPreloadStart && transition === 0) woodFrames.preload();
        if (transition < 1) {
          const paintedFrame = paintMobileMetal(metalProgress);
          if (paintedFrame !== undefined) metalCanvas.style.setProperty('--metal-subject-x', String(metalSubjectX(paintedFrame)));
          if (metal.hasAttribute('data-fallback') && !metalCanvas.hasAttribute('data-frame')) {
            const videoFrame = metal.currentTime * filmFrameRate;
            metal.style.setProperty('--metal-subject-x', String(metalSubjectX(videoFrame)));
          }
        }
        if (transition > 0) paintMobileWood(woodProgress);
      } else {
        if (target >= woodPreloadStart || transition > 0) preloadVideo(wood, woodSource);
        if (transition < 1) {
          preloadVideo(metal, metalSource);
          seekVideo(metal, metalProgress);
        }
        if (transition > 0) seekVideo(wood, woodProgress);
      }
    };

    const syncMode = () => {
      displayedProgress = undefined;
      isStatic = usesStaticFilm(reducedMotion.matches, connection);
      section.dataset.static = String(isStatic);
      section.dataset.media = narrowViewport.matches ? 'frames' : 'video';
      const opening = section.parentElement;
      if (opening?.dataset.initialFilmMode === 'static') delete opening.dataset.initialFilmMode;
      if (isStatic) {
        wood.pause();
        metal.pause();
      }
      measure();
      warmMobileOpening();
    };

    const observer = new IntersectionObserver(([entry]) => {
      isNear = entry.isIntersecting;
      if (!isNear) displayedProgress = undefined;
      scheduleUpdate();
    }, { rootMargin: '160px 0px' });

    const resizeObserver = new ResizeObserver(measure);
    syncMode();
    observer.observe(section);
    resizeObserver.observe(section);
    resizeObserver.observe(stage);
    window.addEventListener('scroll', scheduleUpdate, { passive: true });
    window.addEventListener('resize', scheduleUpdate);
    for (const video of [wood, metal]) {
      video.addEventListener('loadedmetadata', scheduleUpdate);
      video.addEventListener('loadeddata', showDecodedVideo);
      video.addEventListener('seeked', scheduleUpdate);
    }
    reducedMotion.addEventListener('change', syncMode);
    narrowViewport.addEventListener('change', syncMode);
    connection?.addEventListener('change', syncMode);
    if (heroImage instanceof HTMLImageElement) {
      void heroImage.decode().catch(() => {}).then(() => {
        if (!mounted) return;
        heroReady = true;
        warmMobileOpening();
        scheduleUpdate();
      });
    }

    return () => {
      mounted = false;
      observer.disconnect();
      resizeObserver.disconnect();
      for (const timer of timers) window.clearTimeout(timer);
      for (const frames of [metalFrames, woodFrames, dustFrames]) frames.dispose();
      window.cancelAnimationFrame(frame);
      window.removeEventListener('scroll', scheduleUpdate);
      window.removeEventListener('resize', scheduleUpdate);
      for (const video of [wood, metal]) {
        video.removeEventListener('loadedmetadata', scheduleUpdate);
        video.removeEventListener('loadeddata', showDecodedVideo);
        video.removeEventListener('seeked', scheduleUpdate);
      }
      reducedMotion.removeEventListener('change', syncMode);
      narrowViewport.removeEventListener('change', syncMode);
      connection?.removeEventListener('change', syncMode);
    };
  }, [heroImageId]);

  return <section ref={sectionRef} id="proses" className={styles.section}
    style={{ '--film-scroll-length': filmScrollLength } as CSSProperties}
    aria-labelledby="cleaning-film-title" aria-describedby="cleaning-film-disclosure">
    <div ref={stageRef} className={styles.stage}>
      <Image src="/images/laserx-scroll-poster.webp" className={styles.poster} width={1280} height={720}
        alt="" unoptimized fetchPriority="low" />
      <video
        ref={metalRef}
        className={styles.video}
        preload="none"
        muted
        playsInline
        aria-hidden="true"
      />
      <canvas ref={metalCanvasRef} className={styles.video} width={filmSheets.metal.width} height={filmSheets.metal.height} aria-hidden="true" />
      <div className={styles.content}>
        <h2 id="cleaning-film-title" className={styles.heading}><MotionWords text={copy.filmTitle} /></h2>
        <div className={styles.scrollCue} aria-hidden="true">
          <span className={styles.progressTrack}><span className={styles.progressFill} /></span>
          <span>{copy.filmScrollCue} ↓</span>
        </div>
      </div>
      <div className={styles.woodScene}>
        <div className={styles.woodMedia} aria-hidden="true">
          <Image src="/images/laserx-wood-poster.webp" width={1280} height={720} alt="" unoptimized fetchPriority="low" />
          <video ref={woodRef} preload="none" muted playsInline />
          <canvas ref={woodCanvasRef} width={filmSheets.wood.width} height={filmSheets.wood.height} />
        </div>
        <div className={styles.woodCaption}>
          <h2 className={styles.heading}><MotionWords text={copy.woodFilmTitle} /></h2>
        </div>
      </div>
      <div className={styles.dustVeil} aria-hidden="true" />
      <canvas ref={dustCanvasRef} className={styles.dustCloud} width={filmSheets.dust.width} height={filmSheets.dust.height} aria-hidden="true" />
    </div>
    <span id="cleaning-film-disclosure" hidden>{copy.filmDisclosure}</span>
  </section>;
}
