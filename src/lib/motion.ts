/**
 * Motion preference for the whole site.
 *
 * 'auto' follows the operating system (prefers-reduced-motion). Many Windows machines report
 * "reduce" simply because "Animation effects" is switched off, so visitors can override it with the
 * on-page toggle; the choice is remembered. `?motion=on|off|auto` sets it from a link (handy for QA).
 * Changing it reloads the page so every timeline, ScrollTrigger and WebGL scene is rebuilt cleanly.
 */
export type MotionPref = 'auto' | 'on' | 'off';

const KEY = 'adim-motion';
const isPref = (v: unknown): v is MotionPref => v === 'auto' || v === 'on' || v === 'off';

function readPref(): MotionPref {
  if (typeof window === 'undefined') return 'auto';
  try {
    const fromUrl = new URLSearchParams(window.location.search).get('motion');
    if (isPref(fromUrl)) {
      localStorage.setItem(KEY, fromUrl);
      return fromUrl;
    }
    const stored = localStorage.getItem(KEY);
    return isPref(stored) ? stored : 'auto';
  } catch {
    return 'auto';
  }
}

const pref = readPref();

export const motionPref = () => pref;

export const systemPrefersReduced = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export const prefersReducedMotion = () => pref === 'off' || (pref === 'auto' && systemPrefersReduced());

export function setMotionPref(next: MotionPref) {
  try {
    localStorage.setItem(KEY, next);
  } catch {
    /* private mode: the URL parameter below still carries it for this load */
  }
  const url = new URL(window.location.href);
  url.searchParams.set('motion', next);
  window.location.replace(url.toString());
}

if (typeof document !== 'undefined') {
  document.documentElement.classList.toggle('reduce-motion', prefersReducedMotion());
}
