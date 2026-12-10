import type { RefObject } from 'react';
import { gsap, ScrollTrigger, prefersReducedMotion } from '../lib/gsap';
import { useGsapContext } from './useGsapContext';

/**
 * Standard reveal language for inner pages:
 *  - [data-reveal="lines"]  each .line-inner slides up out of its mask
 *  - [data-reveal="rise"]   the element rises 2rem
 *  - [data-reveal="stagger"] its direct children rise one after another
 * Elements in the first viewport animate on load; the rest on scroll.
 */
export function usePageReveal(scope: RefObject<HTMLElement | null>) {
  useGsapContext(scope, () => {
    if (prefersReducedMotion() || !scope.current) return;
    const root = scope.current;

    root.querySelectorAll<HTMLElement>('[data-reveal]').forEach((el) => {
      const kind = el.dataset.reveal;
      const targets =
        kind === 'lines'
          ? el.querySelectorAll('.line-inner')
          : kind === 'stagger'
            ? Array.from(el.children)
            : [el];
      const from = kind === 'lines' ? { yPercent: 110 } : { y: 32, autoAlpha: 0 };
      const to = kind === 'lines' ? { yPercent: 0 } : { y: 0, autoAlpha: 1 };
      gsap.fromTo(targets, from, {
        ...to,
        duration: kind === 'lines' ? 1.2 : 1,
        stagger: kind === 'rise' ? 0 : 0.08,
        delay: Number(el.dataset.delay ?? 0),
        scrollTrigger: { trigger: el, start: 'top 88%', once: true },
      });
    });

    requestAnimationFrame(() => ScrollTrigger.refresh());
  });
}
