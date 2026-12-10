import { useEffect, useRef } from 'react';
import { usePageReveal } from '../hooks/usePageReveal';
import { SplitLines } from '../components/SplitLines';
import { CTAButton } from '../components/CTAButton';

export default function NotFound() {
  const root = useRef<HTMLElement>(null);
  usePageReveal(root);
  useEffect(() => {
    document.title = 'Page not found — ADIM Studio';
  }, []);

  return (
    <section ref={root} data-nav="dark" className="flex min-h-svh flex-col justify-end bg-paper pb-20 text-ink">
      <div className="wrap">
        <p className="label mb-6 text-cobalt" data-reveal="rise">
          404
        </p>
        <SplitLines as="h1" lines={['This page', "doesn't exist."]} className="display" />
        <div className="mt-10 flex flex-wrap gap-3" data-reveal="rise">
          <CTAButton to="/" variant="solid-dark">
            Back to home
          </CTAButton>
          <CTAButton to="/projects" variant="outline-dark">
            See the projects
          </CTAButton>
        </div>
      </div>
    </section>
  );
}
