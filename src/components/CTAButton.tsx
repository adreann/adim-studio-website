import { useRef, type MouseEvent, type ReactNode, type Ref } from 'react';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { TransitionLink } from './TransitionLink';
import { useMagnetic } from '../hooks/useMagnetic';

type Variant = 'solid-light' | 'solid-dark' | 'cobalt' | 'outline-light' | 'outline-dark';

const VARIANTS: Record<Variant, string> = {
  'solid-light': 'bg-bone text-ink [--fill:var(--color-cobalt)] [--fill-text:var(--color-white)]',
  'solid-dark': 'bg-ink text-bone [--fill:var(--color-cobalt)] [--fill-text:var(--color-white)]',
  cobalt: 'bg-cobalt text-white [--fill:var(--color-ink)] [--fill-text:var(--color-white)]',
  'outline-light': 'border border-bone/40 text-bone [--fill:var(--color-bone)] [--fill-text:var(--color-ink)]',
  'outline-dark': 'border border-ink/30 text-ink [--fill:var(--color-ink)] [--fill-text:var(--color-bone)]',
};

interface Props {
  children: ReactNode;
  /** Internal route (plays the page transition) … */
  to?: string;
  /** … or a URL: '#id' stays on the page, anything else opens in a new tab. */
  href?: string;
  type?: 'button' | 'submit';
  onClick?: (e: MouseEvent<HTMLElement>) => void;
  disabled?: boolean;
  icon?: 'right' | 'up-right' | 'none';
  variant?: Variant;
  size?: 'md' | 'lg';
  className?: string;
}

/**
 * The site's one button. Hover: a fill wipes up from the bottom while the label rolls to a copy,
 * and the arrow travels out and back in. Magnetic on fine pointers.
 */
export function CTAButton({
  children,
  to,
  href,
  type = 'button',
  onClick,
  disabled,
  icon = 'right',
  variant = 'solid-light',
  size = 'md',
  className = '',
}: Props) {
  const ref = useRef<HTMLElement>(null);
  useMagnetic(ref, 0.18);

  const Icon = icon === 'up-right' ? ArrowUpRight : ArrowRight;
  const cls = [
    'group/btn relative isolate inline-flex items-center gap-3 overflow-hidden whitespace-nowrap font-medium tracking-text',
    'transition-[color] duration-500 ease-out-expo hover:text-[var(--fill-text)] focus-visible:text-[var(--fill-text)]',
    'disabled:pointer-events-none disabled:opacity-50',
    size === 'lg' ? 'h-14 px-7 text-body-lg' : 'h-12 px-5 text-small',
    VARIANTS[variant],
    className,
  ].join(' ');

  const inner = (
    <>
      <span
        aria-hidden="true"
        className="absolute inset-0 -z-10 origin-bottom scale-y-0 bg-[var(--fill)] transition-transform duration-500 ease-out-expo group-hover/btn:scale-y-100 group-focus-visible/btn:scale-y-100"
      />
      <span className="relative block overflow-hidden">
        <span className="block transition-transform duration-500 ease-out-expo group-hover/btn:-translate-y-full">
          {children}
        </span>
        <span
          aria-hidden="true"
          className="absolute inset-0 block translate-y-full transition-transform duration-500 ease-out-expo group-hover/btn:translate-y-0"
        >
          {children}
        </span>
      </span>
      {icon !== 'none' && (
        <span aria-hidden="true" className="relative block size-4 overflow-hidden">
          <Icon
            className="absolute inset-0 size-4 transition-transform duration-500 ease-out-expo group-hover/btn:translate-x-full group-hover/btn:-translate-y-full"
            strokeWidth={1.75}
          />
          <Icon
            className="absolute inset-0 size-4 -translate-x-full translate-y-full transition-transform duration-500 ease-out-expo group-hover/btn:translate-x-0 group-hover/btn:translate-y-0"
            strokeWidth={1.75}
          />
        </span>
      )}
    </>
  );

  if (to)
    return (
      <TransitionLink ref={ref as Ref<HTMLAnchorElement>} to={to} className={cls} data-cursor="link">
        {inner}
      </TransitionLink>
    );
  if (href)
    return (
      <a
        ref={ref as Ref<HTMLAnchorElement>}
        href={href}
        onClick={onClick}
        {...(href.startsWith('#') ? {} : { target: '_blank', rel: 'noopener noreferrer' })}
        className={cls}
        data-cursor="link"
      >
        {inner}
      </a>
    );
  return (
    <button
      ref={ref as Ref<HTMLButtonElement>}
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={cls}
      data-cursor="link"
    >
      {inner}
    </button>
  );
}
