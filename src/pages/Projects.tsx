import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { PROJECT_CATEGORIES, projects, type Project, type ProjectCategory } from '../data/projects';
import { usePageReveal } from '../hooks/usePageReveal';
import { gsap, prefersReducedMotion } from '../lib/gsap';
import { SplitLines } from '../components/SplitLines';
import { CtaBand } from '../components/CtaBand';
import { ProjectDetail } from '../components/portfolio/ProjectDetail';
import { ProjectThumb } from '../components/portfolio/TapeArt';

type Filter = 'All' | ProjectCategory;

/** Card shapes repeat every four cards so the archive reads as a layout, not a uniform grid. */
const SHAPES = [
  { cell: 'md:col-span-7', media: 'aspect-[16/10]' },
  { cell: 'md:col-span-5 md:mt-24', media: 'aspect-[4/5]' },
  { cell: 'md:col-span-5', media: 'aspect-square' },
  { cell: 'md:col-span-7 md:mt-[-4rem]', media: 'aspect-[16/9]' },
];

function ProjectCard({ project, index, onOpen }: { project: Project; index: number; onOpen: (p: Project, el: HTMLElement | null) => void }) {
  const media = useRef<HTMLDivElement>(null);
  const shape = SHAPES[index % SHAPES.length]!;
  return (
    <li id={project.id} className={`col-span-full scroll-mt-28 ${shape.cell}`} data-card>
      <button
        type="button"
        onClick={() => onOpen(project, media.current)}
        className="group/proj block w-full text-left"
        aria-label={`${project.title}, ${project.category}. View details`}
        data-cursor="open"
      >
        <div ref={media} className={`relative overflow-hidden ${shape.media}`}>
          <ProjectThumb project={project} />
        </div>
        <div className="hairline mt-4 grid grid-cols-[auto_1fr_auto] items-baseline gap-x-4 border-t pt-4">
          <span className="label text-muted">{String(projects.indexOf(project) + 1).padStart(2, '0')}</span>
          <span>
            <span className="heading-md block">{project.title}</span>
            <span className="label mt-2 block text-cobalt">
              {project.category} · {project.status === 'placeholder' ? 'Open slot' : project.year}
            </span>
          </span>
          <ArrowUpRight
            aria-hidden="true"
            className="size-5 transition-transform duration-500 ease-out-expo group-hover/proj:-translate-y-1 group-hover/proj:translate-x-1"
            strokeWidth={1.5}
          />
        </div>
        <p className="mt-3 max-w-[52ch] pl-[calc(2ch+1rem)] text-[0.9375rem] text-muted">{project.description}</p>
        <ul className="mt-4 flex flex-wrap gap-2 pl-[calc(2ch+1rem)]" aria-label="Technologies">
          {project.technologies.map((t) => (
            <li key={t} className="label border border-rule px-2 py-1 text-ink/80">
              {t}
            </li>
          ))}
        </ul>
      </button>
    </li>
  );
}

export default function Projects() {
  const root = useRef<HTMLDivElement>(null);
  const grid = useRef<HTMLOListElement>(null);
  const [params, setParams] = useSearchParams();
  const [open, setOpen] = useState<{ project: Project; origin: HTMLElement | null } | null>(null);
  usePageReveal(root);

  const param = params.get('category');
  const filter: Filter = (PROJECT_CATEGORIES as readonly string[]).includes(param ?? '') ? (param as ProjectCategory) : 'All';
  const visible = useMemo(() => (filter === 'All' ? projects : projects.filter((p) => p.category === filter)), [filter]);

  const counts = useMemo(() => {
    const c: Record<string, number> = { All: projects.length };
    PROJECT_CATEGORIES.forEach((cat) => (c[cat] = projects.filter((p) => p.category === cat).length));
    return c;
  }, []);

  const setFilter = (f: Filter) => {
    const next = new URLSearchParams(params);
    if (f === 'All') next.delete('category');
    else next.set('category', f);
    setParams(next, { replace: true, preventScrollReset: true });
  };

  // Cards rise in whenever the filter changes.
  useLayoutEffect(() => {
    if (!grid.current || prefersReducedMotion()) return;
    const tween = gsap.fromTo(
      grid.current.querySelectorAll('[data-card]'),
      { y: 40, autoAlpha: 0 },
      { y: 0, autoAlpha: 1, duration: 0.9, stagger: 0.06 },
    );
    return () => {
      tween.kill();
    };
  }, [filter]);

  useEffect(() => {
    document.title = 'Projects — ADIM Studio';
  }, []);

  const onOpen = useCallback((project: Project, origin: HTMLElement | null) => setOpen({ project, origin }), []);
  const onClose = useCallback(() => setOpen(null), []);

  return (
    <div ref={root}>
      <section data-nav="dark" aria-labelledby="projects-title" className="paper-grain relative isolate bg-paper pb-24 text-ink md:pb-36">
        <header className="wrap relative z-10 grid gap-8 pb-12 pt-[calc(var(--nav-h)+4rem)] md:grid-cols-12 md:pt-[calc(var(--nav-h)+7rem)]">
          <SplitLines id="projects-title" as="h1" lines={['Project', 'archive']} className="display md:col-span-7" />
          <p className="max-w-[40ch] self-end text-muted md:col-span-4 md:col-start-9" data-reveal="rise">
            Every project ADIM Studio publishes lives here. Right now these are open slots, shown with their own covers
            so you can see the kinds of work the studio takes on. Real case studies replace them as projects launch.
          </p>
        </header>

        <div className="wrap relative z-10">
          <div
            role="group"
            aria-label="Filter projects by category"
            className="hairline sticky top-0 z-20 -mx-[var(--margin)] flex gap-2 overflow-x-auto border-y bg-paper px-[var(--margin)] py-3 [scrollbar-width:none] md:static md:mx-0 md:flex-wrap md:px-0"
          >
            {(['All', ...PROJECT_CATEGORIES] as Filter[]).map((f) => {
              const active = f === filter;
              return (
                <button
                  key={f}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setFilter(f)}
                  className={`label inline-flex h-9 shrink-0 items-center gap-2 border px-3 transition-colors duration-300 ${
                    active ? 'border-ink bg-ink text-bone' : 'border-rule hover:border-ink'
                  }`}
                  data-cursor="link"
                >
                  {f}
                  <span className={active ? 'text-cobalt-soft' : 'text-muted'}>{counts[f]}</span>
                </button>
              );
            })}
          </div>
          <p aria-live="polite" className="sr-only">
            Showing {visible.length} {visible.length === 1 ? 'project' : 'projects'}
            {filter === 'All' ? '' : ` in ${filter}`}.
          </p>

          <ol ref={grid} key={filter} className="mt-14 grid grid-cols-1 gap-x-[var(--margin)] gap-y-16 md:grid-cols-12 md:gap-y-20">
            {visible.map((p, i) => (
              <ProjectCard key={p.id} project={p} index={i} onOpen={onOpen} />
            ))}
          </ol>
        </div>
      </section>

      <CtaBand lines={['Your project', 'could be next.']} button="Start a Project" />
      <ProjectDetail project={open?.project ?? null} origin={open?.origin ?? null} originRotate={0} onClose={onClose} />
    </div>
  );
}
