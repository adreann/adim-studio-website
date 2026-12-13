import {
  createContext,
  useCallback,
  useContext,
  useLayoutEffect,
  useMemo,
  useRef,
  type ReactNode,
} from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { gsap, EASE_IN_OUT, ScrollTrigger, prefersReducedMotion } from '../lib/gsap';

type Go = (to: string) => void;
const TransitionContext = createContext<Go | null>(null);

const PAGE_NAMES: Record<string, string> = {
  '/': 'Home',
  '/projects': 'Projects',
  '/services': 'Services',
  '/studio': 'Studio',
  '/contact': 'Contact',
  '/privacy': 'Privacy',
};

/**
 * Route changes run under a curtain: it rises over the old page, the route swaps while hidden,
 * and it lifts off the new one. Browser back/forward skip the curtain (no click to intercept).
 */
export function PageTransitionProvider({ children }: { children: ReactNode }) {
  const navigate = useNavigate();
  // Router paths exclude the deploy base (e.g. /adim-studio-website on GitHub Pages), so compare
  // against the router's location, not window.location.
  const { pathname: currentPath } = useLocation();
  const here = useRef(currentPath);
  here.current = currentPath;
  const curtain = useRef<HTMLDivElement>(null);
  const label = useRef<HTMLSpanElement>(null);
  const busy = useRef(false);

  const go = useCallback<Go>(
    (to) => {
      const el = curtain.current;
      const target = new URL(to, 'http://router.local');
      const samePage = target.pathname === here.current;

      if (samePage) {
        navigate(to);
        return;
      }
      if (!el || busy.current || prefersReducedMotion()) {
        navigate(to);
        return;
      }

      busy.current = true;
      if (label.current) label.current.textContent = PAGE_NAMES[target.pathname] ?? 'ADIM Studio';
      gsap
        .timeline({
          onComplete: () => {
            busy.current = false;
          },
        })
        .set(el, { visibility: 'visible', clipPath: 'inset(100% 0% 0% 0%)' })
        .to(el, { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.6, ease: EASE_IN_OUT })
        .fromTo(label.current, { yPercent: 110 }, { yPercent: 0, duration: 0.5 }, '-=0.25')
        .add(() => navigate(to))
        // Give the lazy route a frame to mount before lifting.
        .to({}, { duration: 0.15 })
        .to(label.current, { yPercent: -110, duration: 0.4, ease: 'power3.in' })
        .to(el, { clipPath: 'inset(0% 0% 100% 0%)', duration: 0.7, ease: EASE_IN_OUT }, '-=0.15')
        .set(el, { visibility: 'hidden' });
    },
    [navigate],
  );

  const value = useMemo(() => go, [go]);

  return (
    <TransitionContext.Provider value={value}>
      {children}
      <div
        ref={curtain}
        aria-hidden="true"
        className="invisible fixed inset-0 z-[150] flex items-end bg-night p-[var(--margin)] text-bone"
      >
        <span className="line-mask">
          <span ref={label} className="line-inner heading-xl">
            ADIM Studio
          </span>
        </span>
      </div>
      <ScrollManager />
    </TransitionContext.Provider>
  );
}

export function useTransitionNavigate(): Go {
  const go = useContext(TransitionContext);
  if (!go) throw new Error('useTransitionNavigate must be used inside PageTransitionProvider');
  return go;
}

/** Scrolls to the top (or to #hash) on route change and refreshes ScrollTrigger measurements. */
function ScrollManager() {
  const { pathname, hash } = useLocation();

  useLayoutEffect(() => {
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  }, []);

  useLayoutEffect(() => {
    let tries = 0;
    let raf = 0;
    const toHash = () => {
      const el = hash ? document.getElementById(decodeURIComponent(hash.slice(1))) : null;
      if (el) {
        el.scrollIntoView({ block: 'start' });
      } else if (hash && tries++ < 30) {
        // The lazy page may not have rendered yet.
        raf = requestAnimationFrame(toHash);
        return;
      } else {
        window.scrollTo(0, 0);
      }
      ScrollTrigger.refresh();
    };
    toHash();
    return () => cancelAnimationFrame(raf);
  }, [pathname, hash]);

  return null;
}
