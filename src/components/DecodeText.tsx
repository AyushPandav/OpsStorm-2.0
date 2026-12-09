import { Fragment, useCallback, useEffect, useRef, useState } from 'react';
import styles from './DecodeText.module.css';

const GLYPHS = '01<>/{}[]=+*#%$&';
const randomGlyph = () => GLYPHS[Math.floor(Math.random() * GLYPHS.length)];

interface DecodeTextProps {
  text: string;
  className?: string;
  /** Delay before decode starts after entering viewport (ms). */
  delayMs?: number;
  /** Speed per character step (ms). */
  stepMs?: number;
  /** Replay every time the element scrolls into view. */
  replayOnScroll?: boolean;
}

/**
 * Scrambles characters with monospace glyphs and resolves them left-to-right.
 * Triggers when scrolled into view and replays on hover.
 */
export function DecodeText({
  text,
  className,
  delayMs = 120,
  stepMs = 42,
  replayOnScroll = true,
}: DecodeTextProps) {
  const hostRef = useRef<HTMLSpanElement>(null);
  const rafRef = useRef(0);
  const runningRef = useRef(false);

  const [glyphs, setGlyphs] = useState<(string | null)[]>(() =>
    Array.from(text, (ch) => (ch === ' ' ? null : randomGlyph())),
  );

  const play = useCallback(() => {
    if (runningRef.current) return;
    runningRef.current = true;
    const start = performance.now();
    let lastTick = 0;

    const step = (now: number) => {
      if (now - lastTick >= 40) {
        lastTick = now;
        const elapsed = now - start;
        let done = true;
        const next = Array.from(text, (ch, i) => {
          if (ch === ' ' || elapsed >= delayMs + i * stepMs) return null;
          done = false;
          return randomGlyph();
        });
        setGlyphs(next);
        if (done) {
          runningRef.current = false;
          return;
        }
      }
      rafRef.current = window.requestAnimationFrame(step);
    };

    rafRef.current = window.requestAnimationFrame(step);
  }, [text, delayMs, stepMs]);

  useEffect(() => {
    const node = hostRef.current;
    if (!node) return;

    if (!('IntersectionObserver' in window)) {
      play();
      return;
    }

    let wasVisible = false;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !wasVisible) {
          wasVisible = true;
          play();
          if (!replayOnScroll) observer.disconnect();
        } else if (!entry.isIntersecting && replayOnScroll && wasVisible) {
          wasVisible = false;
          window.cancelAnimationFrame(rafRef.current);
          runningRef.current = false;
          setGlyphs(Array.from(text, (ch) => (ch === ' ' ? null : randomGlyph())));
        }
      },
      { threshold: 0.05 },
    );

    observer.observe(node);
    return () => {
      observer.disconnect();
      window.cancelAnimationFrame(rafRef.current);
      runningRef.current = false;
    };
  }, [play, replayOnScroll, text]);

  const words = text.split(' ').reduce<{ text: string; start: number }[]>((acc, word) => {
    const prev = acc[acc.length - 1];
    const start = prev ? prev.start + Array.from(prev.text).length + 1 : 0;
    acc.push({ text: word, start });
    return acc;
  }, []);

  return (
    <span
      ref={hostRef}
      className={`${styles.root} ${className ?? ''}`}
      onPointerEnter={play}
    >
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {words.map((word, wi) => (
          <Fragment key={wi}>
            <span className={styles.word}>
              {Array.from(word.text).map((ch, ci) => (
                <span
                  key={ci}
                  className={styles.ch}
                  data-glyph={glyphs[word.start + ci] ?? undefined}
                >
                  {ch}
                </span>
              ))}
            </span>
            {wi < words.length - 1 ? ' ' : null}
          </Fragment>
        ))}
      </span>
    </span>
  );
}
