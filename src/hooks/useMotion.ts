import { useEffect, useRef } from 'react';
import type { PointerEvent } from 'react';

/** Marks an element data-reveal="in" the first time it scrolls into view. */
export function useReveal<T extends HTMLElement>() {
  const ref = useRef<T>(null);

  useEffect(() => {
    const node = ref.current;
    if (!node || !('IntersectionObserver' in window)) return;
    // Content already on screen stays put, so nothing flashes on load.
    if (node.getBoundingClientRect().top < window.innerHeight * 0.85) {
      node.dataset.reveal = 'in';
      return;
    }
    node.dataset.reveal = 'out';
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        node.dataset.reveal = 'in';
        observer.disconnect();
      },
      { rootMargin: '0px 0px -10% 0px' },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return ref;
}

/** Writes 0..1 into --progress as the element passes the middle of the screen. */
export function useScrollProgress<T extends HTMLElement>() {
  const ref = useRef<T>(null);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const { top, height } = node.getBoundingClientRect();
      const value = (window.innerHeight * 0.6 - top) / (height || 1);
      node.style.setProperty('--progress', String(Math.min(1, Math.max(0, value))));
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
    };
  }, []);

  return ref;
}

/** Pointer position for the hover spotlight. Writes CSS variables, no re-render. */
export function trackPointer(event: PointerEvent<HTMLElement>) {
  const node = event.currentTarget;
  const box = node.getBoundingClientRect();
  node.style.setProperty('--x', `${event.clientX - box.left}px`);
  node.style.setProperty('--y', `${event.clientY - box.top}px`);
}
