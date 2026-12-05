'use client';

import { useRef, type ReactNode } from 'react';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(useGSAP, ScrollTrigger);

export default function AboutReveal({ children }: { children: ReactNode }) {
  const root = useRef<HTMLElement>(null);

  useGSAP(() => {
    const media = gsap.matchMedia();
    media.add('(prefers-reduced-motion: no-preference)', () => {
      const statement = root.current?.querySelector('[data-about-text]');
      if (statement) {
        gsap.fromTo(statement.querySelectorAll('[data-about-word]'), { opacity: 0.76 }, {
          opacity: 1,
          stagger: { amount: 0.34 },
          ease: 'none',
          scrollTrigger: { trigger: statement, start: 'top 92%', end: 'top 62%', scrub: 0.4 },
        });
      }

      const storyMedia = root.current?.querySelector('[data-about-media]');
      const image = storyMedia?.querySelector('img');
      const scan = storyMedia?.querySelector('[data-about-scan]');
      if (!storyMedia || !image || !scan) return;

      gsap.timeline({
        scrollTrigger: { trigger: storyMedia, start: 'top 78%', once: true },
      })
        .from(image, { scale: 1.045, duration: 1.3, ease: 'power2.out' }, 0)
        .fromTo(scan, { xPercent: -58 }, { xPercent: 58, duration: 1.05, ease: 'power1.inOut' }, 0)
        .to(scan, { opacity: 0.82, duration: 0.22 }, 0)
        .to(scan, { opacity: 0, duration: 0.24 }, 0.74);
    });
    return () => media.revert();
  }, { scope: root });

  return <main ref={root} className="about-motion">{children}</main>;
}
