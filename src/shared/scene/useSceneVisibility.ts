import { useEffect, useRef, useState } from 'react';

export function useSceneVisibility() {
  const target = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!target.current) return;
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    let intersects = false;
    const update = () => setVisible(intersects && !motion.matches && !document.hidden);
    const observer = new IntersectionObserver(([entry]) => {
      intersects = entry.isIntersecting;
      update();
    });

    observer.observe(target.current);
    motion.addEventListener('change', update);
    document.addEventListener('visibilitychange', update);
    return () => {
      observer.disconnect();
      motion.removeEventListener('change', update);
      document.removeEventListener('visibilitychange', update);
    };
  }, []);

  return { target, visible };
}

/**
 * True once the screen has been open for `delay` ms and the browser is idle,
 * so a decorative scene starts after the screen's entrance instead of
 * competing with it.
 */
export function useSettled(delay = 700) {
  const [settled, setSettled] = useState(false);
  useEffect(() => {
    let idle: number | undefined;
    const request = (window as Partial<Window>).requestIdleCallback;
    const timer = window.setTimeout(() => {
      if (request) idle = request.call(window, () => setSettled(true), { timeout: 1500 });
      else setSettled(true);
    }, delay);
    return () => {
      window.clearTimeout(timer);
      if (idle !== undefined) window.cancelIdleCallback?.(idle);
    };
  }, [delay]);
  return settled;
}
