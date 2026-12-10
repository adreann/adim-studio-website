import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { navLinks } from '../config/site';
import { gsap, prefersReducedMotion } from '../lib/gsap';
import { TransitionLink } from './TransitionLink';
import { MobileMenu } from './MobileMenu';
import { Logo } from './Logo';

type Tone = 'light' | 'dark';

/** Which tone of nav text the section under the bar needs: sections declare data-nav="light|dark". */
function toneUnderBar(barHeight: number): Tone {
  const y = barHeight / 2;
  const sections = document.querySelectorAll<HTMLElement>('[data-nav]');
  for (const s of sections) {
    const r = s.getBoundingClientRect();
    if (r.top <= y && r.bottom > y) return (s.dataset.nav as Tone) ?? 'dark';
  }
  return 'dark';
}

let firstLoad = true;

export function Navbar() {
  const { pathname } = useLocation();
  const bar = useRef<HTMLElement>(null);
  const [tone, setTone] = useState<Tone>(pathname === '/' ? 'light' : 'dark');
  const [hidden, setHidden] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  // Tone, hide-on-scroll-down and solid background, all from one rAF-throttled scroll handler.
  useEffect(() => {
    let lastY = window.scrollY;
    let raf = 0;
    const update = () => {
      raf = 0;
      const y = window.scrollY;
      const h = bar.current?.offsetHeight ?? 72;
      setTone(toneUnderBar(h));
      setScrolled(y > 24);
      if (Math.abs(y - lastY) > 6) {
        setHidden(y > lastY && y > window.innerHeight * 0.6);
        lastY = y;
      }
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    // Page content mounts after the route changes; measure again once it has.
    const t = window.setTimeout(update, 120);
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      window.clearTimeout(t);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [pathname]);

  // Entrance: last step of the hero sequence on a first visit to the homepage.
  useLayoutEffect(() => {
    if (!bar.current || prefersReducedMotion()) return;
    const items = bar.current.querySelectorAll('[data-nav-item]');
    const delay = firstLoad && pathname === '/' ? 1.45 : 0.15;
    firstLoad = false;
    const tween = gsap.fromTo(items, { yPercent: -120 }, { yPercent: 0, duration: 1.1, stagger: 0.06, delay });
    return () => {
      tween.revert();
    };
    // Only on first mount.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const isLight = tone === 'light' && !open;
  const text = isLight ? 'text-bone' : 'text-ink';
  const bg = scrolled && !open ? (isLight ? 'bg-night' : 'bg-paper') : 'bg-transparent';

  return (
    <>
      <header
        ref={bar}
        className={`fixed inset-x-0 top-0 z-[100] transition-[transform,background-color,color] duration-500 ease-out-expo ${text} ${bg} ${
          hidden && !open ? '-translate-y-full' : 'translate-y-0'
        } ${open ? 'text-bone' : ''}`}
      >
        <nav
          aria-label="Main"
          className="wrap grid h-[var(--nav-h)] grid-cols-[1fr_auto_1fr] items-center"
        >
          <div className="overflow-hidden">
            <TransitionLink to="/" aria-label="ADIM Studio, home" className="inline-block" data-cursor="link">
              <span data-nav-item className="block">
                <Logo />
              </span>
            </TransitionLink>
          </div>

          <ul className="hidden items-center gap-8 md:flex">
            {navLinks.map((l) => {
              const active = l.to === '/' ? pathname === '/' : pathname.startsWith(l.to);
              return (
                <li key={l.to} className="overflow-hidden">
                  <TransitionLink
                    to={l.to}
                    aria-current={active ? 'page' : undefined}
                    className="group/nav relative flex items-center gap-2 py-2 text-[0.9375rem] tracking-[-0.01em]"
                    data-cursor="link"
                  >
                    <span data-nav-item className="flex items-center gap-2">
                      <span
                        aria-hidden="true"
                        className={`size-1.5 bg-cobalt transition-transform duration-500 ease-out-expo ${
                          active ? 'scale-100' : 'scale-0 group-hover/nav:scale-100'
                        }`}
                      />
                      <span className="relative block overflow-hidden">
                        <span className="block transition-transform duration-500 ease-out-expo group-hover/nav:-translate-y-full">
                          {l.label}
                        </span>
                        <span
                          aria-hidden="true"
                          className="absolute inset-0 block translate-y-full transition-transform duration-500 ease-out-expo group-hover/nav:translate-y-0"
                        >
                          {l.label}
                        </span>
                      </span>
                    </span>
                  </TransitionLink>
                </li>
              );
            })}
          </ul>

          <div className="flex justify-end overflow-hidden">
            <span data-nav-item className="flex items-center">
              <TransitionLink
                to="/contact"
                className={`group/talk hidden h-10 items-center gap-2 border px-4 text-[0.9375rem] transition-colors duration-500 ease-out-expo md:inline-flex ${
                  isLight
                    ? 'border-bone/40 hover:border-bone hover:bg-bone hover:text-ink'
                    : 'border-ink/30 hover:border-ink hover:bg-ink hover:text-bone'
                }`}
                data-cursor="link"
              >
                Let&apos;s Talk
                <span aria-hidden="true" className="size-1.5 bg-cobalt" />
              </TransitionLink>
              <button
                type="button"
                onClick={() => setOpen((o) => !o)}
                aria-expanded={open}
                aria-controls="mobile-menu"
                aria-label={open ? 'Close menu' : 'Open menu'}
                className="relative -mr-2 grid size-11 place-items-center md:hidden"
              >
                <Menu
                  aria-hidden="true"
                  strokeWidth={1.5}
                  className={`absolute size-6 transition-[transform,opacity] duration-500 ease-out-expo ${
                    open ? 'rotate-90 scale-50 opacity-0' : 'rotate-0 scale-100 opacity-100'
                  }`}
                />
                <X
                  aria-hidden="true"
                  strokeWidth={1.5}
                  className={`absolute size-6 transition-[transform,opacity] duration-500 ease-out-expo ${
                    open ? 'rotate-0 scale-100 opacity-100' : '-rotate-90 scale-50 opacity-0'
                  }`}
                />
              </button>
            </span>
          </div>
        </nav>
      </header>
      <MobileMenu open={open} onClose={() => setOpen(false)} />
    </>
  );
}
