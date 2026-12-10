import { useCallback, useRef, useState } from 'react';
import { featuredProjects, projects, type Project } from '../data/projects';
import { usePageReveal } from '../hooks/usePageReveal';
import { CTAButton } from '../components/CTAButton';
import { SplitLines } from '../components/SplitLines';
import { ProjectShelf, type ShelfIntro } from '../components/portfolio/ProjectShelf';
import { gsap } from '../lib/gsap';
import { prefersReducedMotion } from '../lib/motion';
import { useGsapContext } from '../hooks/useGsapContext';
import { ProjectDetail } from '../components/portfolio/ProjectDetail';

export function ProjectsSection() {
  const root = useRef<HTMLElement>(null);
  const [open, setOpen] = useState<{ project: Project; origin: HTMLElement | null } | null>(null);
  const intro = useRef<ShelfIntro>({ value: 1, apply: null });
  usePageReveal(root);

  /**
   * Scroll-scrubbed entrance, from the moment the section rises until it reaches the top: the
   * heading lines close in from opposite sides, the shelf tilts up from the floor, and the tapes
   * slide in, spread out and the active cover swings open. Reverses on the way back up.
   */
  useGsapContext(root, () => {
    if (prefersReducedMotion()) return;
    const proxy = { p: 0 };
    intro.current.value = 0;
    intro.current.apply?.(0);
    const vw = (n: number) => () => (window.innerWidth * n) / 100;
    const masks = gsap.utils.toArray<HTMLElement>('#work-title .line-mask');
    gsap
      .timeline({
        defaults: { ease: 'none' },
        scrollTrigger: { trigger: root.current, start: 'top 85%', end: 'top 8%', scrub: 1, invalidateOnRefresh: true },
      })
      .to(
        proxy,
        {
          p: 1,
          duration: 1,
          onUpdate: () => {
            intro.current.value = proxy.p;
            intro.current.apply?.(proxy.p);
          },
        },
        0,
      )
      .fromTo(masks[0] ?? [], { x: vw(-12) }, { x: 0, duration: 0.8 }, 0)
      .fromTo(masks[1] ?? [], { x: vw(12) }, { x: 0, duration: 0.8 }, 0)
      .fromTo(
        '[data-shelf="wrap"]',
        { rotateX: 26, y: 110, transformPerspective: 1400, transformOrigin: '50% 100%' },
        { rotateX: 0, y: 0, duration: 0.9 },
        0,
      );
  });

  const onOpen = useCallback((project: Project, origin: HTMLElement | null) => setOpen({ project, origin }), []);
  const onClose = useCallback(() => setOpen(null), []);

  return (
    <section
      ref={root}
      id="work"
      data-nav="dark"
      aria-labelledby="work-title"
      className="paper-grain relative isolate overflow-hidden bg-paper pb-16 pt-28 text-ink md:pb-20 md:pt-36"
    >
      <div className="wrap relative z-10 grid gap-6 md:grid-cols-12 md:items-end">
        <SplitLines id="work-title" lines={['Selected', 'projects']} className="heading-xl md:col-span-6" />
        <div className="md:col-span-5 md:col-start-8" data-reveal="rise">
          <p className="max-w-[40ch] text-muted">
            A shelf of work in progress. These are open slots for upcoming projects, each with its own cover, and they
            will be replaced with real case studies as projects launch.
          </p>
          <p className="label mt-4 text-ink/70">Drag, swipe sideways or use ← → to browse</p>
        </div>
      </div>

      <div className="relative z-10 mt-6 md:mt-4" data-shelf="wrap">
        <ProjectShelf
          projects={featuredProjects}
          start={Math.floor(featuredProjects.length / 2)}
          onOpen={onOpen}
          intro={intro}
        />
      </div>

      <div className="wrap relative z-10 mt-14 flex flex-wrap items-center justify-between gap-6 border-t border-rule pt-6">
        <span className="label text-muted">
          Showing {featuredProjects.length} of {projects.length}
        </span>
        <CTAButton to="/projects" variant="solid-dark" icon="up-right">
          View all projects
        </CTAButton>
      </div>

      <ProjectDetail project={open?.project ?? null} origin={open?.origin ?? null} onClose={onClose} />
    </section>
  );
}
