'use client';

import { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';
import type Lenis from 'lenis';

const revealTargets = [
  '[data-motion-reveal]',
  '.results-intro',
  '.result-card',
  '.methods-copy',
  '.comparison-row',
  '.technology-preview-copy > :is(h2, p, ul)',
  '.about-motion h2:not([data-about-text], [data-motion-reveal] *)',
  '.about-motion [data-about-media]',
].join(', ');

export default function SiteMotion() {
  const pathname = usePathname();
  const previousPath = useRef(pathname);

  useEffect(() => {
    const canSmooth = window.matchMedia('(prefers-reduced-motion: no-preference) and (any-pointer: fine)');
    let lenis: Lenis | undefined;
    let disposed = false;

    async function updateSmoothScroll() {
      if (!canSmooth.matches) {
        lenis?.destroy();
        lenis = undefined;
        return;
      }
      const { default: SmoothScroll } = await import('lenis');
      if (disposed || !canSmooth.matches || lenis) return;
      lenis = new SmoothScroll({
        autoRaf: true,
        allowNestedScroll: true,
        lerp: 0.09,
        wheelMultiplier: 1.2,
        virtualScroll: ({ deltaX, deltaY }) => Math.abs(deltaY) >= Math.abs(deltaX),
      });
    }

    // Let keyboard scrolling, link targets, and history restoration take over immediately.
    function cancelWheelMomentum() {
      if (lenis?.isScrolling !== 'smooth') return;
      lenis.stop();
      lenis.start();
    }

    void updateSmoothScroll();
    canSmooth.addEventListener('change', updateSmoothScroll);
    window.addEventListener('click', cancelWheelMomentum, true);
    window.addEventListener('keydown', cancelWheelMomentum, true);
    window.addEventListener('popstate', cancelWheelMomentum);
    return () => {
      disposed = true;
      lenis?.destroy();
      canSmooth.removeEventListener('change', updateSmoothScroll);
      window.removeEventListener('click', cancelWheelMomentum, true);
      window.removeEventListener('keydown', cancelWheelMomentum, true);
      window.removeEventListener('popstate', cancelWheelMomentum);
    };
  }, []);

  useEffect(() => {
    const motion = window.matchMedia('(prefers-reduced-motion: no-preference)');
    const routeChanged = previousPath.current !== pathname;
    previousPath.current = pathname;
    const main = routeChanged && motion.matches && !window.location.hash
      ? document.querySelector('main')
      : null;
    const revealed = new WeakSet<Element>();
    let observer: IntersectionObserver | undefined;

    function observe() {
      observer?.disconnect();
      if (!motion.matches) {
        main?.removeAttribute('data-motion-route');
        for (const target of document.querySelectorAll('[data-motion-visible]')) {
          target.removeAttribute('data-motion-visible');
        }
        return;
      }
      if (!('IntersectionObserver' in window)) return;

      const outside = new WeakSet<Element>();
      observer = new IntersectionObserver((entries, activeObserver) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) {
            outside.add(entry.target);
            continue;
          }
          revealed.add(entry.target);
          if (outside.has(entry.target)) entry.target.setAttribute('data-motion-visible', '');
          activeObserver.unobserve(entry.target);
        }
      });

      for (const target of document.querySelectorAll(revealTargets)) {
        if (revealed.has(target) || target.hasAttribute('data-motion-visible')) continue;
        observer.observe(target);
      }
    }

    main?.setAttribute('data-motion-route', '');
    observe();
    motion.addEventListener('change', observe);
    return () => {
      observer?.disconnect();
      main?.removeAttribute('data-motion-route');
      motion.removeEventListener('change', observe);
    };
  }, [pathname]);

  return null;
}
