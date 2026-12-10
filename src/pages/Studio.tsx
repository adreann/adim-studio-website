import { useEffect, useRef } from 'react';
import { site } from '../config/site';
import { usePageReveal } from '../hooks/usePageReveal';
import { SplitLines } from '../components/SplitLines';
import { CtaBand } from '../components/CtaBand';
import { LoopVideo } from '../components/LoopVideo';
import { loops } from '../data/media';

const PRINCIPLES = [
  {
    title: 'Clarity before decoration.',
    text: 'A visitor should understand what you do and what to do next within seconds. Visual craft serves that, never the other way round.',
  },
  {
    title: 'Made for the business it serves.',
    text: 'No templates. Layout, type and interaction come from your customers, your content and the way you work.',
  },
  {
    title: 'Fast, accessible, maintained.',
    text: 'Quick to load on a phone with a weak signal, usable with a keyboard or screen reader, and easy to keep up to date.',
  },
];

const APPROACH = [
  { n: '01', title: 'Discovery', text: 'Goals, audience and the content you already have. What the site must do, and what it should leave out.' },
  { n: '02', title: 'Planning', text: 'Sitemap, page structure and a timeline you can hold us to.' },
  { n: '03', title: 'Design', text: 'A visual direction first, then every screen and state, reviewed on real devices.' },
  { n: '04', title: 'Development', text: 'Hand-written, typed front-end code on a private preview link you can check any time.' },
  { n: '05', title: 'Launch', text: 'Testing, go-live on your domain, and a handover so you are never locked in.' },
];

const CAPABILITIES = [
  {
    group: 'Design',
    items: ['Interface and UX design', 'Design systems', 'Prototyping in Figma', 'Art direction for the web', 'Accessibility to WCAG 2.2 AA'],
  },
  {
    group: 'Development',
    items: ['React and TypeScript', 'Astro and Vite', 'Tailwind CSS', 'GSAP motion', 'Three.js and WebGL'],
  },
  {
    group: 'Delivery',
    items: ['Hosting and domains', 'SEO foundations', 'Analytics setup', 'Performance tuning', 'Ongoing maintenance'],
  },
];

const DIFFERENT = [
  { k: 'One person, start to finish', v: `You talk to ${site.owner}, the person who designs and builds your site. Nothing gets lost between a salesperson, a designer and a developer.` },
  { k: 'Designed, then engineered', v: 'Design and code are done by the same hands, so what you approve is what ships, down to the motion and the details.' },
  { k: 'Phone first', v: 'Most of your customers will see the site on a phone. Layouts are designed for small screens first, not squeezed down at the end.' },
  { k: 'You own it', v: 'The code, the domain and the accounts are yours. Clear handover notes mean you can take it anywhere.' },
];

