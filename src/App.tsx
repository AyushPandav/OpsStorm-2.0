import { useEffect, useState } from 'react';
import 'aos/dist/aos.css';
import { TopBar } from './components/TopBar';
import { Hero } from './components/Hero';
import { PipelineTimeline } from './components/PipelineTimeline';
import {
  AboutSection,
  ContactFooter,
  FaqSection,
  JudgingSection,
  LastEditionSection,
  MentorsSection,
  PrizesSection,
  RoundsSection,
  RulesSection,
} from './components/EventSections';

export function App() {
  const [nowMs, setNowMs] = useState<number>(() => Date.now());

  useEffect(() => {
    document.body.setAttribute('data-aos-easing', 'ease-out-cubic');
    document.body.setAttribute('data-aos-duration', '650');
    document.body.setAttribute('data-aos-delay', '0');

    const aosNodes = Array.from(document.querySelectorAll<HTMLElement>('[data-aos]'));
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add('aos-animate');
          } else {
            entry.target.classList.remove('aos-animate');
          }
        }
      },
      {
        threshold: 0.08,
        rootMargin: '-12px 0px -12px 0px',
      },
    );

    for (const node of aosNodes) {
      observer.observe(node);
    }

    const interval = window.setInterval(() => {
      setNowMs(Date.now());
    }, 1000);

    return () => {
      observer.disconnect();
      window.clearInterval(interval);
    };
  }, []);

  return (
    <>
      <a href="#main-content" className="skip-link">
        Skip to content
      </a>

      <TopBar nowMs={nowMs} />

      <main id="main-content">
        <Hero nowMs={nowMs} />
        <AboutSection />
        <RoundsSection />
        <PipelineTimeline nowMs={nowMs} />
        <RulesSection />
        <PrizesSection />
        <JudgingSection />
        <MentorsSection />
        <LastEditionSection />
        <FaqSection />
      </main>

      <ContactFooter />
    </>
  );
}

export default App;
