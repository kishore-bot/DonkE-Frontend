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
