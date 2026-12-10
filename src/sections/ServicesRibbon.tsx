import { useEffect, useRef } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { loops, ribbonOrder } from '../data/media';
import { services } from '../data/services';
import { gsap, ScrollTrigger } from '../lib/gsap';
import { TransitionLink } from '../components/TransitionLink';
import type { SlotRect } from '../lib/ribbon/RibbonScene';

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const smooth = (a: number, b: number, x: number) => {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};

/**
 * Tablet and desktop: the Three.js video ribbon.
 *
 * One pinned, scrubbed GSAP timeline owns the section. A proxy value `p` (0–1) is tweened linearly
 * across the whole pin and handed to the scene, so card positions, camera, grid transition and the
 * DOM layers all come from the same number. scrub: 1 gives the glide; scrolling back reverses every
 * part of it. The scene itself does no easing of its own (smoothing: false).
 *
 *   0.00–0.40  ribbon approaches from deep space, camera dollies in, headline splits apart
 *   0.40–0.58  cards sweep across the frame in a wide arc
 *   0.56–0.86  the six cards in frame peel off into a 3 × 2 grid
 *   0.80–1.00  labels settle under each card, then the pin releases into the service cards
 */
export function ServicesRibbon({ onFail }: { onFail: () => void }) {
  const stage = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const labels = useRef<(HTMLElement | null)[]>([]);

  useEffect(() => {
    let disposed = false;
    let cleanup = () => {};

    import('../lib/ribbon/RibbonScene')
      .then(({ RibbonScene }) => {
        if (disposed || !canvas.current || !stage.current) return;
        let scene: InstanceType<typeof RibbonScene>;
        try {
          scene = new RibbonScene({
            canvas: canvas.current,
            sources: ribbonOrder.map((id) => loops[id]),
            smoothing: false,
            onFrame: (p: number, grid: number, slots: SlotRect[]) => {
              labels.current.forEach((el, i) => {
                const s = slots[i];
                if (!el || !s) return;
                const show = smooth(0.8 + i * 0.01, 0.88 + i * 0.01, p) * (grid > 0.95 ? 1 : 0);
                el.style.transform = `translate3d(${s.x}px, ${s.y + s.h + 12 + (1 - show) * 14}px, 0)`;
                el.style.width = `${s.w}px`;
                el.style.opacity = String(show);
                el.style.pointerEvents = show > 0.9 ? 'auto' : 'none';
                el.tabIndex = show > 0.9 ? 0 : -1;
              });
            },
          });
        } catch {
          onFail(); // No WebGL: the parent swaps in the fallback.
          return;
        }

        const el = stage.current;
        const resize = () => {
          const r = el.getBoundingClientRect();
          scene.resize(r.width, r.height);
        };
        resize();
        const ro = new ResizeObserver(resize);
        ro.observe(el);

        const ctx = gsap.context(() => {
          const proxy = { p: 0 };
          const vw = (n: number) => () => (window.innerWidth * n) / 100;

          // Before the pin: the headline lines slide in from opposite sides as the stage rises.
          gsap.fromTo(
            '[data-rb="in1"]',
            { x: vw(-14) },
            { x: 0, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'top top', scrub: 1, invalidateOnRefresh: true } },
          );
          gsap.fromTo(
            '[data-rb="in2"]',
            { x: vw(14) },
            { x: 0, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'top top', scrub: 1, invalidateOnRefresh: true } },
          );

          const tl = gsap.timeline({
            defaults: { ease: 'none' },
            scrollTrigger: {
              trigger: el,
              start: 'top top',
              end: () => `+=${window.innerHeight * 3.4}`,
              scrub: 1,
              pin: true,
              anticipatePin: 1,
              invalidateOnRefresh: true,
              onRefresh: (self) => {
                scene.setProgress(self.progress);
              },
            },
          });
          tl.to(proxy, { p: 1, duration: 1, onUpdate: () => scene.setProgress(proxy.p) }, 0)
            .to('[data-rb="bar"]', { scaleX: 1, duration: 1 }, 0)
            .to('[data-rb="l1"]', { x: vw(-40), duration: 0.5 }, 0)
            .to('[data-rb="l2"]', { x: vw(40), duration: 0.5 }, 0)
            .to(['[data-rb="l1"]', '[data-rb="l2"]'], { autoAlpha: 0, duration: 0.18 }, 0.2)
            .to('[data-rb="cap"]', { autoAlpha: 0, y: -24, duration: 0.16 }, 0.06)
            .fromTo('[data-rb="count"]', { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.1 }, 0.82);
        }, el);
        // This pin is created after an async import, so later triggers (the shelf) were measured
        // without its spacing. Re-sort into page order and re-measure everything once.
        ScrollTrigger.sort();
        ScrollTrigger.refresh();

        // Render only while the stage is on (or about to be on) screen.
        const io = new IntersectionObserver(([e]) => (e?.isIntersecting ? scene.start() : scene.stop()), {
          rootMargin: '25% 0px',
        });
        io.observe(el);

        cleanup = () => {
          io.disconnect();
          ctx.revert();
          ro.disconnect();
          scene.dispose();
          ScrollTrigger.refresh();
        };
      })
      .catch(onFail);

    return () => {
      disposed = true;
      cleanup();
    };
  }, [onFail]);

  const gridItems = [
    ...services.map((s) => ({ key: s.slug, num: s.number, title: s.title, to: `/services#${s.slug}` })),
    { key: 'yours', num: '06', title: 'Your project', to: '/contact' },
  ];

  return (
    <div ref={stage} className="relative h-svh overflow-hidden bg-night">
      <canvas ref={canvas} aria-hidden="true" className="absolute inset-0 h-full w-full" />

      <h2
        id="services-title"
        className="pointer-events-none absolute inset-0 flex flex-col justify-center px-[var(--margin)] text-[clamp(3rem,1rem+6.2vw,8rem)] font-medium uppercase leading-[0.9] tracking-[-0.055em] text-bone"
      >
        <span data-rb="in1" className="block will-change-transform">
          <span data-rb="l1" className="block will-change-transform md:pl-[6vw]">
            Design with intent.
          </span>
        </span>
        <span data-rb="in2" className="block self-end will-change-transform">
          <span data-rb="l2" className="block text-right will-change-transform md:pr-[4vw]">
            Built to perform.
          </span>
        </span>
      </h2>

      <p
        data-rb="cap"
        className="label pointer-events-none absolute left-[calc(var(--margin)+6vw)] top-[calc(50%+clamp(3rem,1rem+6.2vw,8rem)*1.15)] w-[24ch] leading-relaxed text-ash"
      >
        Thoughtful design. Custom development. Digital experiences.
      </p>

      <ul aria-label="Services" className="absolute inset-0">
        {gridItems.map((item, i) => (
          <li key={item.key}>
            <TransitionLink
              to={item.to}
              ref={(node) => {
                labels.current[i] = node;
              }}
              tabIndex={-1}
              className="group/lbl absolute left-0 top-0 flex items-baseline justify-between gap-3 border-t border-rule-night pt-3 text-bone opacity-0"
              data-cursor="link"
            >
              <span className="flex items-baseline gap-3">
                <span className="label text-ash">{item.num}</span>
                <span className="text-[0.9375rem] tracking-[-0.01em]">{item.title}</span>
              </span>
              <ArrowUpRight
                aria-hidden="true"
                strokeWidth={1.5}
                className="size-4 text-ash transition-transform duration-500 ease-out-expo group-hover/lbl:-translate-y-0.5 group-hover/lbl:translate-x-0.5 group-hover/lbl:text-cobalt-soft"
              />
            </TransitionLink>
          </li>
        ))}
      </ul>

      <div className="wrap pointer-events-none absolute inset-x-0 bottom-0 flex items-center justify-between gap-6 pb-6 text-ash">
        <span className="label">Services · 01—05</span>
        <span data-rb="count" className="label hidden text-bone/70 md:inline">
          Pick a service or keep scrolling
        </span>
        <span aria-hidden="true" className="relative h-px max-w-[18rem] flex-1 bg-rule-night">
          <span data-rb="bar" className="absolute inset-0 origin-left scale-x-0 bg-bone" />
        </span>
      </div>
    </div>
  );
}
