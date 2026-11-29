'use client';

import { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';

const revealTargets = [
  '[data-motion-reveal]',
  '.results-intro',
  '.result-card',
  '.methods-copy',
  '.comparison-row',
  '.technology-preview-copy > :is(h2, p, ul)',
  '.about-motion h2:not([data-about-text])',
  '.about-motion [data-about-media]',
].join(', ');

export default function SiteMotion() {
  const pathname = usePathname();
  const previousPath = useRef(pathname);

  useEffect(() => {
    const motion = window.matchMedia('(prefers-reduced-motion: no-preference)');
    const routeChanged = previousPath.current !== pathname;
    previousPath.current = pathname;
    const main = routeChanged && motion.matches && !window.location.hash
      ? document.querySelector('main')
      : null;
    let observer: IntersectionObserver | undefined;

    function observe() {
      observer?.disconnect();
      if (!motion.matches) {
        main?.removeAttribute('data-motion-route');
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
          if (outside.has(entry.target)) entry.target.setAttribute('data-motion-visible', '');
          activeObserver.unobserve(entry.target);
        }
      });

      for (const target of document.querySelectorAll(revealTargets)) {
        if (target.hasAttribute('data-motion-visible')) continue;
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
