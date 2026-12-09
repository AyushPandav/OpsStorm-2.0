import { useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import { EVENT_DATA } from '../data/event';
import { getPipelineStatus } from '../utils/istTime';
import { trackPointer, useScrollProgress } from '../hooks/useMotion';
import { DecodeText } from './DecodeText';
import styles from './PipelineTimeline.module.css';

interface PipelineTimelineProps {
  nowMs: number;
}

const FILTERS = ['all', 'passed', 'running', 'pending'] as const;
type Filter = (typeof FILTERS)[number];

type Stage = (typeof EVENT_DATA.timeline)[number] & {
  status: ReturnType<typeof getPipelineStatus>;
};

interface StageRowProps {
  stage: Stage;
  isLeft: boolean;
  isDimmed: boolean;
  register: (node: HTMLLIElement | null) => void;
}

function StageRow({ stage, isLeft, isDimmed, register }: StageRowProps) {
  return (
    <li ref={register} tabIndex={-1}>
      <div
        className={`${styles.eventRow} ${isLeft ? styles.eventLeft : styles.eventRight}`}
        data-status={stage.status}
        data-dim={isDimmed}
      >
        <span className={styles.spineNode} aria-hidden="true">
          <span className={styles.spineNodeInner} />
        </span>

        <div className={styles.eventAos} data-aos={isLeft ? 'fade-right' : 'fade-left'}>
          <div className={styles.eventBody} onPointerMove={trackPointer}>
            <div className={styles.stageTop}>
              <span className={styles.jobName} translate="no">{stage.jobName}</span>
              <span className={styles.statusBadge}>{stage.status}</span>
            </div>
            <span className={styles.dateLabel}>
              <DecodeText text={stage.dateLabel} delayMs={140} stepMs={30} />
            </span>
            <h3 className={styles.stageTitle}>{stage.title}</h3>
            <p className={styles.stageNote}>{stage.note}</p>
          </div>
        </div>
      </div>
    </li>
  );
}

export function PipelineTimeline({ nowMs }: PipelineTimelineProps) {
  const [filter, setFilter] = useState<Filter>('all');
  const rows = useRef(new Map<string | number, HTMLLIElement>());
  const spineRef = useScrollProgress<HTMLDivElement>();

  const stages: Stage[] = EVENT_DATA.timeline.map((stage) => ({
    ...stage,
    status: getPipelineStatus(stage, nowMs),
  }));

  const passedCount = stages.filter((s) => s.status === 'passed').length;
  const runningStage = stages.find((s) => s.status === 'running');
  const counts: Record<Filter, number> = {
    all: stages.length,
    passed: passedCount,
    running: runningStage ? 1 : 0,
    pending: stages.length - passedCount - (runningStage ? 1 : 0),
  };

  const jumpTo = (id: string | number) => {
    const node = rows.current.get(id);
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    node?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' });
    node?.focus({ preventScroll: true });
  };

  return (
    <section id="timeline" className={`section-block ${styles.timeline}`}>
      <div className="container">
        <div className="section-header" data-aos="fade-up">
          <span className="mono-label">04 // CI/CD Schedule (IST)</span>
          <h2 className="section-title">
            <DecodeText text="Release Pipeline" />
          </h2>
        </div>

        <div className={styles.summaryBar} data-aos="fade-up" data-aos-delay="60">
          <span className={styles.summaryLeft}>
            pipeline: <strong translate="no">opsstorm-2027</strong> ·{' '}
            {runningStage ? `active: ${runningStage.jobName}` : `${passedCount}/${stages.length} passed`}
          </span>
          <div className={styles.stageBar} role="group" aria-label="Jump to a stage">
            {stages.map((stage) => (
              <button
                key={stage.id}
                type="button"
                className={styles.segment}
                data-status={stage.status}
                aria-label={`${stage.title}, ${stage.status}`}
                title={stage.title}
                onClick={() => jumpTo(stage.id)}
              >
                <span />
              </button>
            ))}
          </div>
        </div>

        <div className={styles.filters} role="group" aria-label="Highlight stages by status">
          {FILTERS.map((name) => (
            <button
              key={name}
              type="button"
              className={styles.filter}
              aria-pressed={filter === name}
              onClick={() => setFilter(name)}
            >
              {name}: {counts[name]}
            </button>
          ))}
        </div>

        <div className={styles.timelineWrapper}>
          <div className={styles.timelineTop}>
            <span className={styles.topYear}>2027 // IST</span>
          </div>

          <div ref={spineRef} className={styles.timelineBlock}>
            <span
              className={styles.spineFill}
              style={{ '--done': (passedCount + counts.running * 0.5) / (stages.length || 1) } as CSSProperties}
              aria-hidden="true"
            />
            <ol className={styles.timelineEvents}>
              {stages.map((stage, index) => (
                <StageRow
                  key={stage.id}
                  stage={stage}
                  isLeft={index % 2 === 0}
                  isDimmed={filter !== 'all' && stage.status !== filter}
                  register={(node) => {
                    if (node) rows.current.set(stage.id, node);
                    else rows.current.delete(stage.id);
                  }}
                />
              ))}
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
}
