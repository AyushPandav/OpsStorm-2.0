import { useEffect, useState } from 'react';
import type { PointerEvent as ReactPointerEvent } from 'react';
import { EVENT_DATA } from '../data/event';
import { getCountdownParts, getPipelineStatus, padTwo } from '../utils/istTime';
import { trackPointer } from '../hooks/useMotion';
import { DecodeText } from './DecodeText';
import { StormField } from './StormField';
import styles from './Hero.module.css';

interface HeroProps {
  nowMs: number;
}

/* ---------- Buttons lean toward the mouse a few pixels ---------- */

const leanIn = (e: ReactPointerEvent<HTMLElement>) => {
  if (e.pointerType !== 'mouse') return;
  const el = e.currentTarget;
  const r = el.getBoundingClientRect();
  const dx = (e.clientX - (r.left + r.width / 2)) / r.width;
  const dy = (e.clientY - (r.top + r.height / 2)) / r.height;
  el.style.setProperty('--mx', `${(dx * 10).toFixed(1)}px`);
  el.style.setProperty('--my', `${(dy * 8).toFixed(1)}px`);
};

const leanOut = (e: ReactPointerEvent<HTMLElement>) => {
  e.currentTarget.style.removeProperty('--mx');
  e.currentTarget.style.removeProperty('--my');
};

/* ---------- Hero ---------- */

export function Hero({ nowMs }: HeroProps) {
  const { eventName, terminalCommand, dateRange, venue, unstopUrl: rawUnstopUrl } = EVENT_DATA.meta;
  const unstopUrl = rawUnstopUrl.trim();
  const hookText = '24 hours at APSIT to take an idea from a problem statement to a working live demo.';
  const [hookTyped, setHookTyped] = useState(0);

  useEffect(() => {
    if (hookTyped >= hookText.length) return;
    const timer = window.setTimeout(
      () => setHookTyped((p) => p + 1),
      hookTyped === 0 ? 450 : 16,
    );
    return () => window.clearTimeout(timer);
  }, [hookTyped, hookText.length]);

  const countdown = getCountdownParts(
    EVENT_DATA.meta.hackathonStartIso,
    EVENT_DATA.meta.hackathonEndIso,
    nowMs,
  );
  const status = countdown.status === 'live' ? 'live' : countdown.status === 'ended' ? 'ended' : 'upcoming';
  const clockLabel = {
    upcoming: 'Sprint starts in',
    live: 'Sprint ends in',
    ended: 'Sprint has ended',
  }[status];

  const activeOrNextStage =
    EVENT_DATA.timeline.find((s) => getPipelineStatus(s, nowMs) === 'running') ??
    EVENT_DATA.timeline.find((s) => getPipelineStatus(s, nowMs) === 'pending') ??
    EVENT_DATA.timeline[EVENT_DATA.timeline.length - 1];

  const units = [
    { label: 'days', value: countdown.days },
    { label: 'hours', value: countdown.hours },
    { label: 'min', value: countdown.minutes },
    { label: 'sec', value: countdown.seconds },
  ];

  const heroSpecs = [
    { value: '24 hrs', label: 'On-campus build' },
    { value: 'Top 15', label: 'Final judging' },
    { value: 'Up to ₹40K', label: 'Prize pool' },
    { value: '3 stages', label: 'PPT → Build → Demo' },
  ];

  return (
    <section id="top" className={styles.hero}>
      <StormField className={styles.field} />

      <div className={styles.inner}>
        {/* Centered Title, hook, dates, actions */}
        <div className={styles.intro}>
          <p className={styles.commandBadge}>
            <span className={styles.liveDot} aria-hidden="true" />
            <DecodeText text={terminalCommand} delayMs={100} stepMs={25} />
          </p>

          <h1 className={styles.title}>
            <DecodeText text={eventName} delayMs={220} stepMs={65} />
          </h1>

          <p className={styles.meta}>
            <span className={styles.date}>
              <DecodeText text={dateRange} delayMs={320} stepMs={30} />
            </span>
            <span className={styles.venue}>
              <DecodeText text={venue} delayMs={420} stepMs={35} />
            </span>
          </p>

          <p className={styles.hook} aria-label={hookText}>
            <span aria-hidden="true">{hookText.slice(0, hookTyped)}</span>
            {hookTyped < hookText.length && <span className={styles.cursor} aria-hidden="true" />}
          </p>

          <div id="register" className={styles.actions}>
            {unstopUrl ? (
              <a
                href={unstopUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.ctaButton}
                onPointerMove={leanIn}
                onPointerLeave={leanOut}
              >
                Register on Unstop
              </a>
            ) : (
              <button
                type="button"
                className={styles.ctaButton}
                aria-disabled="true"
                onPointerMove={leanIn}
                onPointerLeave={leanOut}
              >
                Register on Unstop
              </button>
            )}
            <a
              href="#timeline"
              className={styles.secondaryBtn}
              onPointerMove={leanIn}
              onPointerLeave={leanOut}
            >
              View pipeline
            </a>
          </div>

          {!unstopUrl && (
            <p className={styles.regNote}>
              Next milestone: <strong>{activeOrNextStage.title}</strong> ({activeOrNextStage.dateLabel})
            </p>
          )}
        </div>

        {/* 4-column event spec strip */}
        <ul className={styles.specStrip} aria-label="Hackathon highlights">
          {heroSpecs.map((spec) => (
            <li key={spec.label} className={styles.specItem} onPointerMove={trackPointer}>
              <span className={styles.specValue}>{spec.value}</span>
              <span className={styles.specLabel}>{spec.label}</span>
            </li>
          ))}
        </ul>

        {/* Countdown */}
        <div className={styles.clock} role="timer" aria-label="Hackathon countdown in IST">
          <div className={styles.clockHead}>
            <span className={styles.clockLabel}>
              <span className={styles.dot} data-status={status} aria-hidden="true" />
              {clockLabel}
            </span>
            <span>IST · CLICK BACKGROUND TO PULSE</span>
          </div>
          <div className={styles.units}>
            {units.map((u) => (
              <div key={u.label} className={styles.unit} data-unit={u.label} onPointerMove={trackPointer}>
                <span key={u.value} className={styles.digits}>
                  {padTwo(u.value)}
                </span>
                <span className={styles.unitLabel}>{u.label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
