import { useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { EVENT_DATA } from '../data/event';
import { trackPointer, useReveal } from '../hooks/useMotion';
import { DecodeText } from './DecodeText';
import styles from './EventSections.module.css';

interface SectionHeadProps {
  label: string;
  title: string;
}

function SectionHead({ label, title }: SectionHeadProps) {
  const ref = useReveal<HTMLDivElement>();
  return (
    <div ref={ref} className={`section-header ${styles.head}`} data-aos="fade-up">
      <span className="mono-label">{label}</span>
      <h2 className="section-title">
        <DecodeText text={title} />
      </h2>
    </div>
  );
}

function Section({
  id,
  label,
  title,
  dark = false,
  children,
}: SectionHeadProps & { id: string; dark?: boolean; children: ReactNode }) {
  return (
    <section
      id={id}
      className={`section-block ${styles.section} ${dark ? styles.darkSection : ''}`}
    >
      <div className="container">
        <SectionHead label={label} title={title} />
        {children}
      </div>
    </section>
  );
}

function CountUpValue({ target, prefix = '' }: { target: number; prefix?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [value, setValue] = useState(0);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;

    let raf = 0;
    const animate = () => {
      const start = performance.now();
      const duration = 900;
      const tick = (now: number) => {
        const progress = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - progress, 3);
        setValue(Math.round(target * eased));
        if (progress < 1) {
          raf = requestAnimationFrame(tick);
        }
      };
      raf = requestAnimationFrame(tick);
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          animate();
        } else {
          setValue(0);
        }
      },
      { threshold: 0.3 },
    );

    observer.observe(node);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [target]);

  return (
    <span ref={ref}>
      {prefix}
      {value.toLocaleString('en-IN')}
    </span>
  );
}

