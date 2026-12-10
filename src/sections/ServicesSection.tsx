import { useCallback, useRef, useState } from 'react';
import { loops, ribbonOrder } from '../data/media';
import { useIsDesktop, useReducedMotion } from '../hooks/useMediaQuery';
import { usePageReveal } from '../hooks/usePageReveal';
import { CTAButton } from '../components/CTAButton';
import { LoopVideo } from '../components/LoopVideo';
import { SplitLines } from '../components/SplitLines';
import { ServicesRibbon } from './ServicesRibbon';
import { ServiceCards } from './ServiceCards';
import { ServicesRibbonLite } from './ServicesRibbonLite';
import { gsap } from '../lib/gsap';
import { useGsapContext } from '../hooks/useGsapContext';

const hasWebGL = () => {
  try {
    const c = document.createElement('canvas');
    return !!(c.getContext('webgl2') || c.getContext('webgl'));
  } catch {
    return false;
  }
};

/** Reduced motion: the same idea as a static, swipeable strip of loops. */
function ServicesIntroSimple() {
  return (
    <div className="pb-8 pt-28">
      <div className="wrap">
        <SplitLines
          id="services-title"
          lines={['Design with intent.', 'Built to perform.']}
          className="text-[clamp(2.5rem,11vw,5rem)] font-medium uppercase leading-[0.92] tracking-[-0.055em] text-bone"
          lineClassName="last:text-right"
        />
        <p className="label mt-6 max-w-[24ch] text-ash">Thoughtful design. Custom development. Digital experiences.</p>
      </div>
      <ul
        aria-hidden="true"
        className="mt-12 flex snap-x snap-mandatory gap-3 overflow-x-auto px-[var(--margin)] pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {ribbonOrder.slice(2, 8).map((id, i) => (
          <li
            key={`${id}-${i}`}
            className="relative aspect-video w-[72vw] max-w-[26rem] shrink-0 snap-center overflow-hidden bg-night-2 [transform:perspective(900px)_rotateY(var(--ry))]"
            style={{ ['--ry' as string]: `${(i - 2) * -2}deg` }}
          >
            <LoopVideo src={loops[id]} className="absolute inset-0 h-full w-full object-cover" />
          </li>
        ))}
      </ul>
    </div>
  );
}

export function ServicesSection() {
  const root = useRef<HTMLElement>(null);
  const isDesktop = useIsDesktop();
  const reduced = useReducedMotion();
  const [webglFailed, setWebglFailed] = useState(() => typeof window !== 'undefined' && !hasWebGL());
  const onFail = useCallback(() => setWebglFailed(true), []);
  const mode = reduced ? 'static' : isDesktop && !webglFailed ? 'webgl' : 'lite';

  usePageReveal(root);

  // Closing line drifts in from opposite sides with scroll.
  useGsapContext(root, () => {
    if (reduced) return;
    const masks = gsap.utils.toArray<HTMLElement>('[data-cta="band"] .line-mask', root.current);
    masks.forEach((m, i) => {
      gsap.fromTo(
        m,
        { x: () => (window.innerWidth * (i % 2 ? 10 : -10)) / 100 },
        { x: 0, ease: 'none', scrollTrigger: { trigger: m, start: 'top bottom', end: 'top 55%', scrub: 1, invalidateOnRefresh: true } },
      );
    });
  });

  return (
    <section
      ref={root}
      id="services"
      data-nav="light"
      aria-labelledby="services-title"
      className="on-night relative bg-night text-bone"
    >
      {mode === 'webgl' && <ServicesRibbon onFail={onFail} />}
      {mode === 'lite' && <ServicesRibbonLite />}
      {mode === 'static' && <ServicesIntroSimple />}

      <div className="wrap pb-28 pt-20 md:pb-40 md:pt-28">
        <div className="mb-16 grid gap-6 md:mb-24 md:grid-cols-12">
          <p className="label text-ash md:col-span-3" data-reveal="rise">
            What we do
          </p>
          <p className="lede max-w-[40ch] text-bone/85 md:col-span-6" data-reveal="rise">
            Five ways we help businesses show up well online. Every one is designed and built from scratch for the
            business it serves.
          </p>
        </div>

        <ServiceCards />

        <div data-cta="band" className="hairline mt-28 grid items-end gap-10 border-t pt-12 md:mt-40 md:grid-cols-12">
          <SplitLines
            lines={['Have something in mind?', "Let's build it."]}
            className="heading-xl md:col-span-8"
            lineClassName="[&:last-child_.line-inner]:text-cobalt-soft"
          />
          <div className="md:col-span-4 md:flex md:justify-end" data-reveal="rise">
            <CTAButton to="/contact" variant="solid-light" size="lg" icon="up-right">
              Discuss Your Project
            </CTAButton>
          </div>
        </div>
      </div>
    </section>
  );
}
