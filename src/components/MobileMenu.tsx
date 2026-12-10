import { useEffect, useLayoutEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { hasEmail, navLinks, site, whatsappLink } from '../config/site';
import { gsap, EASE_IN_OUT, prefersReducedMotion } from '../lib/gsap';
import { TransitionLink } from './TransitionLink';

const LINKS = [...navLinks, { label: 'Contact', to: '/contact' }] as const;

/** Fullscreen navigation for small screens. Traps focus, closes on Escape and on navigation. */
export function MobileMenu({ open, onClose }: { open: boolean; onClose: () => void }) {
  const root = useRef<HTMLDivElement>(null);
  const tl = useRef<gsap.core.Timeline | null>(null);
  const { pathname } = useLocation();

  useLayoutEffect(() => {
    const el = root.current;
    if (!el) return;
    const reduced = prefersReducedMotion();
    tl.current = gsap
      .timeline({ paused: true })
      .set(el, { visibility: 'visible' })
      .fromTo(
        el,
        { clipPath: 'inset(0% 0% 100% 0%)' },
        { clipPath: 'inset(0% 0% 0% 0%)', duration: reduced ? 0 : 0.7, ease: EASE_IN_OUT },
      )
      .fromTo(
        el.querySelectorAll('.line-inner'),
        { yPercent: 110 },
        { yPercent: 0, duration: reduced ? 0 : 0.9, stagger: 0.05 },
        reduced ? 0 : '-=0.3',
      )
      .fromTo(
        el.querySelectorAll('[data-menu-foot]'),
        { autoAlpha: 0, y: 12 },
        { autoAlpha: 1, y: 0, duration: reduced ? 0 : 0.6 },
        reduced ? 0 : '-=0.6',
      );
    return () => {
      tl.current?.kill();
    };
  }, []);

  useEffect(() => {
    const t = tl.current;
    if (!t) return;
    if (open) {
      t.timeScale(1).play();
      document.documentElement.style.overflow = 'hidden';
      requestAnimationFrame(() => root.current?.querySelector<HTMLElement>('a')?.focus());
    } else {
      t.timeScale(1.6).reverse();
      document.documentElement.style.overflow = '';
    }
  }, [open]);

  // Close if the route changes by any means.
  useEffect(() => {
    onClose();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key !== 'Tab' || !root.current) return;
      const focusable = root.current.querySelectorAll<HTMLElement>('a, button');
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (!first || !last) return;
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  return (
    <div
      ref={root}
      id="mobile-menu"
      role="dialog"
      aria-modal="true"
      aria-label="Menu"
      aria-hidden={!open}
      inert={!open}
      className="on-night invisible fixed inset-0 z-[90] flex flex-col bg-night pt-[var(--nav-h)] text-bone md:hidden"
    >
      <nav aria-label="Mobile" className="wrap flex flex-1 flex-col justify-center">
        <ul className="flex flex-col">
          {LINKS.map((l, i) => {
            const active = l.to === '/' ? pathname === '/' : pathname.startsWith(l.to);
            return (
              <li key={l.to} className="hairline border-b first:border-t">
                <TransitionLink
                  to={l.to}
                  onClick={onClose}
                  aria-current={active ? 'page' : undefined}
                  className="flex items-baseline justify-between py-4"
                >
                  <span className="line-mask">
                    <span className="line-inner text-[clamp(2.5rem,12vw,4rem)] font-medium leading-none tracking-[-0.05em]">
                      {l.label}
                    </span>
                  </span>
                  <span className="line-mask">
                    <span className={`line-inner label ${active ? 'text-cobalt-soft' : 'text-ash'}`}>
                      {String(i + 1).padStart(2, '0')}
                    </span>
                  </span>
                </TransitionLink>
              </li>
            );
          })}
        </ul>
      </nav>
      <div data-menu-foot className="wrap flex flex-col gap-1 pb-8 text-[0.9375rem] text-ash">
        <a href={whatsappLink(`Hi ${site.owner}, I'd like to talk about a website.`)} target="_blank" rel="noopener noreferrer" className="text-bone">
          WhatsApp {site.whatsappDisplay}
        </a>
        {hasEmail && (
          <a href={`mailto:${site.email}`} className="text-bone">
            {site.email}
          </a>
        )}
        <span>{site.location}</span>
      </div>
    </div>
  );
}
