import { prefersReducedMotion } from '../lib/motion';
import { useSyncExternalStore } from 'react';

/** Subscribes to a media query without an extra render on mount. */
export function useMediaQuery(query: string): boolean {
  return useSyncExternalStore(
    (onChange) => {
      const mql = window.matchMedia(query);
      mql.addEventListener('change', onChange);
      return () => mql.removeEventListener('change', onChange);
    },
    () => window.matchMedia(query).matches,
    () => false,
  );
}

/** Site motion preference (OS setting unless the visitor overrode it). Changing it reloads the page. */
export const useReducedMotion = () => prefersReducedMotion();
export const useFinePointer = () => useMediaQuery('(hover: hover) and (pointer: fine)');
export const useIsDesktop = () => useMediaQuery('(min-width: 768px)');