export default function Studio() {
  const root = useRef<HTMLDivElement>(null);
  usePageReveal(root);

  useEffect(() => {
    document.title = 'Studio — ADIM Studio';
  }, []);

  return (
    <div ref={root}>
      {/* 1. Introduction */}
      <section data-nav="dark" aria-labelledby="studio-title" className="paper-grain relative isolate bg-paper text-ink">
        <div className="wrap relative z-10 pb-20 pt-[calc(var(--nav-h)+4rem)] md:pb-28 md:pt-[calc(var(--nav-h)+7rem)]">
          <SplitLines
            id="studio-title"
            as="h1"
            lines={['A small independent', 'studio focused on creating', 'thoughtful digital experiences.']}
            className="heading-xl max-w-[22ch] md:max-w-none"
            lineClassName="[&:nth-child(2)_.line-inner]:md:pl-[1.2em] [&:last-child_.line-inner]:text-cobalt"
          />
          <div className="mt-14 grid gap-10 md:mt-20 md:grid-cols-12">
            <p className="label text-muted md:col-span-3" data-reveal="rise">
              {site.location}
            </p>
            <div className="grid gap-6 md:col-span-7 md:grid-cols-2" data-reveal="stagger">
              <p className="lede">
                ADIM Studio is run by {site.owner}, a designer and front-end developer working with small businesses,
                startups and growing brands across Malaysia.
              </p>
              <p className="text-muted">
                The studio sits where design, development and technology meet. Every project is shaped visually and
                engineered properly, so the site looks considered, runs fast and is easy to keep.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Philosophy */}
      <section data-nav="light" aria-labelledby="philosophy-title" className="on-night bg-night py-24 text-bone md:py-36">
        <div className="wrap">
          <div className="grid gap-6 md:grid-cols-12">
            <h2 id="philosophy-title" className="label text-ash md:col-span-3" data-reveal="rise">
              Our philosophy
            </h2>
            <ol className="md:col-span-9">
              {PRINCIPLES.map((p, i) => (
                <li key={p.title} className="hairline grid gap-4 border-t py-10 first:border-t-0 first:pt-0 md:grid-cols-9 md:gap-x-[var(--margin)]">
                  <span className="label text-cobalt-soft md:col-span-1" data-reveal="rise">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <SplitLines as="h3" lines={[p.title]} className="heading-lg md:col-span-5" />
                  <p className="text-ash md:col-span-3 md:pt-2" data-reveal="rise">
                    {p.text}
                  </p>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {/* 3. Design & development approach */}
      <section data-nav="dark" aria-labelledby="approach-title" className="bg-paper py-24 text-ink md:py-36">
        <div className="wrap">
          <div className="grid gap-10 md:grid-cols-12">
            <div className="md:col-span-5">
              <SplitLines id="approach-title" lines={['Design and', 'development,', 'one process.']} className="heading-xl" />
              <p className="mt-8 max-w-[40ch] text-muted" data-reveal="rise">
                Most websites are designed by one person and built by another. Here they are the same job, which means
                fewer handoffs, fewer surprises and decisions made with both in mind.
              </p>
            </div>
            <div className="relative aspect-[4/3] overflow-hidden bg-night md:col-span-6 md:col-start-7" data-reveal="rise">
              <LoopVideo src={loops.network} className="absolute inset-0 h-full w-full object-cover" />
            </div>
          </div>

          <ol className="mt-20 grid gap-px bg-rule md:grid-cols-5" data-reveal="stagger">
            {APPROACH.map((s) => (
              <li key={s.n} className="flex flex-col gap-4 bg-paper py-6 md:min-h-[16rem] md:px-5 md:first:pl-0">
                <span className="font-mono text-[2.5rem] font-light leading-none tracking-[-0.06em] text-cobalt">{s.n}</span>
                <span className="text-[1.25rem] font-medium tracking-[-0.03em]">{s.title}</span>
                <span className="text-[0.9375rem] leading-relaxed text-muted">{s.text}</span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* 4. Technologies & capabilities */}
      <section data-nav="dark" aria-labelledby="capabilities-title" className="hairline border-t bg-paper pb-24 pt-20 text-ink md:pb-36">
        <div className="wrap grid gap-12 md:grid-cols-12">
          <SplitLines id="capabilities-title" lines={['Technologies', '& capabilities']} className="heading-lg md:col-span-4" />
          <div className="grid gap-10 sm:grid-cols-3 md:col-span-8">
            {CAPABILITIES.map((c) => (
              <div key={c.group} data-reveal="rise">
                <h3 className="label mb-4 text-muted">{c.group}</h3>
                <ul className="hairline divide-y divide-rule border-y">
                  {c.items.map((item) => (
                    <li key={item} className="py-3 text-[0.9375rem]">
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. What makes the work different */}
      <section data-nav="dark" aria-labelledby="different-title" className="bg-sheet py-24 text-ink md:py-36">
        <div className="wrap">
          <SplitLines id="different-title" lines={['What makes the', 'work different']} className="heading-xl max-w-[14ch]" />
          <dl className="mt-16 grid gap-x-[var(--margin)] gap-y-14 md:grid-cols-2">
            {DIFFERENT.map((d, i) => (
              <div key={d.k} className={`hairline border-t pt-6 ${i % 2 === 1 ? 'md:mt-24' : ''}`} data-reveal="rise">
                <dt className="heading-md">{d.k}</dt>
                <dd className="mt-4 max-w-[44ch] text-muted">{d.v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* 6. Contact */}
      <CtaBand lines={['Tell us what', "you're building."]} button="Start a Project" />
    </div>
  );
}
