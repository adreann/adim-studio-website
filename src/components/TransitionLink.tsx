import { forwardRef, type AnchorHTMLAttributes, type MouseEvent } from 'react';
import { Link } from 'react-router-dom';
import { useTransitionNavigate } from './PageTransition';

type Props = AnchorHTMLAttributes<HTMLAnchorElement> & { to: string };

/** An internal link that plays the page curtain. Modified clicks (new tab etc.) behave normally. */
export const TransitionLink = forwardRef<HTMLAnchorElement, Props>(function TransitionLink(
  { to, onClick, ...rest },
  ref,
) {
  const go = useTransitionNavigate();

  const handle = (e: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(e);
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    go(to);
  };

  return <Link ref={ref} to={to} onClick={handle} {...rest} />;
});
