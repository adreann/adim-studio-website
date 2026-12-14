import { useLayoutEffect, useRef } from 'react';
import type { Project } from '../../data/projects';
import { EASE_CSS, prefersReducedMotion } from '../../lib/gsap';

/**
 * Caption under the shelf. On change, each line's new text slides in through its mask from the
 * direction of travel while the old text slides out the other way. Quick flicks pass every title
 * through in turn.
 */
function swap(mask: HTMLElement | null, text: string, dir: 1 | -1) {
  if (!mask) return;
  const current = mask.lastElementChild as HTMLElement | null;
  if (current?.textContent === text && !current.dataset.leaving) return;

  const next = document.createElement('span');
  next.className = 'block';
  next.textContent = text;
  const reduced = prefersReducedMotion() || !current;

  if (reduced) {
    mask.replaceChildren(next);
    return;
  }

  next.style.position = 'absolute';
  next.style.inset = '0';
  mask.appendChild(next);
  const opts: KeyframeAnimationOptions = { duration: 650, easing: EASE_CSS, fill: 'both' };
  next.animate([{ transform: `translateY(${dir * 105}%)` }, { transform: 'translateY(0)' }], opts).finished.then(() => {
    // Promote the newest line to flow position so the mask keeps its height.
    if (mask.lastElementChild === next) {
      next.style.position = '';
      next.style.inset = '';
      Array.from(mask.children).forEach((c) => c !== next && c.remove());
    }
  }, () => undefined);

  Array.from(mask.children).forEach((child) => {
    const el = child as HTMLElement;
    if (el === next || el.dataset.leaving) return;
    el.dataset.leaving = '1';
    const from = getComputedStyle(el).transform;
    el.animate([{ transform: from === 'none' ? 'translateY(0)' : from }, { transform: `translateY(${-dir * 105}%)` }], opts)
      .finished.then(() => {
        if (el !== mask.lastElementChild) el.style.visibility = 'hidden';
      }, () => undefined);
  });
}

export function ProjectCaption({ project, dir, index, total }: { project: Project; dir: 1 | -1; index: number; total: number }) {
  const title = useRef<HTMLSpanElement>(null);
  const meta = useRef<HTMLSpanElement>(null);
  const desc = useRef<HTMLSpanElement>(null);
  const count = useRef<HTMLSpanElement>(null);

  useLayoutEffect(() => {
    swap(title.current, project.title, dir);
    swap(meta.current, `${project.category} · ${project.status === 'placeholder' ? 'Open slot' : project.year}`, dir);
    swap(desc.current, project.description, dir);
    swap(count.current, String(index + 1).padStart(2, '0'), dir);
  }, [project, dir, index]);

  return (
    <div aria-live="polite" className="grid w-full justify-items-center gap-3 text-center">
      <span className="sr-only">
        Project {index + 1} of {total}: {project.title}, {project.category}.
        {project.status === 'placeholder' ? ' Placeholder, open for a future project.' : ''}
      </span>
      <div aria-hidden="true" className="flex items-center justify-center gap-2 font-mono text-micro uppercase tracking-caps text-muted">
        <span ref={count} className="relative block overflow-hidden" />
        <span>/ {String(total).padStart(2, '0')}</span>
      </div>
      <span
        ref={title}
        aria-hidden="true"
        className="relative block w-full max-w-192 [text-wrap:balance] overflow-hidden text-caption-title font-medium leading-[1.05] tracking-heading-lg"
      />
      <span ref={meta} aria-hidden="true" className="label relative block w-full max-w-192 [text-wrap:balance] overflow-hidden text-cobalt" />
      <span
        ref={desc}
        aria-hidden="true"
        className="relative block min-h-[3.1em] w-full max-w-136 overflow-hidden text-small leading-[1.55] text-muted"
      />
    </div>
  );
}
