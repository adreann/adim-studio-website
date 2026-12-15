import { Strike } from '../components/Strike';
import { prefersReducedMotion } from '../lib/gsap';
import { useRef } from 'react';
import { ArrowDownRight, ArrowUpRight } from 'lucide-react';
import { services, type Service } from '../data/services';
import { projects } from '../data/projects';
import { loops } from '../data/media';
import { usePageReveal } from '../hooks/usePageReveal';
import { SplitLines } from '../components/SplitLines';
import { CTAButton } from '../components/CTAButton';
import { LoopVideo } from '../components/LoopVideo';
import { TransitionLink } from '../components/TransitionLink';
import { CtaBand } from '../components/CtaBand';
import { ProjectThumb } from '../components/portfolio/TapeArt';
import { usePageMeta } from '../hooks/usePageMeta';

function ServiceBlock({ service }: { service: Service }) {
  const related = projects.filter((p) => p.category === service.category).slice(0, 2);

  return (
    <section
      id={service.slug}
      aria-labelledby={`${service.slug}-title`}
      className="hairline scroll-mt-[var(--nav-h)] border-t py-20 md:py-28"
    >
      <div className="grid gap-10 md:grid-cols-12 md:gap-x-[var(--margin)]">
        {/* Left: sticky identity column */}
        <header className="md:col-span-4">
          <div className="md:sticky md:top-[calc(var(--nav-h)+var(--spacing)*8)]">
            <p className="font-mono text-index font-light leading-none tracking-crushed text-cobalt" data-reveal="rise">
              {service.number}
            </p>
            <SplitLines
              id={`${service.slug}-title`}
              as="h2"
              lines={[service.title]}
              className="heading-lg mt-6 max-w-[14ch]"
            />
            {service.note && (
              <p className="label mt-5 inline-block bg-ink px-2 py-1 text-bone" data-reveal="rise">
                <Strike text={service.note} />
              </p>
            )}
            <div className="mt-8" data-reveal="rise">
              <CTAButton to={`/contact?type=${service.slug}`} variant="solid-dark" icon="up-right">
                Enquire about this
              </CTAButton>
            </div>
          </div>
        </header>

        {/* Right: the detail */}
        <div className="md:col-span-8">
          <p className="lede max-w-[46ch]" data-reveal="rise">
            {service.intro}
          </p>

          <div className="relative mt-10 aspect-[16/9] overflow-hidden bg-night" data-reveal="rise">
            <LoopVideo src={loops[service.loop]} className="absolute inset-0 h-full w-full object-cover" />
            <span className="label absolute bottom-4 left-4 text-bone/80">{service.title}</span>
          </div>

          <div className="mt-14 grid gap-12 sm:grid-cols-2">
            <div data-reveal="rise">
              <h3 className="label mb-4 text-muted">What it provides</h3>
              <ul className="hairline divide-y divide-rule border-y">
                {service.provides.map((item) => (
                  <li key={item} className="flex items-baseline gap-3 py-3">
                    <span aria-hidden="true" className="size-1.5 shrink-0 translate-y-[-0.15em] bg-cobalt" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
            <div data-reveal="rise">
              <h3 className="label mb-4 text-muted">You receive</h3>
              <ul className="hairline divide-y divide-rule border-y">
                {service.deliverables.map((item) => (
                  <li key={item} className="flex items-baseline gap-3 py-3">
                    <ArrowDownRight aria-hidden="true" className="size-3.5 shrink-0 text-muted" strokeWidth={1.5} />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="mt-14">
            <h3 className="label mb-5 text-muted" data-reveal="rise">
              How it runs
            </h3>
            <ol className="grid gap-[var(--hairline)] bg-rule sm:grid-cols-2 lg:grid-cols-4" data-reveal="stagger">
              {service.process.map((step, i) => (
                <li key={step.title} className="flex flex-col gap-3 bg-paper p-5 sm:min-h-48">
                  <span className="label text-cobalt">{String(i + 1).padStart(2, '0')}</span>
                  <span className="text-lead font-medium tracking-snug">{step.title}</span>
                  <span className="text-small leading-relaxed text-muted">{step.text}</span>
                </li>
              ))}
            </ol>
          </div>

          {related.length > 0 && (
            <div className="mt-14" data-reveal="rise">
              <div className="mb-5 flex items-baseline justify-between gap-4">
                <h3 className="label text-muted">Related work</h3>
                <TransitionLink
                  to={`/projects?category=${encodeURIComponent(service.category)}`}
                  className="label inline-flex items-center gap-1 text-ink hover:text-cobalt"
                  data-cursor="link"
                >
                  {service.category} archive <ArrowUpRight aria-hidden="true" className="size-3.5" strokeWidth={1.5} />
                </TransitionLink>
              </div>
              <ul className="grid gap-4 sm:grid-cols-2">
                {related.map((p) => (
                  <li key={p.id}>
                    <TransitionLink
                      to={`/projects?category=${encodeURIComponent(p.category)}#${p.id}`}
                      className="group/proj block"
                      data-cursor="link"
                    >
                      <div className="aspect-[16/10] overflow-hidden">
                        <ProjectThumb project={p} />
                      </div>
                      <p className="mt-3 font-medium tracking-snug">{p.title}</p>
                      <p className="label mt-1 text-muted">{p.status === 'placeholder' ? 'Placeholder · open slot' : p.year}</p>
                    </TransitionLink>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

export default function Services() {
  const root = useRef<HTMLDivElement>(null);
  usePageReveal(root);

  usePageMeta('/services');

  return (
    <div ref={root}>
      <div data-nav="dark" className="bg-paper text-ink">
        <header className="wrap grid gap-10 pb-16 pt-[calc(var(--nav-h)+var(--spacing)*16)] md:grid-cols-12 md:pb-24 md:pt-[calc(var(--nav-h)+var(--spacing)*28)]">
          <SplitLines
            as="h1"
            lines={['Five services,', 'one way of', 'working.']}
            className="display md:col-span-8"
            lineClassName="[&:nth-child(2)_.line-inner]:md:pl-[0.9em]"
          />
          <div className="flex flex-col justify-end gap-8 md:col-span-4">
            <p className="lede text-muted" data-reveal="rise">
              Every project is designed and built from scratch in-house, from the first conversation to the
              day it goes live. Pick the service that fits, or tell us what you need.
            </p>
            <nav aria-label="Services on this page" data-reveal="rise">
              <ol className="hairline divide-y divide-rule border-y">
                {services.map((s) => (
                  <li key={s.slug}>
                    <a
                      href={`#${s.slug}`}
                      onClick={(e) => {
                        e.preventDefault();
                        document.getElementById(s.slug)?.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
                        history.replaceState(null, '', `#${s.slug}`);
                      }}
                      className="group/idx flex items-baseline gap-4 py-3 hover:text-cobalt"
                      data-cursor="link"
                    >
                      <span className="label text-muted group-hover/idx:text-cobalt">{s.number}</span>
                      <span className="flex-1">{s.title}</span>
                      <ArrowDownRight
                        aria-hidden="true"
                        className="size-4 transition-transform duration-500 ease-out-expo group-hover/idx:translate-y-0.5"
                        strokeWidth={1.5}
                      />
                    </a>
                  </li>
                ))}
              </ol>
            </nav>
          </div>
        </header>

        <div className="wrap pb-12">
          {services.map((s) => (
            <ServiceBlock key={s.slug} service={s} />
          ))}
        </div>
      </div>

      <CtaBand lines={['Not sure which', 'one you need?']} button="Ask on the contact page" />
    </div>
  );
}
