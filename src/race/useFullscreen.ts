import { useCallback, useEffect, useState, type RefObject } from 'react';

/** Tela cheia nativa do navegador para um elemento. */
export function useFullscreen(ref: RefObject<HTMLElement>) {
  const [active, setActive] = useState(false);

  useEffect(() => {
    const onChange = () => setActive(document.fullscreenElement === ref.current && !!ref.current);
    document.addEventListener('fullscreenchange', onChange);
    return () => document.removeEventListener('fullscreenchange', onChange);
  }, [ref]);

  const toggle = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    if (document.fullscreenElement) {
      void document.exitFullscreen?.();
    } else {
      void el.requestFullscreen?.().catch(() => undefined);
    }
  }, [ref]);

  return { active, toggle };
}
