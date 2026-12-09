import type { PipelineState, TimelineStage } from '../data/event';

export interface CountdownParts {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  status: 'upcoming' | 'live' | 'ended';
}

/**
 * Determines whether a timeline stage is passed, running, or pending
 * using explicit IST (+05:30) ISO timestamps.
 */
export function getPipelineStatus(stage: TimelineStage, nowMs: number = Date.now()): PipelineState {
  const start = Date.parse(stage.startIso);
  const end = Date.parse(stage.endIso);

  if (Number.isNaN(start) || Number.isNaN(end)) {
    return 'pending';
  }

  if (nowMs < start) {
    return 'pending';
  }
  if (nowMs <= end) {
    return 'running';
  }
  return 'passed';
}

export function getCountdownParts(
  startIso: string,
  endIso: string,
  nowMs: number = Date.now(),
): CountdownParts {
  const start = Date.parse(startIso);
  const end = Date.parse(endIso);

  if (nowMs >= end) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, status: 'ended' };
  }

  if (nowMs >= start) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, status: 'live' };
  }

  const diffSeconds = Math.max(0, Math.floor((start - nowMs) / 1000));
  const days = Math.floor(diffSeconds / 86400);
  const hours = Math.floor((diffSeconds % 86400) / 3600);
  const minutes = Math.floor((diffSeconds % 3600) / 60);
  const seconds = diffSeconds % 60;

  return { days, hours, minutes, seconds, status: 'upcoming' };
}

export function formatIstClock(nowMs: number = Date.now()): string {
  const formatter = new Intl.DateTimeFormat('en-IN', {
    timeZone: 'Asia/Kolkata',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  });

  return `${formatter.format(new Date(nowMs))} IST`;
}

export function padTwo(value: number): string {
  return String(value).padStart(2, '0');
}