export function AboutSection() {
  const sponsors = EVENT_DATA.about.sponsors;
  const confirmedCount = sponsors.filter((s) => Boolean(s.logo)).length;
  const openCount = sponsors.length - confirmedCount;

  return (
    <Section id="about" label="02 // Overview" title="About OpsStorm 2.0">
      <div className={styles.aboutGrid}>
        <p className={styles.aboutLead} data-aos="fade-right">
          {EVENT_DATA.about.lead}
        </p>
        <div className={styles.aboutCopy} data-aos="fade-left" data-aos-delay="100">
          {EVENT_DATA.about.paragraphs.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
          <div className={styles.aboutTelemetry}>
            <span className={styles.telemetryDot} aria-hidden="true" />
            <span>STATUS: STANDBY · APSIT THANE · 24H ON-SITE SPRINT</span>
          </div>
        </div>
      </div>

      {/* Sponsors & Partners inside About */}
      <div className={styles.sponsorsBlock}>
        <div className={styles.sponsorsHeader} data-aos="fade-up">
          <h3 className={styles.sponsorsHeading}>
            <DecodeText text={EVENT_DATA.about.sponsorsTitle} delayMs={100} stepMs={25} />
          </h3>
          <span className={styles.sponsorsMeta}>
            0{confirmedCount} CONFIRMED · 0{openCount} OPEN SLOTS
          </span>
        </div>

        <ul className={styles.sponsorsGrid} aria-label="Sponsors and partners">
          {sponsors.map((sponsor, index) => {
            const isConfirmed = Boolean(sponsor.logo);
            const sponsorHref = sponsor.url?.trim() || (sponsor.id === 'unstop' ? EVENT_DATA.meta.unstopUrl.trim() : '');

            return (
              <li
                key={sponsor.id}
                className={styles.sponsorAos}
                data-aos="fade-up"
                data-aos-delay={index * 75}
              >
                <div
                  className={`${styles.sponsorCard} ${isConfirmed ? styles.spotlight : styles.sponsorCardEmpty}`}
                  onPointerMove={isConfirmed ? trackPointer : undefined}
                >
                  <div className={styles.sponsorTop}>
                    <span className={styles.sponsorIndex}>0{index + 1}</span>
                    <span className={styles.sponsorRole} data-confirmed={isConfirmed}>
                      {sponsor.role}
                    </span>
                  </div>

                  {sponsor.logo ? (
                    <div className={styles.sponsorLogoFrame}>
                      <img
                        src={sponsor.logo}
                        alt={`${sponsor.name} — ${sponsor.role}`}
                        className={styles.sponsorLogoImg}
                        loading="lazy"
                      />
                    </div>
                  ) : (
                    <div className={styles.sponsorEmptyBox} aria-hidden="true">
                      <span>SLOT_0{index + 1} // OPEN</span>
                    </div>
                  )}

                  <div className={styles.sponsorBottom}>
                    {sponsorHref && isConfirmed ? (
                      <a
                        href={sponsorHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={styles.sponsorLink}
                      >
                        {sponsor.name} ↗
                      </a>
                    ) : (
                      <span className={styles.sponsorName}>
                        {isConfirmed ? sponsor.name : 'To be announced'}
                      </span>
                    )}
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </Section>
  );
}

export function RoundsSection() {
  const [active, setActive] = useState(0);
  const total = EVENT_DATA.rounds.length;

  return (
    <Section id="rounds" label="03 // Execution Flow" title="Rounds" dark>
      <div className={styles.rail} aria-hidden="true" data-aos="fade-up">
        <span style={{ transform: `scaleX(${(active + 1) / total})` }} />
      </div>
      <ol className={styles.roundsTrack}>
        {EVENT_DATA.rounds.map((round, index) => (
          <li
            key={round.number}
            className={styles.roundStep}
            data-aos="fade-up"
            data-aos-delay={index * 110}
          >
            <div
              className={`${styles.roundCard} ${styles.spotlight}`}
              data-active={index === active}
              onPointerMove={trackPointer}
            >
              <div className={styles.roundMeta}>
                <span>{round.code}</span>
                <span>[{round.number}]</span>
              </div>
              <h3 className={styles.roundTitle}>
                <button
                  type="button"
                  className={styles.roundButton}
                  aria-pressed={index === active}
                  onClick={() => setActive(index)}
                >
                  <DecodeText text={round.title} delayMs={150} stepMs={25} />
                </button>
              </h3>
              <p className={styles.roundSummary}>{round.summary}</p>
              <span className={styles.roundDate}>{round.meta}</span>
            </div>
          </li>
        ))}
      </ol>
    </Section>
  );
}

export function RulesSection() {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [checked, setChecked] = useState<Record<string, boolean>>({});
  const rules = EVENT_DATA.rules;
  const activeRule = rules[selectedIndex] ?? rules[0];
  const isTba = activeRule.detail.trim().startsWith('TBA');
  const checkedCount = rules.filter((r) => checked[r.label]).length;
  const totalCount = rules.length;

  const toggleChecked = (label: string) => {
    setChecked((prev) => ({ ...prev, [label]: !prev[label] }));
  };

  return (
    <Section id="rules" label="05 // Guardrails" title="Rules & Eligibility">
      <div className={styles.rulesLayout}>
        {/* Left: Dark Control-Room Preflight Inspector */}
        <aside className={styles.preflightPanel} data-aos="fade-right">
          <div className={styles.preflightHead}>
            <span className={styles.preflightCode}>PREFLIGHT // RULE_0{selectedIndex + 1}</span>
            <span className={styles.preflightStatus} data-tba={isTba}>
              {isTba ? 'PENDING TBA' : 'ENFORCED'}
            </span>
          </div>

          <h3 className={styles.preflightTitle}>
            <DecodeText key={activeRule.label} text={activeRule.label} delayMs={40} stepMs={25} />
          </h3>
          <p className={styles.preflightDetail}>{activeRule.detail}</p>

          <button
            type="button"
            className={styles.preflightCheckBtn}
            aria-pressed={Boolean(checked[activeRule.label])}
            onClick={() => toggleChecked(activeRule.label)}
          >
            <span>{checked[activeRule.label] ? '[✓] Verified' : '[ ] Mark rule verified'}</span>
          </button>

          <div className={styles.preflightFooter}>
            <div className={styles.preflightProgressMeta}>
              <span>GUARDRAILS REVIEWED</span>
              <span>
                {checkedCount}/{totalCount}
              </span>
            </div>
            <div className={styles.preflightTrack} aria-hidden="true">
              <div
                className={styles.preflightFill}
                style={{ transform: `scaleX(${checkedCount / totalCount})` }}
              />
            </div>
          </div>
        </aside>

        {/* Right: Asymmetric 2-column Bento Grid */}
        <ol className={styles.rulesGrid}>
          {rules.map((rule, index) => {
            const ruleIsTba = rule.detail.trim().startsWith('TBA');
            const isSelected = index === selectedIndex;
            const isVerified = Boolean(checked[rule.label]);
            const isWide = index === rules.length - 1 && rules.length % 2 === 1;

            return (
              <li
                key={rule.label}
                className={`${styles.ruleAos} ${isWide ? styles.ruleSpanTwo : ''}`}
                data-aos="fade-up"
                data-aos-delay={index * 70}
              >
                <div
                  className={`${styles.ruleCard} ${styles.spotlight}`}
                  data-selected={isSelected}
                  data-verified={isVerified}
                  onPointerMove={trackPointer}
                >
                  <div className={styles.ruleCardTop}>
                    <span className={styles.ruleIndex}>0{index + 1}</span>
                    <span className={styles.ruleTag} data-tba={ruleIsTba}>
                      {isVerified ? 'VERIFIED' : ruleIsTba ? 'TBA' : 'MANDATORY'}
                    </span>
                  </div>

                  <h3 className={styles.ruleCardTitle}>
                    <button
                      type="button"
                      className={styles.ruleCardBtn}
                      aria-pressed={isSelected}
                      onClick={() => setSelectedIndex(index)}
                    >
                      <DecodeText text={rule.label} delayMs={120} stepMs={25} />
                    </button>
                  </h3>

                  <p className={styles.ruleCardDetail}>{rule.detail}</p>
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </Section>
  );
}

export function PrizesSection() {
  const [focusedTier, setFocusedTier] = useState(0);
  const podiumRows = EVENT_DATA.prizes.rows.slice(0, 3);
  const totalRow = EVENT_DATA.prizes.rows[3];

  return (
    <Section id="prizes" label="06 // Bounties" title="Prizes" dark>
      <div className={styles.vaultWrap}>
        {/* Vault Hero */}
        <div
          className={`${styles.vaultHero} ${styles.spotlight}`}
          data-aos="zoom-in-up"
          onPointerMove={trackPointer}
        >
          <div className={styles.vaultLeft}>
            <span className={styles.vaultKicker}>BOUNTY_POOL // WORTH UP TO</span>
            <p className={styles.vaultFigure}>
              <CountUpValue target={40000} prefix="₹" />
            </p>
          </div>

          <div className={styles.vaultRight}>
            <div className={styles.vaultMetaRow}>
              <span>CURRENCY: INR (₹)</span>
              <span>TOP SLOTS: 03</span>
              <span>SPLIT: {podiumRows[0]?.reward ?? 'TBA'}</span>
            </div>
            <p className={styles.vaultNote}>{EVENT_DATA.prizes.note}</p>
            <div className={styles.vaultScan} aria-hidden="true" />
          </div>
        </div>

        {/* Stepped 3D Podium */}
        <ol className={styles.podiumGrid} aria-label="Prize tiers">
          {podiumRows.map((row, index) => {
            const rankNum = `0${index + 1}`;
            const tierClass =
              index === 0 ? styles.podiumFirst : index === 1 ? styles.podiumSecond : styles.podiumThird;
            const isActive = index === focusedTier;

            return (
              <li
                key={row.position}
                className={`${styles.podiumSlot} ${tierClass}`}
                data-aos="fade-up"
                data-aos-delay={index * 100}
              >
                <div
                  className={`${styles.podiumCard} ${styles.spotlight}`}
                  data-rank={index + 1}
                  data-active={isActive}
                  onPointerMove={trackPointer}
                  onPointerEnter={() => setFocusedTier(index)}
                >
                  <div className={styles.podiumTop}>
                    <span className={styles.podiumRank}>RANK // {rankNum}</span>
                    <span className={styles.podiumNotes}>{row.notes}</span>
                  </div>

                  <h3 className={styles.podiumTitle}>
                    <button
                      type="button"
                      className={styles.podiumBtn}
                      aria-pressed={isActive}
                      onClick={() => setFocusedTier(index)}
                    >
                      <DecodeText text={row.position} delayMs={100} stepMs={25} />
                    </button>
                  </h3>

                  <div className={styles.podiumRewardBox}>
                    <span className={styles.podiumRewardLabel}>ALLOCATION</span>
                    <span className={styles.podiumReward}>
                      <DecodeText text={row.reward} delayMs={180} stepMs={35} />
                    </span>
                  </div>

                  <div className={styles.podiumBaseBar} aria-hidden="true">
                    <span />
                  </div>
                </div>
              </li>
            );
          })}
        </ol>

        {/* Total Pool Footer Strip */}
        {totalRow ? (
          <div className={styles.vaultFooter} data-aos="fade-up" data-aos-delay="180">
            <span className={styles.vaultFooterKey}>{totalRow.position}</span>
            <span className={styles.vaultFooterNote}>{totalRow.notes}</span>
            <span className={styles.vaultFooterVal}>{totalRow.reward}</span>
          </div>
        ) : null}
      </div>
    </Section>
  );
}

export function JudgingSection() {
  return (
    <Section id="judging" label="07 // Evaluation" title="Judging Criteria">
      <div
        className={styles.tableWrap}
        role="region"
        aria-label="Judging criteria table"
        tabIndex={0}
        data-aos="fade-up"
        data-aos-delay="80"
      >
        <table className={styles.dataTable}>
          <thead>
            <tr>
              <th scope="col">Criterion</th>
              <th scope="col">What judges look for</th>
            </tr>
          </thead>
          <tbody>
            {EVENT_DATA.judging.map((item) => (
              <tr key={item.criterion}>
                <td className={styles.monoCell}>
                  <DecodeText text={item.criterion} delayMs={100} stepMs={25} />
                </td>
                <td className={styles.mutedCell}>{item.focus}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Section>
  );
}

export function MentorsSection() {
  return (
    <Section id="mentors" label="08 // Panel" title="Mentors & Judges">
      <div className={styles.pendingBox} data-aos="fade-up" data-aos-delay="80">
        <span className={styles.pendingStatus}>
          <DecodeText text={EVENT_DATA.mentorsAndJudges.status} delayMs={120} stepMs={35} />
        </span>
        <p className={styles.pendingNote}>{EVENT_DATA.mentorsAndJudges.note}</p>
      </div>
    </Section>
  );
}

export function LastEditionSection() {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState<{ src: string; alt: string; caption: string } | null>(null);

  const show = (photo: { src: string; alt: string; caption: string }) => {
    setOpen(photo);
    dialogRef.current?.showModal();
  };

  return (
    <Section id="last-edition" label="09 // Archive" title="Last Edition">
      <p className={styles.editionIntro} data-aos="fade-up">
        {EVENT_DATA.lastEdition.note}
      </p>

      <div className={styles.photoGrid}>
        {EVENT_DATA.lastEdition.photos.map((photo, index) => {
          const layoutClass =
            photo.layout === 'wide' ? styles.photoWide : photo.layout === 'tall' ? styles.photoTall : '';
          const src: string = photo.src ?? '';

          return (
            <figure
              key={photo.id}
              className={`${styles.photoCard} ${layoutClass}`}
              data-aos="zoom-in-up"
              data-aos-delay={index * 90}
            >
              {src ? (
                <button
                  type="button"
                  className={styles.photoButton}
                  aria-label={`Enlarge photo: ${photo.alt}`}
                  onClick={() => show({ src, alt: photo.alt, caption: photo.caption })}
                >
                  <img
                    src={src}
                    alt=""
                    width={800}
                    height={600}
                    className={styles.photoImg}
                    style={photo.focus ? { objectPosition: photo.focus } : undefined}
                    loading="lazy"
                  />
                </button>
              ) : (
                <div className={styles.photoPlaceholder} aria-hidden="true">
                  [ Image Slot — TBA ]
                </div>
              )}
              <figcaption className={styles.photoCaption}>{photo.caption}</figcaption>
            </figure>
          );
        })}
      </div>

      <dialog
        ref={dialogRef}
        className={styles.lightbox}
        aria-label="Photo viewer"
        onClick={(event) => {
          if (event.target === event.currentTarget) event.currentTarget.close();
        }}
      >
        {open ? <img src={open.src} alt={open.alt} width={1200} height={900} /> : null}
        <form method="dialog" className={styles.lightboxBar}>
          <span>{open?.caption}</span>
          <button className={styles.actionButton}>Close</button>
        </form>
      </dialog>
    </Section>
  );
}

export function FaqSection() {
  return (
    <Section id="faq" label="10 // Logistics" title="FAQ">
      <div className={styles.faqList}>
        {EVENT_DATA.faq.map((item, index) => (
          <div key={item.question} data-aos="fade-up" data-aos-delay={index * 60}>
            <details className={styles.faqItem}>
              <summary className={styles.faqSummary}>{item.question}</summary>
              <p className={styles.faqAnswer}>{item.answer}</p>
            </details>
          </div>
        ))}
      </div>
    </Section>
  );
}

export function ContactFooter() {
  const { email, instagramLabel, instagramUrl, organisers } = EVENT_DATA.contact;
  const hasEmail = email !== 'TBA' && email.includes('@');
  const [copyState, setCopyState] = useState('');

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(email);
      setCopyState('Email copied');
    } catch {
      setCopyState('Copy failed. Select the address to copy it.');
    }
  };

  return (
    <footer id="contact" className={`section-block ${styles.section}`}>
      <div className="container">
        <SectionHead label="11 // Comms" title="Contact" />

        <div className={styles.contactGrid}>
          <div data-aos="fade-up">
            <div className={`${styles.contactBlock} ${styles.spotlight}`} onPointerMove={trackPointer}>
              <span className={styles.contactKey}>Email</span>
              {hasEmail ? (
                <>
                  <a href={`mailto:${email}`} className={styles.contactValue}>
                    {email}
                  </a>
                  <button type="button" className={styles.actionButton} onClick={copyEmail}>
                    Copy email
                  </button>
                  <span className={styles.copyState} aria-live="polite">{copyState}</span>
                </>
              ) : (
                <span className={styles.contactValue}>{email}</span>
              )}
            </div>
          </div>

          <div data-aos="fade-up" data-aos-delay="90">
            <div className={`${styles.contactBlock} ${styles.spotlight}`} onPointerMove={trackPointer}>
              <span className={styles.contactKey}>Instagram</span>
              {instagramUrl ? (
                <a href={instagramUrl} target="_blank" rel="noopener noreferrer" className={styles.contactValue}>
                  {instagramLabel}
                </a>
              ) : (
                <span className={styles.contactValue}>{instagramLabel}</span>
              )}
            </div>
          </div>

          <div data-aos="fade-up" data-aos-delay="180">
            <div className={`${styles.contactBlock} ${styles.spotlight}`} onPointerMove={trackPointer}>
              <span className={styles.contactKey}>Organisers</span>
              {Array.isArray(organisers) ? (
                <ul className={styles.organiserList}>
                  {organisers.map((person) => (
                    <li key={person} className={styles.contactValue}>
                      {person}
                    </li>
                  ))}
                </ul>
              ) : (
                <span className={styles.contactValue}>{organisers}</span>
              )}
            </div>
          </div>
        </div>

        {/* Future Sponsors section can be mounted right above this footer without layout changes */}
        <div className={styles.footerBar}>
          <span>{EVENT_DATA.meta.shortCode} · {EVENT_DATA.meta.venue}</span>
          <span>All timestamps synced to IST (UTC+05:30)</span>
        </div>
      </div>
    </footer>
  );
}
