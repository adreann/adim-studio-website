import { useRef } from 'react';
import { loops, ribbonOrder } from '../data/media';
import { services } from '../data/services';
import { gsap } from '../lib/gsap';
import { useGsapContext } from '../hooks/useGsapContext';
import { LoopVideo } from '../components/LoopVideo';
import { TransitionLink } from '../components/TransitionLink';

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

const CARDS = ribbonOrder.slice(2, 8).map((id, i) => {
  const s = services[i];
  return {
    id,
    num: s?.number ?? '06',
    title: s?.title ?? 'Your project',
    to: s ? `/services#${s.slug}` : '/contact',
  };
});

/**
 * Phones (and desktops without WebGL): the ribbon idea in CSS 3D, still driven by scroll.
 * A pinned, scrubbed timeline moves one value along the row of cards; every card's position,
 * turn, depth and opacity is computed from its distance to that value, so the strip curves
 * away on both sides like the 3D ribbon and reverses when scrolling back.
 */
export function ServicesRibbonLite() {
  const root = useRef<HTMLDivElement>(null);

  useGsapContext(root, () => {
    const el = root.current!;
    const cards = gsap.utils.toArray<HTMLElement>('[data-rl="card"]', el);
    const proxy = { o: -1.4 };

    const layout = () => {
      const w = el.clientWidth;
      cards.forEach((card, i) => {
        const r = i - proxy.o;
        const a = Math.abs(r);
        const x = r * w * 0.62;
        const rotY = clamp(-r * 34, -64, 64);
        const z = -a * 150;
        const y = Math.pow(a, 1.35) * 22;
        card.style.transform = `translate3d(${x}px, ${y}px, ${z}px) rotateY(${rotY}deg)`;
        card.style.opacity = String(clamp(1 - (a - 1.6) / 1.2, 0, 1));
        card.style.zIndex = String(100 - Math.round(a * 10));
        const label = card.querySelector<HTMLElement>('[data-rl="label"]');
        if (label) label.style.opacity = String(clamp(1 - a * 1.6, 0, 1));
        card.querySelector('a')?.setAttribute('tabindex', a < 0.5 ? '0' : '-1');
      });
    };
    layout();

    const tl = gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: {
        trigger: el,
        start: 'top top',
        end: () => `+=${window.innerHeight * 2.2}`,
        scrub: 1,
        pin: true,
        anticipatePin: 1,
        invalidateOnRefresh: true,
        onRefresh: layout,
      },
    });
    tl.to(proxy, { o: CARDS.length - 1, duration: 1, onUpdate: layout }, 0)
      .to('[data-rl="l1"]', { x: () => -window.innerWidth * 1.05, duration: 0.6 }, 0)
      .to('[data-rl="l2"]', { x: () => window.innerWidth * 1.05, duration: 0.6 }, 0)
      .to(['[data-rl="l1"]', '[data-rl="l2"]'], { autoAlpha: 0, duration: 0.2 }, 0.3)
      .to('[data-rl="cap"]', { autoAlpha: 0, duration: 0.2 }, 0)
      .to('[data-rl="bar"]', { scaleX: 1, duration: 1 }, 0);
  });

  return (
    <div ref={root} className="relative flex h-svh flex-col overflow-hidden bg-night pt-[calc(var(--nav-h)+var(--spacing)*6)]">
      <div className="wrap">
        <h2
          id="services-title"
          className="text-section font-medium uppercase leading-[0.92] tracking-display text-bone"
        >
          <span data-rl="l1" className="block will-change-transform">
            Design with intent.
          </span>
          <span data-rl="l2" className="block text-right will-change-transform">
            Built to perform.
          </span>
        </h2>
        <p data-rl="cap" className="label mt-4 max-w-[24ch] text-ash">
          Thoughtful design. Custom development. Digital experiences.
        </p>
      </div>

      <ul aria-label="Services" className="relative flex-1 [perspective:var(--perspective-card)]">
        {CARDS.map((c) => (
          <li
            key={c.num}
            data-rl="card"
            className="absolute left-1/2 top-[38%] -ml-[34vw] w-[68vw] -translate-y-1/2 will-change-transform [transform-style:preserve-3d]"
          >
            <TransitionLink to={c.to} className="block" tabIndex={-1}>
              <span className="relative block aspect-video overflow-hidden bg-night-2">
                <LoopVideo src={loops[c.id]} className="absolute inset-0 h-full w-full object-cover" />
              </span>
              <span data-rl="label" className="mt-3 flex items-baseline gap-3 border-t border-rule-night pt-3 text-bone">
                <span className="label text-ash">{c.num}</span>
                <span className="text-small">{c.title}</span>
              </span>
            </TransitionLink>
          </li>
        ))}
      </ul>

      <div className="wrap flex items-center justify-between gap-6 pb-6 text-ash">
        <span className="label">Services · 01—05</span>
        <span aria-hidden="true" className="relative h-[var(--hairline)] max-w-40 flex-1 bg-rule-night">
          <span data-rl="bar" className="absolute inset-0 origin-left scale-x-0 bg-bone" />
        </span>
      </div>
    </div>
  );
}
