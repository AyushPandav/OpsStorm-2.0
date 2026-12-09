import { useEffect, useState } from 'react';
import { EVENT_DATA } from '../data/event';
import { formatIstClock } from '../utils/istTime';
import styles from './TopBar.module.css';

interface TopBarProps {
  nowMs: number;
}

const NAV_ITEMS = [
  { href: '#about', label: 'About' },
  { href: '#rounds', label: 'Rounds' },
  { href: '#timeline', label: 'Timeline' },
  { href: '#rules', label: 'Rules' },
  { href: '#prizes', label: 'Prizes' },
  { href: '#faq', label: 'FAQ' },
  { href: '#contact', label: 'Contact' },
];

export function TopBar({ nowMs }: TopBarProps) {
  const unstopUrl = EVENT_DATA.meta.unstopUrl.trim();
  const hasUnstopUrl = Boolean(unstopUrl);
  const [scrollPct, setScrollPct] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const updateProgress = () => {
      const doc = document.documentElement;
      const max = doc.scrollHeight - window.innerHeight;
      if (max <= 0) {
        setScrollPct(0);
        return;
      }
      setScrollPct(Math.min(1, Math.max(0, window.scrollY / max)));
    };

    const handleResize = () => {
      updateProgress();
      if (window.innerWidth >= 860) {
        setMenuOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMenuOpen(false);
      }
    };

    updateProgress();
    window.addEventListener('scroll', updateProgress, { passive: true });
    window.addEventListener('resize', handleResize, { passive: true });
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('scroll', updateProgress);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const closeMenu = () => setMenuOpen(false);

  return (
    <header className={styles.header}>
      <div className={`container ${styles.inner}`}>
        <div className={styles.brandGroup}>
          <a href="#top" className={styles.brand} onClick={closeMenu}>
            {EVENT_DATA.meta.shortCode}
          </a>
          <span className={styles.clock} aria-label="Current Indian Standard Time">
            {formatIstClock(nowMs)}
          </span>
        </div>

        {/* Desktop navigation */}
        <nav className={styles.desktopNav} aria-label="Primary navigation">
          {NAV_ITEMS.map((item) => (
            <a key={item.href} href={item.href} className={styles.navLink}>
              {item.label}
            </a>
          ))}
          {hasUnstopUrl ? (
            <a
              href={unstopUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.navCta}
            >
              Register
            </a>
          ) : (
            <a href="#register" className={styles.navCta}>
              Register
            </a>
          )}
        </nav>

        {/* Mobile actions: Register + Menu Toggle */}
        <div className={styles.mobileActions}>
          {hasUnstopUrl ? (
            <a
              href={unstopUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.navCta}
            >
              Register
            </a>
          ) : (
            <a href="#register" className={styles.navCta} onClick={closeMenu}>
              Register
            </a>
          )}

          <button
            type="button"
            className={styles.menuButton}
            aria-expanded={menuOpen}
            aria-controls="mobile-nav"
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            onClick={() => setMenuOpen((prev) => !prev)}
          >
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
              {menuOpen ? (
                <path
                  d="M4.5 4.5L15.5 15.5M15.5 4.5L4.5 15.5"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="square"
                />
              ) : (
                <path
                  d="M3 5.5H17M3 10H17M3 14.5H17"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="square"
                />
              )}
            </svg>
          </button>
        </div>
      </div>

      {/* Mobile collapsible navigation drawer */}
      {menuOpen && (
        <nav id="mobile-nav" className={styles.mobileNav} aria-label="Mobile navigation">
          <div className={`container ${styles.mobileNavInner}`}>
            {NAV_ITEMS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className={styles.mobileNavLink}
                onClick={closeMenu}
              >
                <span>{item.label}</span>
                <span className={styles.mobileNavArrow} aria-hidden="true">
                  →
                </span>
              </a>
            ))}
          </div>
        </nav>
      )}

      <div className={styles.progressTrack} aria-hidden="true">
        <div
          className={styles.progressFill}
          style={{ transform: `scaleX(${scrollPct})` }}
        />
      </div>
    </header>
  );
}
