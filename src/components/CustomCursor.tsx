import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { useFinePointer, useReducedMotion } from '../hooks/useMediaQuery';

type State = 'default' | 'link' | 'open' | 'drag' | 'hidden';

const LABELS: Partial<Record<State, string>> = { open: 'Open', drag: 'Drag' };

/**
 * A ring cursor for fine pointers. Elements opt into states with data-cursor="link|open|drag|hidden".
 * Position is written straight to the DOM from one rAF loop, so React never re-renders on move.
 */
export function CustomCursor() {
  const fine = useFinePointer();
  const reduced = useReducedMotion();
  const enabled = fine && !reduced;
  const root = useRef<HTMLDivElement>(null);
  const label = useRef<HTMLSpanElement>(null);
  const { pathname } = useLocation();

  useEffect(() => {
    const el = root.current;
    if (!enabled || !el) return;
    document.documentElement.classList.add('has-cursor');

    let mx = -100;
    let my = -100;
    let x = mx;
    let y = my;
    let last = performance.now();
    let raf = 0;
    let state: State = 'default';
    let visible = false;

    const setState = (s: State) => {
      if (s === state) return;
      state = s;
      el.dataset.state = s;
      if (label.current) label.current.textContent = LABELS[s] ?? '';
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      mx = e.clientX;
      my = e.clientY;
      if (!visible) {
        visible = true;
        x = mx;
        y = my;
        el.style.opacity = '1';
      }
      const target = (e.target as Element | null)?.closest<HTMLElement>('[data-cursor], input, textarea, select');
      if (!target) return setState('default');
      if (target.matches('input, textarea, select')) return setState('hidden');
      setState((target.dataset.cursor as State) ?? 'default');
    };
    const onLeave = () => {
      visible = false;
      el.style.opacity = '0';
    };
    const onDown = () => el.classList.add('is-down');
    const onUp = () => el.classList.remove('is-down');

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const k = 1 - Math.exp(-18 * dt);
      x += (mx - x) * k;
      y += (my - y) * k;
      el.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('pointerleave', onLeave);
    window.addEventListener('pointerdown', onDown);
    window.addEventListener('pointerup', onUp);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerleave', onLeave);
      window.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointerup', onUp);
      document.documentElement.classList.remove('has-cursor');
    };
  }, [enabled]);

  // A route change removes the element under the pointer; reset to default.
  useEffect(() => {
    if (root.current) root.current.dataset.state = 'default';
    if (label.current) label.current.textContent = '';
  }, [pathname]);

  if (!enabled) return null;

  return (
    <div ref={root} aria-hidden="true" data-state="default" className="custom-cursor" style={{ opacity: 0 }}>
      <span className="custom-cursor__ring">
        <span ref={label} className="custom-cursor__label label" />
      </span>
    </div>
  );
}
