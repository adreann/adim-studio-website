import { useRef, type ReactNode } from 'react';
import { hasEmail, site, whatsappLink } from '../config/site';
import { usePageReveal } from '../hooks/usePageReveal';
import { usePageMeta } from '../hooks/usePageMeta';
import { SplitLines } from '../components/SplitLines';

const UPDATED = '13 December 2026';

function Block({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="hairline grid gap-4 border-t pt-8 md:grid-cols-12" data-reveal="rise">
      <h2 className="label text-muted md:col-span-4">{title}</h2>
      <div className="flex flex-col gap-4 text-body-lg leading-relaxed md:col-span-8">{children}</div>
    </section>
  );
}

/**
 * Privacy notice for enquiries sent through the site (Malaysia PDPA 2010). Keep it in step with
 * what the site actually does: update it if analytics, cookies or a form service are added.
 */
export default function Privacy() {
  const root = useRef<HTMLDivElement>(null);
  usePageReveal(root);
  usePageMeta('/privacy');

  const contact = (
    <>
      <a href={whatsappLink(`Hi ${site.name}, I have a question about my personal data.`)} target="_blank" rel="noopener noreferrer" className="underline underline-offset-[var(--underline-offset)] hover:text-cobalt">
        WhatsApp ({site.whatsappDisplay})
      </a>
      {hasEmail && (
        <>
          {' '}or email{' '}
          <a href={`mailto:${site.email}`} className="underline underline-offset-[var(--underline-offset)] hover:text-cobalt">
            {site.email}
          </a>
        </>
      )}
    </>
  );

  return (
    <div ref={root} data-nav="dark" className="bg-paper text-ink">
      <section aria-labelledby="privacy-title" className="wrap pb-24 pt-[calc(var(--nav-h)+var(--spacing)*16)] md:pb-36 md:pt-[calc(var(--nav-h)+var(--spacing)*28)]">
        <SplitLines id="privacy-title" as="h1" lines={['Privacy', 'notice']} className="display" />
        <p className="label mt-8 text-muted" data-reveal="rise">
          Last updated {UPDATED}
        </p>

        <div className="mt-16 flex max-w-288 flex-col gap-12">
          <Block title="Who we are">
            <p>
              {site.name} is an independent web design and development studio based in {site.location}. This notice
              explains what happens to the personal details you share with us through this website, in line with
              Malaysia's Personal Data Protection Act 2010.
            </p>
          </Block>

          <Block title="What we collect">
            <p>
              Only what you choose to send us in an enquiry: your name, email address (optional), business name,
              project type, budget range and project description, plus your WhatsApp number if you contact us there.
            </p>
            <p>
              We do not use analytics, advertising trackers or cookies. The site stores one setting in your browser,
              whether animations are on or off, and it never leaves your device.
            </p>
          </Block>

          <Block title="How it reaches us">
            <p>
              The enquiry form does not store anything on our side. When you press &ldquo;Send via WhatsApp&rdquo;,
              WhatsApp opens on your device with your message filled in, and it is only sent if you press send there.
              WhatsApp's own privacy policy applies to messages sent through it.
            </p>
            <p>
              This website is hosted on GitHub Pages. Like most web hosts, GitHub may record technical details such as
              your IP address when pages are loaded, under GitHub's privacy statement.
            </p>
          </Block>

          <Block title="How we use it">
            <p>
              Only to reply to your enquiry and, if we work together, to plan and deliver your project. We never sell
              or rent your details, add you to a mailing list, or share them with anyone except where the law
              requires it.
            </p>
          </Block>

          <Block title="How long we keep it">
            <p>
              Enquiries that do not lead to a project are deleted within 12 months. Details for projects we work on
              are kept for as long as needed for the project, invoicing and our legal obligations.
            </p>
          </Block>

          <Block title="Your rights">
            <p>
              You can ask to see the personal data we hold about you, have it corrected, or have it deleted, and you
              can withdraw your consent at any time. Contact us on {contact} and we will respond within 21 days.
            </p>
          </Block>
        </div>
      </section>
    </div>
  );
}
