import { CTAButton } from './CTAButton';
import { SplitLines } from './SplitLines';

/** Closing call to action for inner pages, on the dark ground. */
export function CtaBand({
  lines = ['Have an idea?', "Let's build it."],
  button = 'Start a Project',
  to = '/contact',
}: {
  lines?: string[];
  button?: string;
  to?: string;
}) {
  return (
    <section data-nav="light" className="on-night bg-night py-24 text-bone md:py-36">
      <div className="wrap grid items-end gap-10 md:grid-cols-12">
        <SplitLines
          lines={lines}
          className="display md:col-span-9"
          lineClassName="[&:last-child_.line-inner]:text-cobalt-soft"
        />
        <div className="md:col-span-3 md:flex md:justify-end" data-reveal="rise">
          <CTAButton to={to} variant="solid-light" size="lg" icon="up-right">
            {button}
          </CTAButton>
        </div>
      </div>
    </section>
  );
}
