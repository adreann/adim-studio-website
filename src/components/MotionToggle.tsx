import { motionPref, prefersReducedMotion, setMotionPref, systemPrefersReduced } from '../lib/motion';

/** Lets visitors override the system motion setting. The choice is remembered and reloads the page. */
export function MotionToggle({ className = '' }: { className?: string }) {
  const reduced = prefersReducedMotion();
  const bySystem = reduced && motionPref() === 'auto' && systemPrefersReduced();
  const state = reduced ? (bySystem ? 'Motion reduced by your system' : 'Motion off') : 'Motion on';

  return (
    <button
      type="button"
      onClick={() => setMotionPref(reduced ? 'on' : 'off')}
      className={`label group/mt inline-flex items-center gap-2 ${className}`}
      aria-label={`${state}. ${reduced ? 'Turn animations on' : 'Turn animations off'}`}
      data-cursor="link"
    >
      <span aria-hidden="true" className={`size-1.5 ${reduced ? 'bg-current opacity-50' : 'bg-cobalt-soft'}`} />
      <span>{state}</span>
      <span aria-hidden="true" className="underline decoration-from-font underline-offset-[var(--underline-offset)] group-hover/mt:no-underline">
        {reduced ? 'Turn on' : 'Turn off'}
      </span>
    </button>
  );
}
