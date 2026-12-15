import { Strike } from '../components/Strike';
import { useRef } from 'react';
import { gsap } from '../lib/gsap';
import { useGsapContext } from '../hooks/useGsapContext';
import { prefersReducedMotion } from '../lib/motion';
import { ArrowUpRight } from 'lucide-react';
import { services, type Service } from '../data/services';
import { loops } from '../data/media';
import { TransitionLink } from '../components/TransitionLink';
import { LoopVideo, type LoopVideoHandle } from '../components/LoopVideo';

/**
 * Five cards, five shapes. Each sits on a 12-column grid with its own span, media ratio and
 * arrangement so the set reads as an editorial spread rather than a row of identical boxes.
 */
const LAYOUT: Record<string, { cell: string; media: string; body: string; dir?: 'row' }> = {
  'ui-ux-design': { cell: 'md:col-[1/8] md:row-[1]', media: 'aspect-[16/10]', body: 'md:max-w-136' },
  'custom-website': { cell: 'md:col-[9/13] md:row-[1/3] md:mt-32', media: 'aspect-[4/5]', body: '' },
  'landing-page': { cell: 'md:col-[2/6] md:row-[2] md:mt-20', media: 'aspect-square', body: '' },
  'business-website': {
    cell: 'md:col-[1/13] md:row-[3] md:mt-28',
    media: 'aspect-[16/9]',
    body: 'md:max-w-96',
    dir: 'row',
  },
  'campaign-pages': { cell: 'md:col-[4/13] md:row-[4] md:mt-28', media: 'aspect-[16/9] md:aspect-[21/9]', body: 'md:max-w-144' },
};

function ServiceCard({ service, index }: { service: Service; index: number }) {
  const video = useRef<LoopVideoHandle>(null);
  const layout = LAYOUT[service.slug]!;
  const row = layout.dir === 'row';

  return (
    <li className={`col-span-full ${layout.cell}`} data-sc="card" data-index={index}>
      <TransitionLink
        to={`/services#${service.slug}`}
        className={`group/card block ${row ? 'md:grid md:grid-cols-[7fr_5fr] md:items-end md:gap-[var(--margin)]' : ''}`}
        data-cursor="link"
      >
        <div data-sc="media" className={`relative overflow-hidden bg-night-2 ${layout.media}`}>
          <div data-sc="par" className="absolute inset-x-0 -inset-y-[9%] will-change-transform">
          <LoopVideo
            ref={video}
            src={loops[service.loop]}
            mode="view"
            className="absolute inset-0 h-full w-full scale-[1.06] object-cover opacity-80 transition-[transform,opacity] duration-[1.2s] ease-out-expo group-hover/card:scale-100 group-hover/card:opacity-100"
          />
          </div>
          {/* Frame corners: a quiet detail that tightens on hover. */}
          <span aria-hidden="true" className="pointer-events-none absolute inset-3 transition-[inset] duration-700 ease-out-expo group-hover/card:inset-5">
            <span className="absolute left-0 top-0 size-3 border-l border-t border-bone/50" />
            <span className="absolute right-0 top-0 size-3 border-r border-t border-bone/50" />
            <span className="absolute bottom-0 left-0 size-3 border-b border-l border-bone/50" />
            <span className="absolute bottom-0 right-0 size-3 border-b border-r border-bone/50" />
          </span>
          <span className="label absolute left-5 top-5 text-bone/70">{service.number}</span>
          {service.note && (
            <span className="label absolute right-5 top-5 bg-bone px-2 py-1 text-ink"><Strike text={service.note} /></span>
          )}
        </div>

        <div data-sc="body" className={`mt-5 flex flex-col ${row ? 'md:mt-0 md:justify-between md:py-1' : ''}`}>
          <div className={layout.body}>
            <div className="hairline flex items-start justify-between gap-6 border-t pt-4">
              <h3 className="heading-md max-w-[18ch] text-bone">{service.title}</h3>
              <span
                aria-hidden="true"
                className="grid size-10 shrink-0 place-items-center border border-bone/25 text-bone transition-colors duration-500 ease-out-expo group-hover/card:border-cobalt group-hover/card:bg-cobalt"
              >
                <ArrowUpRight
                  strokeWidth={1.5}
                  className="size-4 transition-transform duration-500 ease-out-expo group-hover/card:rotate-45"
                />
              </span>
            </div>
            <p className="mt-3 max-w-[44ch] text-ash">{service.description}</p>
          </div>
          <span className="label mt-5 inline-flex items-center gap-2 text-bone">
            <span
              aria-hidden="true"
              className="h-[var(--hairline)] w-4 bg-bone transition-[width,background-color] duration-500 ease-out-expo group-hover/card:w-10 group-hover/card:bg-cobalt-soft"
            />
            Explore service
          </span>
        </div>
      </TransitionLink>
    </li>
  );
}

/**
 * Scroll-scrubbed, per card: the frame opens from a smaller window (clip-path), the footage moves at
 * its own depth inside it (parallax), and the text follows a beat later. Scrolling back closes them.
 */
export function ServiceCards() {
  const root = useRef<HTMLOListElement>(null);

  useGsapContext(root, () => {
    if (prefersReducedMotion()) return;
    gsap.utils.toArray<HTMLElement>('[data-sc="card"]', root.current).forEach((card) => {
      const media = card.querySelector('[data-sc="media"]');
      const par = card.querySelector('[data-sc="par"]');
      const body = card.querySelector('[data-sc="body"]');
      gsap.fromTo(
        media,
        { clipPath: 'inset(14% 10% 14% 10%)' },
        { clipPath: 'inset(0% 0% 0% 0%)', ease: 'none', scrollTrigger: { trigger: card, start: 'top bottom', end: 'top 35%', scrub: 1 } },
      );
      gsap.fromTo(
        par,
        { yPercent: -7, scale: 1.12 },
        { yPercent: 7, scale: 1, ease: 'none', scrollTrigger: { trigger: card, start: 'top bottom', end: 'bottom top', scrub: true } },
      );
      gsap.fromTo(
        body,
        { y: 70, autoAlpha: 0.2 },
        { y: 0, autoAlpha: 1, ease: 'none', scrollTrigger: { trigger: card, start: 'top 85%', end: 'top 30%', scrub: 1 } },
      );
    });
  });

  return (
    <ol ref={root} className="grid grid-cols-1 gap-x-[var(--margin)] gap-y-16 md:grid-cols-12 md:gap-y-12">
      {services.map((s, i) => (
        <ServiceCard key={s.slug} service={s} index={i} />
      ))}
    </ol>
  );
}
