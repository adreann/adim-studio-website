import { useEffect } from 'react';
import { PAGE_META } from '../data/pageMeta';

/** Sets the tab title and meta description for a route from PAGE_META. */
export function usePageMeta(path: keyof typeof PAGE_META) {
  useEffect(() => {
    const meta = PAGE_META[path];
    if (!meta) return;
    document.title = meta.title;
    document.querySelector('meta[name="description"]')?.setAttribute('content', meta.description);
  }, [path]);
}
