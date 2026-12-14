import { useCallback, useEffect, useMemo, useRef, useState, type KeyboardEvent, type PointerEvent as ReactPointerEvent } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import type { Project } from '../../data/projects';
import { useReducedMotion } from '../../hooks/useMediaQuery';
import { ProjectTape } from './ProjectTape';
import { ProjectCaption } from './ProjectCaption';
import { ShelfEngine, type TapeNodes } from './shelfEngine';

const COPIES = 3;

interface Props {
  projects: Project[];
  start?: number;
  onOpen: (project: Project, cover: HTMLElement | null) => void;
  /**
   * Optional scroll-driven entrance. The owner writes `value` (0–1) from its ScrollTrigger and calls
   * `apply`, which the shelf fills in once its engine exists.
   */
  intro?: { current: ShelfIntro };
}

export interface ShelfIntro {
  value: number;
  apply: ((v: number) => void) | null;
}

/**
 * Interactive shelf. Projects stand spine-out; the active one turns to show its cover.
 * Browse with: click a spine, the arrows, ← →, horizontal wheel / trackpad swipe (Shift + wheel
 * too), or drag (mouse and touch). Click the open cover, press Enter or use "View project" to open.
 * Vertical wheel is left to the page so the shelf never traps scrolling.
 */
export function ProjectShelf({ projects, start = 0, onOpen, intro }: Props) {
  const reduced = useReducedMotion();
  const area = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const probe = useRef<HTMLDivElement>(null);
  const tapeEls = useRef<(HTMLButtonElement | null)[]>([]);
  const engine = useRef<ShelfEngine | null>(null);
  const [active, setActive] = useState(start);
  const [dir, setDir] = useState<1 | -1>(1);
  const [settled, setSettled] = useState(true);

  const virtual = useMemo(
    () => Array.from({ length: projects.length * COPIES }, (_, v) => ({ v, project: projects[v % projects.length]! })),
    [projects],
  );

  useEffect(() => {
    if (!stage.current || !probe.current || !area.current) return;
    const nodes: TapeNodes[] = tapeEls.current.slice(0, virtual.length).map((root) => ({
      root: root!,
      spineShade: root!.querySelector<HTMLElement>('[data-shade="spine"]')!,
      coverShade: root!.querySelector<HTMLElement>('[data-shade="cover"]')!,
    }));
    const e = new ShelfEngine({
      stage: stage.current,
      probe: probe.current,
      tapes: nodes,
      count: projects.length,
      start,
      reduced,
      onActive: (i, d) => {
        setActive(i);
        setDir(d);
        nodes.forEach((n) => (n.root.tabIndex = -1));
      },
      onSettled: setSettled,
    });
    engine.current = e;
    if (intro) {
      e.setIntro(intro.current.value);
      intro.current.apply = (v) => e.setIntro(v);
    }

    const ro = new ResizeObserver(() => e.measure());
    ro.observe(area.current);
    const io = new IntersectionObserver(([en]) => (en?.isIntersecting ? e.start() : e.stop()), { rootMargin: '10% 0px' });
    io.observe(area.current);

    // Horizontal wheel only; vertical scrolling stays with the page.
    const el = area.current;
    const onWheel = (ev: WheelEvent) => {
      const dx = ev.shiftKey && Math.abs(ev.deltaX) < 1 ? ev.deltaY : ev.deltaX;
      if (Math.abs(dx) <= Math.abs(ev.deltaY) && !ev.shiftKey) return;
      ev.preventDefault();
      e.wheel(dx);
    };
    el.addEventListener('wheel', onWheel, { passive: false });

    const onMove = (ev: PointerEvent) => e.dragMove(ev.clientX);
    const onUp = () => {
      e.dragEnd();
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
    };
    const onDown = (ev: PointerEvent) => {
      if (ev.button !== 0) return;
      if ((ev.target as Element).closest('[data-shelf-control]')) return;
      e.dragStart(ev.clientX);
      window.addEventListener('pointermove', onMove);
      window.addEventListener('pointerup', onUp);
      window.addEventListener('pointercancel', onUp);
    };
    el.addEventListener('pointerdown', onDown);

    return () => {
      el.removeEventListener('wheel', onWheel);
      el.removeEventListener('pointerdown', onDown);
      onUp();
      ro.disconnect();
      io.disconnect();
      e.destroy();
      if (intro) intro.current.apply = null;
      engine.current = null;
    };
    // The engine is rebuilt only if the list or motion preference changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [virtual, reduced]);

  const openActive = useCallback(() => {
    const e = engine.current;
    if (!e) return;
    e.snap();
    const tape = e.openTape();
    onOpen(projects[active]!, tape?.querySelector<HTMLElement>('.shelf-cover') ?? null);
  }, [active, onOpen, projects]);

  const onTapeClick = (v: number) => {
    const e = engine.current;
    if (!e) return;
    if (e.clickTape(v)) openActive();
  };

  const onKey = (ev: KeyboardEvent<HTMLDivElement>) => {
    const e = engine.current;
    if (!e) return;
    if (ev.key === 'ArrowRight') {
      ev.preventDefault();
      e.next();
    } else if (ev.key === 'ArrowLeft') {
      ev.preventDefault();
      e.prev();
    } else if ((ev.key === 'Enter' || ev.key === ' ') && ev.target === ev.currentTarget) {
      ev.preventDefault();
      openActive();
    }
  };

  // Cursor: "Open" over the settled cover, "Drag" elsewhere on the shelf.
  const onPointerMove = (ev: ReactPointerEvent<HTMLDivElement>) => {
    const e = engine.current;
    if (!e) return;
    e.pointer(ev.clientX, ev.clientY);
    const over = e.overCover;
    area.current!.dataset.cursor = over ? 'open' : 'drag';
    tapeEls.current.forEach((t) => {
      if (t) t.dataset.cursor = over && t.dataset.open === 'true' ? 'open' : 'link';
    });
  };

  const project = projects[active]!;

  return (
    <div className="shelf relative">
      <div
        ref={area}
        role="region"
        aria-roledescription="carousel"
        aria-label="Selected projects shelf. Use left and right arrow keys to browse, Enter to open."
        tabIndex={0}
        onKeyDown={onKey}
        onPointerMove={onPointerMove}
        onPointerLeave={() => engine.current?.pointerOut()}
        data-cursor="drag"
        className="shelf-area relative select-none outline-none focus-visible:outline-[length:var(--focus-w)] focus-visible:outline-offset-[calc(var(--focus-w)*-1)] focus-visible:outline-cobalt"
      >
        <div ref={probe} aria-hidden="true" className="pointer-events-none absolute h-[var(--H)] w-0 opacity-0" />
        <div ref={stage} className="shelf-stage-wrap">
          <div className="shelf-stage">
            {virtual.map(({ v, project: p }) => (
              <ProjectTape
                key={v}
                ref={(el) => {
                  tapeEls.current[v] = el;
                }}
                project={p}
                onClick={() => onTapeClick(v)}
                onHover={(on) => engine.current?.hover(v, on)}
              />
            ))}
          </div>
        </div>
      </div>

      <div className="wrap relative mt-2 grid grid-cols-[auto_1fr_auto] items-start gap-4">
        <button
          type="button"
          data-shelf-control
          onClick={() => engine.current?.prev()}
          aria-label="Previous project"
          className="grid size-11 place-items-center border border-ink/25 transition-colors hover:border-ink hover:bg-ink hover:text-bone"
          data-cursor="link"
        >
          <ArrowLeft aria-hidden="true" className="size-4" strokeWidth={1.5} />
        </button>
        <div className="flex flex-col items-center gap-5">
          <ProjectCaption project={project} dir={dir} index={active} total={projects.length} />
          <button
            type="button"
            data-shelf-control
            onClick={openActive}
            className={`label inline-flex h-9 items-center gap-2 border border-cobalt px-3 text-cobalt transition-[background-color,color,opacity] duration-300 hover:bg-cobalt hover:text-white ${
              settled ? 'opacity-100' : 'opacity-40'
            }`}
            data-cursor="link"
          >
            View project
          </button>
        </div>
        <button
          type="button"
          data-shelf-control
          onClick={() => engine.current?.next()}
          aria-label="Next project"
          className="grid size-11 place-items-center border border-ink/25 transition-colors hover:border-ink hover:bg-ink hover:text-bone"
          data-cursor="link"
        >
          <ArrowRight aria-hidden="true" className="size-4" strokeWidth={1.5} />
        </button>
      </div>
    </div>
  );
}
