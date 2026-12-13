import { ArrowUp } from 'lucide-react';
import { hasEmail, navLinks, site, whatsappLink } from '../config/site';
import { services } from '../data/services';
import { TransitionLink } from './TransitionLink';
import { Logo } from './Logo';
import { prefersReducedMotion } from '../lib/gsap';
import { MotionToggle } from './MotionToggle';

/** Minimal footer for inner pages (the homepage keeps exactly three sections and no footer). */
export function Footer() {
  const toTop = () => window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
  const year = new Date().getFullYear();

  return (
    <footer data-nav="light" className="on-night bg-night text-bone">
      <div className="wrap grid grid-cols-2 gap-x-6 gap-y-12 pb-10 pt-20 md:grid-cols-12">
        <div className="col-span-2 md:col-span-5">
          <Logo className="text-bone" />
          <p className="mt-5 max-w-[30ch] text-ash">
            An independent digital studio in {site.location}, designing and building websites for businesses that want to
            stand out.
          </p>
        </div>

        <nav aria-label="Footer" className="md:col-span-2">
          <p className="label mb-4 text-ash">Pages</p>
          <ul className="space-y-2">
            {[...navLinks, { label: 'Contact', to: '/contact' }].map((l) => (
              <li key={l.to}>
                <TransitionLink to={l.to} className="hover:text-cobalt-soft" data-cursor="link">
                  {l.label}
                </TransitionLink>
              </li>
            ))}
          </ul>
        </nav>

        <div className="md:col-span-3">
          <p className="label mb-4 text-ash">Services</p>
          <ul className="space-y-2">
            {services.map((s) => (
              <li key={s.slug}>
                <TransitionLink to={`/services#${s.slug}`} className="hover:text-cobalt-soft" data-cursor="link">
                  {s.title}
                </TransitionLink>
              </li>
            ))}
          </ul>
        </div>

        <div className="col-span-2 md:col-span-2">
          <p className="label mb-4 text-ash">Contact</p>
          <ul className="space-y-2">
            <li>
              <a
                href={whatsappLink(`Hi ${site.name}, I'd like to talk about a website.`)}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-cobalt-soft"
                data-cursor="link"
              >
                WhatsApp
              </a>
            </li>
            <li>
              {hasEmail ? (
                <a href={`mailto:${site.email}`} className="hover:text-cobalt-soft" data-cursor="link">
                  {site.email}
                </a>
              ) : (
                <span className="text-ash">Email · coming soon</span>
              )}
            </li>
            {site.socials.map((s) => (
              <li key={s.label}>
                {s.href ? (
                  <a href={s.href} target="_blank" rel="noopener noreferrer" className="hover:text-cobalt-soft" data-cursor="link">
                    {s.label}
                  </a>
                ) : (
                  <span className="text-ash">{s.label} · coming soon</span>
                )}
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="wrap">
        <div className="hairline flex flex-wrap items-center justify-between gap-4 border-t py-6 text-[0.8125rem] text-ash">
          <span>
            © {year} {site.legalName}. All rights reserved.
          </span>
          <TransitionLink to="/privacy" className="hover:text-bone" data-cursor="link">
            Privacy notice
          </TransitionLink>
          <MotionToggle className="text-ash hover:text-bone" />
          <button
            type="button"
            onClick={toTop}
            className="group/top inline-flex items-center gap-2 text-bone"
            data-cursor="link"
          >
            Back to top
            <span className="grid size-8 place-items-center border border-bone/30 transition-colors duration-500 group-hover/top:border-cobalt group-hover/top:bg-cobalt">
              <ArrowUp
                aria-hidden="true"
                className="size-4 transition-transform duration-500 ease-out-expo group-hover/top:-translate-y-0.5"
                strokeWidth={1.5}
              />
            </span>
          </button>
        </div>
      </div>
    </footer>
  );
}
