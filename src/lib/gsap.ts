import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

/** The one ease of the site: fast start, long soft landing. */
export const EASE = 'expo.out';
export const EASE_CSS = 'cubic-bezier(0.16, 1, 0.3, 1)';
export const EASE_IN_OUT = 'power4.inOut';

gsap.defaults({ ease: EASE, duration: 1 });
// Mobile browsers resize the viewport as the URL bar shows and hides; don't re-pin on every change.
ScrollTrigger.config({ ignoreMobileResize: true });


export { prefersReducedMotion } from './motion';
export { gsap, ScrollTrigger };
