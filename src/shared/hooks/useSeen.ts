import { useCallback, useState } from 'react';

/**
 * True once the element has come within `margin` of the screen. Use it to
 * hold back below-the-fold pictures until the player is about to see them.
 * Background images ignore `loading="lazy"`, so this is how they wait.
 */
export function useSeen<T extends Element>(margin = '320px') {
  const [seen, setSeen] = useState(() => typeof IntersectionObserver === 'undefined');
  const ref = useCallback((node: T | null) => {
    if (!node || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) { setSeen(true); observer.disconnect(); }
    }, { rootMargin: margin });
    observer.observe(node);
    return () => observer.disconnect();
  }, [margin]);
  return [ref, seen] as const;
}
