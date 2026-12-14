import { useCallback, useEffect, useLayoutEffect, useRef, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { ArrowUpRight, X } from 'lucide-react';
import type { Project } from '../../data/projects';
import { gsap, prefersReducedMotion } from '../../lib/gsap';
import { CTAButton } from '../CTAButton';
import { TapeCover } from './TapeArt';

interface Props {
  project: Project | null;
  /** Element the sheet grows out of (the open cover). Falls back to the screen centre. */
  origin: HTMLElement | null;
  /** Tilt of the origin, so the sheet straightens as it opens. */
  originRotate?: number;
  onClose: () => void;
}

const OPEN_EASE = 'cubic-bezier(0.76, 0, 0.18, 1)';

/** One line of the sheet, rising out of its own mask. */
function Rise({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <div className={`line-mask ${className}`}>
      <div data-rise className="line-inner">
        {children}
      </div>
    </div>
  );
}

function insetFrom(rect: DOMRect | null) {
  if (!rect) return 'inset(45% 45% 45% 45%)';
  const W = window.innerWidth;
  const H = window.innerHeight;
  return `inset(${rect.top}px ${W - rect.right}px ${H - rect.bottom}px ${rect.left}px)`;
}

/**
 * Full-screen project view. A sheet of paper grows out of the selected cover, straightening from
 * its tilt, then each line of text rises from its own mask.
 */
export function ProjectDetail({ project, origin, originRotate = -4.5, onClose }: Props) {
  const sheet = useRef<HTMLDivElement>(null);
  const closeBtn = useRef<HTMLButtonElement>(null);
  const returnFocus = useRef<HTMLElement | null>(null);
  const closing = useRef(false);
  const open = !!project;

  useLayoutEffect(() => {
    const el = sheet.current;
    if (!el || !project) return;
    closing.current = false;
    returnFocus.current = document.activeElement as HTMLElement | null;
    document.documentElement.style.overflow = 'hidden';
    el.scrollTop = 0;

    const reduced = prefersReducedMotion();
    const rect = origin?.getBoundingClientRect() ?? null;
    el.style.visibility = 'visible';
    el.style.transformOrigin = rect ? `${rect.left + rect.width / 2}px ${rect.top + rect.height / 2}px` : '50% 50%';
    el.getAnimations().forEach((a) => a.cancel());
    el.animate(
      [
        { clipPath: insetFrom(rect), transform: `rotate(${rect ? originRotate : 0}deg)` },
        { clipPath: 'inset(0px 0px 0px 0px)', transform: 'rotate(0deg)' },
      ],
      { duration: reduced ? 1 : 1050, easing: OPEN_EASE, fill: 'both' },
    );
    const lines = el.querySelectorAll('[data-rise]');
    const tween = gsap.fromTo(
      lines,
      { yPercent: 110 },
      { yPercent: 0, duration: reduced ? 0 : 0.9, stagger: 0.06, delay: reduced ? 0 : 0.55 },
    );
    const media = gsap.fromTo(
      el.querySelector('[data-media]'),
      { clipPath: 'inset(50% 50% 50% 50%)' },
      { clipPath: 'inset(0% 0% 0% 0%)', duration: reduced ? 0 : 1.2, delay: reduced ? 0 : 0.45, ease: 'power4.inOut' },
    );
    requestAnimationFrame(() => closeBtn.current?.focus());
    return () => {
      tween.kill();
      media.kill();
    };
    // origin is read once per open
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [project]);

  const close = useCallback(() => {
    const el = sheet.current;
    if (!el || closing.current) return;
    closing.current = true;
    const rect = origin?.isConnected ? origin.getBoundingClientRect() : null;
    const duration = prefersReducedMotion() ? 1 : 850;
    const anim = el.animate(
      [
        { clipPath: 'inset(0px 0px 0px 0px)', transform: 'rotate(0deg)' },
        { clipPath: insetFrom(rect), transform: `rotate(${rect ? originRotate : 0}deg)` },
      ],
      { duration, easing: OPEN_EASE, fill: 'both' },
    );
    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      el.style.visibility = 'hidden';
      el.getAnimations().forEach((a) => a.cancel());
      document.documentElement.style.overflow = '';
      onClose();
      returnFocus.current?.focus({ preventScroll: true });
    };
    // The timer guarantees the close completes even if animation frames are throttled.
    anim.finished.then(finish, finish);
    window.setTimeout(finish, duration + 150);
  }, [origin, originRotate, onClose]);

  // Escape closes; Tab stays inside the sheet.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        close();
        return;
      }
      if (e.key !== 'Tab' || !sheet.current) return;
      const f = sheet.current.querySelectorAll<HTMLElement>('a[href], button:not([disabled])');
      const first = f[0];
      const last = f[f.length - 1];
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
  }, [open, close]);

  useEffect(() => () => void (document.documentElement.style.overflow = ''), []);

  const p = project;

  return createPortal(
    <div
      ref={sheet}
      role="dialog"
      aria-modal="true"
      aria-labelledby="project-detail-title"
      aria-hidden={!open}
      className="invisible fixed inset-0 z-[120] overflow-y-auto bg-sheet text-ink"
      data-nav="dark"
    >
      {p && (
        <div className="wrap grid min-h-full gap-10 pb-14 pt-24 md:grid-cols-12 md:items-center md:gap-[4vw] md:pt-28">
          <button
            ref={closeBtn}
            type="button"
            onClick={close}
            className="label fixed left-[var(--margin)] top-6 z-10 inline-flex h-9 items-center gap-2 border border-ink/80 bg-sheet px-3 hover:bg-ink hover:text-bone"
            data-cursor="link"
          >
            <X aria-hidden="true" className="size-3.5" strokeWidth={1.75} />
            Close
          </button>

          <div className="order-2 md:order-1 md:col-span-6 md:col-start-1">
            <Rise>
              <p className="label flex flex-wrap gap-x-3 text-cobalt">
                <span>{p.category}</span>
                <span aria-hidden="true">/</span>
                <span>{p.status === 'placeholder' ? 'Open slot' : p.year}</span>
              </p>
            </Rise>
            <Rise className="mt-4">
              <h2 id="project-detail-title" className="heading-xl">
                {p.title}
              </h2>
            </Rise>
            {p.status === 'placeholder' && (
              <Rise className="mt-5">
                <p className="label inline-block border border-ink/70 px-2 py-1">Placeholder · not a real client project</p>
              </Rise>
            )}

            <div className="mt-10 grid gap-8 text-body">
              <Rise>
                <h3 className="label mb-2 font-medium text-muted">Overview</h3>
                <p className="max-w-[52ch] leading-relaxed">{p.overview}</p>
              </Rise>
              <Rise>
                <h3 className="label mb-2 font-medium text-muted">Design approach</h3>
                <p className="max-w-[52ch] leading-relaxed">{p.approach}</p>
              </Rise>
              <div className="grid gap-8 sm:grid-cols-2">
                <Rise>
                  <h3 className="label mb-2 font-medium text-muted">Key features</h3>
                  <div>
                    <ul className="space-y-1">
                      {p.features.map((f) => (
                        <li key={f}>{f}</li>
                      ))}
                    </ul>
                  </div>
                </Rise>
                <Rise>
                  <h3 className="label mb-2 font-medium text-muted">Technologies</h3>
                  <div>
                    <ul className="flex flex-wrap gap-2">
                      {p.technologies.map((t) => (
                        <li key={t} className="label border border-rule px-2 py-1">
                          {t}
                        </li>
                      ))}
                    </ul>
                  </div>
                </Rise>
              </div>
            </div>

            <Rise className="mt-10">
              {p.link ? (
                <CTAButton href={p.link} variant="solid-dark" icon="up-right">
                  Visit live site
                </CTAButton>
              ) : (
                <p className="label inline-flex items-center gap-2 text-muted">
                  <ArrowUpRight aria-hidden="true" className="size-3.5" strokeWidth={1.75} />
                  Live link added when the project launches
                </p>
              )}
            </Rise>
          </div>

          <div className="order-1 flex justify-center md:order-2 md:col-span-5 md:col-start-8">
            <div
              data-media
              className="aspect-[474/900] h-[46svh] max-w-full md:h-[min(78vh,calc(var(--spacing)*208))]"
              aria-hidden="true"
            >
              {p.preview ? (
                <img src={p.preview} alt="" className="h-full w-full object-cover" />
              ) : (
                <TapeCover project={p} />
              )}
            </div>
          </div>
        </div>
      )}
    </div>,
    document.body,
  );
}
